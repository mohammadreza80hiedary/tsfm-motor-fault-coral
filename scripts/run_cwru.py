#!/usr/bin/env python3
"""Reproduce CWRU 6-task cross-load transfer and 0HP->3HP ablation benchmarks.

Implements frozen time-series foundation models (paris-noah/MantisV2 layer-2
combined embeddings and AutonLab/MOMENT-1-small embedding mode), dual-domain
Time + linearly interpolated |rFFT(X)| (L=512) fusion, per-domain StandardScaler,
unsupervised regularized CORAL alignment (reg=1.0), Logistic Regression
(max_iter=1000), and a 1D-CNN scratch baseline.
"""

from __future__ import annotations

import argparse
import csv
import json
import time
from pathlib import Path
from typing import Any, Sequence

import numpy as np
import torch
import torch.nn as nn
import yaml
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedShuffleSplit
from sklearn.preprocessing import StandardScaler
from torch.utils.data import DataLoader, TensorDataset


def to_rfft_interpolated(X: np.ndarray, target_length: int = 512) -> np.ndarray:
    """Compute |rFFT(X)| magnitude spectrum and linearly interpolate to target_length."""
    arr = np.asarray(X, dtype=np.float32)
    if arr.ndim == 3:
        arr = arr[:, 0, :]
    fft_mag = np.abs(np.fft.rfft(arr, axis=-1))
    x_old = np.linspace(0.0, 1.0, fft_mag.shape[-1], dtype=np.float64)
    x_new = np.linspace(0.0, 1.0, target_length, dtype=np.float64)
    return np.array(
        [np.interp(x_new, x_old, row).astype(np.float32) for row in fft_mag],
        dtype=np.float32,
    )


def coral_align(
    Xs: np.ndarray,
    Xt: np.ndarray,
    reg: float = 1.0,
    min_eigval: float = 1e-6,
) -> np.ndarray:
    """Unsupervised second-order CORAL whitening/re-coloring via safe eigh."""
    Xs64 = np.asarray(Xs, dtype=np.float64)
    Xt64 = np.asarray(Xt, dtype=np.float64)
    dim = Xs64.shape[1]
    eye = np.eye(dim, dtype=np.float64)

    cov_s = np.cov(Xs64, rowvar=False) + reg * eye
    cov_t = np.cov(Xt64, rowvar=False) + reg * eye

    cov_s = 0.5 * (cov_s + cov_s.T)
    cov_t = 0.5 * (cov_t + cov_t.T)

    vals_s, vecs_s = np.linalg.eigh(cov_s)
    vals_t, vecs_t = np.linalg.eigh(cov_t)

    cov_s_inv_sqrt = (vecs_s * (1.0 / np.sqrt(np.maximum(vals_s, min_eigval)))) @ vecs_s.T
    cov_t_sqrt = (vecs_t * np.sqrt(np.maximum(vals_t, min_eigval))) @ vecs_t.T
    return Xs64 @ cov_s_inv_sqrt @ cov_t_sqrt


class Simple1DCNN(nn.Module):
    """3-block 1D-CNN baseline trained from scratch."""

    def __init__(self, in_channels: int, num_classes: int) -> None:
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv1d(in_channels, 32, kernel_size=7, padding=3),
            nn.BatchNorm1d(32),
            nn.ReLU(inplace=True),
            nn.MaxPool1d(2),
            nn.Conv1d(32, 64, kernel_size=5, padding=2),
            nn.BatchNorm1d(64),
            nn.ReLU(inplace=True),
            nn.MaxPool1d(2),
            nn.Conv1d(64, 128, kernel_size=3, padding=1),
            nn.BatchNorm1d(128),
            nn.ReLU(inplace=True),
            nn.AdaptiveAvgPool1d(1),
            nn.Flatten(),
            nn.Linear(128, num_classes),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.net(x)


def train_eval_cnn(
    X_train: np.ndarray,
    y_train: np.ndarray,
    X_test: np.ndarray,
    y_test: np.ndarray,
    num_classes: int,
    epochs: int = 40,
    batch_size: int = 64,
    lr: float = 1e-3,
    seed: int = 42,
    device: str = "cpu",
) -> float:
    """Train Simple1DCNN from scratch and return test accuracy (%)."""
    torch.manual_seed(seed)
    np.random.seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)

    X_tr = X_train[:, None, :].astype(np.float32) if X_train.ndim == 2 else X_train.astype(np.float32)
    X_te = X_test[:, None, :].astype(np.float32) if X_test.ndim == 2 else X_test.astype(np.float32)

    mean = X_tr.mean(axis=(0, 2), keepdims=True)
    std = X_tr.std(axis=(0, 2), keepdims=True) + 1e-6
    X_tr = (X_tr - mean) / std
    X_te = (X_te - mean) / std

    model = Simple1DCNN(in_channels=X_tr.shape[1], num_classes=num_classes).to(device)
    optimizer = torch.optim.Adam(model.parameters(), lr=lr)
    criterion = nn.CrossEntropyLoss()

    gen = torch.Generator().manual_seed(seed)
    loader = DataLoader(
        TensorDataset(
            torch.tensor(X_tr, dtype=torch.float32),
            torch.tensor(y_train, dtype=torch.long),
        ),
        batch_size=min(batch_size, len(X_tr)),
        shuffle=True,
        generator=gen,
    )

    model.train()
    for _ in range(epochs):
        for bx, by in loader:
            bx, by = bx.to(device), by.to(device)
            optimizer.zero_grad()
            loss = criterion(model(bx), by)
            loss.backward()
            optimizer.step()

    model.eval()
    with torch.no_grad():
        preds = model(torch.tensor(X_te, dtype=torch.float32, device=device)).argmax(dim=1).cpu().numpy()
    return float((preds == y_test).mean() * 100.0)


def load_cwru_load(rpm: str, cfg: dict[str, Any]):
    """Load one CWRU 12DriveEndFault operating condition (14 classes)."""
    import cwru

    ds = cwru.CWRU(
        cfg["dataset"]["name"],
        rpm,
        int(cfg["dataset"]["window_length"]),
        float(cfg["dataset"]["train_split"]),
        seed=int(cfg["dataset"]["split_seed"]),
        normal_condition=bool(cfg["dataset"]["normal_condition"]),
    )
    return (
        np.asarray(ds.X_train, dtype=np.float32),
        np.asarray(ds.y_train, dtype=np.int64),
        np.asarray(ds.X_test, dtype=np.float32),
        np.asarray(ds.y_test, dtype=np.int64),
        list(ds.labels),
    )


def align_target_labels(
    y_target: np.ndarray,
    source_labels: Sequence[str],
    target_labels: Sequence[str],
) -> tuple[np.ndarray, np.ndarray]:
    """Map target integer class IDs into the source label index space."""
    src_map = {lbl: idx for idx, lbl in enumerate(source_labels)}
    mapped = np.array([src_map.get(target_labels[int(y)], -1) for y in y_target], dtype=np.int64)
    mask = mapped >= 0
    return mapped[mask], mask


def extract_features(backbone: str, X_windows: np.ndarray, cfg: dict[str, Any], device: str):
    """Extract frozen Time and linearly interpolated |rFFT| embeddings."""
    X_1d = X_windows[:, :, 0] if X_windows.ndim == 3 and X_windows.shape[-1] == 1 else X_windows
    X_fft = to_rfft_interpolated(X_1d, target_length=int(cfg["features"]["fft_target_length"]))

    if backbone == "mantisv2":
        from mantis.architecture import MantisV2
        from mantis.trainer import MantisV2Trainer

        bcfg = cfg["backbones"]["mantisv2"]
        net = MantisV2(
            device=device,
            return_transf_layer=int(bcfg["return_transf_layer"]),
            output_token=str(bcfg["output_token"]),
        ).from_pretrained(str(bcfg["hf_id"]))
        trainer = MantisV2Trainer(device=device, network=net)
        z_time = np.asarray(trainer.transform(X_1d[:, None, :]), dtype=np.float32)
        z_fft = np.asarray(trainer.transform(X_fft[:, None, :]), dtype=np.float32)
        return z_time, z_fft

    if backbone == "moment":
        from momentfm import MOMENTPipeline

        bcfg = cfg["backbones"]["moment"]
        model = MOMENTPipeline.from_pretrained(
            str(bcfg["hf_id"]),
            model_kwargs={"task_name": str(bcfg["task_name"])},
        )
        model.init()
        model.to(device)
        model.eval()
        bs = int(bcfg["batch_size"])

        @torch.no_grad()
        def _encode(arr_2d: np.ndarray) -> np.ndarray:
            xt = torch.tensor(arr_2d[:, None, :], dtype=torch.float32)
            chunks = []
            for i in range(0, len(xt), bs):
                batch = xt[i : i + bs].to(device)
                mask = torch.ones((batch.shape[0], batch.shape[2]), device=device)
                chunks.append(model(x_enc=batch, input_mask=mask).embeddings.cpu().numpy())
            return np.vstack(chunks).astype(np.float32)

        return _encode(X_1d), _encode(X_fft)

    raise ValueError(f"Unsupported backbone: {backbone}")


def eval_linear(
    Z_src: np.ndarray,
    y_src: np.ndarray,
    Z_tgt: np.ndarray,
    y_tgt: np.ndarray,
    fraction: float,
    seeds: Sequence[int],
    use_coral: bool,
    reg: float,
    max_iter: int = 1000,
) -> tuple[float, float]:
    """Run multi-seed stratified few-shot evaluation with per-domain scaling."""
    scores: list[float] = []
    for seed in seeds:
        if fraction < 1.0:
            sss = StratifiedShuffleSplit(n_splits=1, train_size=fraction, random_state=seed)
            idx, _ = next(sss.split(Z_src, y_src))
        else:
            idx = np.arange(len(y_src))

        xs = StandardScaler().fit_transform(Z_src[idx])
        xt = StandardScaler().fit_transform(Z_tgt)
        if use_coral:
            xs = coral_align(xs, xt, reg=reg)

        clf = LogisticRegression(max_iter=max_iter, random_state=seed)
        clf.fit(xs, y_src[idx])
        scores.append(float(clf.score(xt, y_tgt) * 100.0))

    return round(float(np.mean(scores)), 2), round(float(np.std(scores)), 2)


def write_csv(rows: list[dict[str, Any]], path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    if not rows:
        return
    with path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)


def main() -> None:
    parser = argparse.ArgumentParser(description="Run CWRU cross-load & ablation benchmarks.")
    parser.add_argument("--config", type=Path, default=Path("configs/cwru.yaml"))
    parser.add_argument("--backbone", choices=["mantisv2", "moment"], default="mantisv2")
    parser.add_argument("--run-ablation", action="store_true")
    parser.add_argument("--skip-cnn", action="store_true")
    parser.add_argument("--output-dir", type=Path, default=Path("results/tables"))
    args = parser.parse_args()

    with args.config.open("r", encoding="utf-8") as f:
        cfg = yaml.safe_load(f)

    device = "cuda" if torch.cuda.is_available() else "cpu"
    seeds = cfg["evaluation"]["seeds"]
    fraction = float(cfg["evaluation"]["label_fraction"])
    reg = float(cfg["alignment"]["reg"])
    max_iter = int(cfg["classifier"]["max_iter"])

    raw_data = {k: load_cwru_load(rpm, cfg) for k, rpm in cfg["dataset"]["loads"].items()}

    t0 = time.perf_counter()
    emb_cache: dict[str, tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]] = {}
    for load, (X_tr, _, X_te, _, _) in raw_data.items():
        zt_tr, zf_tr = extract_features(args.backbone, X_tr, cfg, device)
        zt_te, zf_te = extract_features(args.backbone, X_te, cfg, device)
        emb_cache[load] = (zt_tr, zf_tr, zt_te, zf_te)
    print(f"[{args.backbone}] Dual-domain extraction across 4 loads finished in {time.perf_counter() - t0:.2f} s ({device})")

    task_rows: list[dict[str, Any]] = []
    for src, tgt in cfg["evaluation"]["tasks"]:
        X_tr_raw, y_tr, _, _, src_lbls = raw_data[src]
        _, _, X_te_raw, y_te_raw, tgt_lbls = raw_data[tgt]
        y_te, mask = align_target_labels(y_te_raw, src_lbls, tgt_lbls)

        zt_s, zf_s, _, _ = emb_cache[src]
        _, _, zt_t, zf_t = emb_cache[tgt]
        zt_t, zf_t = zt_t[mask], zf_t[mask]

        raw_m, raw_s = eval_linear(zt_s, y_tr, zt_t, y_te, fraction, seeds, False, reg, max_iter)
        ours_m, ours_s = eval_linear(
            np.hstack([zt_s, zf_s]),
            y_tr,
            np.hstack([zt_t, zf_t]),
            y_te,
            fraction,
            seeds,
            True,
            reg,
            max_iter,
        )

        row: dict[str, Any] = {
            "task": f"{src}->{tgt}",
            "backbone": args.backbone,
            "raw_mean": raw_m,
            "raw_std": raw_s,
            "ours_mean": ours_m,
            "ours_std": ours_s,
        }

        if not args.skip_cnn:
            cnn_cfg = cfg["cnn_baseline"]
            cnn_scores = []
            for seed in seeds:
                sss = StratifiedShuffleSplit(n_splits=1, train_size=fraction, random_state=seed)
                idx, _ = next(sss.split(X_tr_raw, y_tr))
                cnn_scores.append(
                    train_eval_cnn(
                        X_tr_raw[idx, :, 0],
                        y_tr[idx],
                        X_te_raw[mask, :, 0],
                        y_te,
                        num_classes=len(src_lbls),
                        epochs=int(cnn_cfg["epochs"]),
                        batch_size=int(cnn_cfg["batch_size"]),
                        lr=float(cnn_cfg["lr"]),
                        seed=seed,
                        device=device,
                    )
                )
            row["cnn_mean"] = round(float(np.mean(cnn_scores)), 2)
            row["cnn_std"] = round(float(np.std(cnn_scores)), 2)

        task_rows.append(row)

    out_csv = args.output_dir / f"cwru_{args.backbone}_run.csv"
    write_csv(task_rows, out_csv)
    print(json.dumps(task_rows, indent=2))

    if args.run_ablation and args.backbone == "mantisv2":
        src, tgt = cfg["evaluation"]["ablation_task"]
        _, y_tr, _, _, src_lbls = raw_data[src]
        _, _, _, y_te_raw, tgt_lbls = raw_data[tgt]
        y_te, mask = align_target_labels(y_te_raw, src_lbls, tgt_lbls)
        zt_s, zf_s, _, _ = emb_cache[src]
        _, _, zt_t, zf_t = emb_cache[tgt]
        zt_t, zf_t = zt_t[mask], zf_t[mask]

        variants = [
            ("Time Only", zt_s, zt_t, False),
            ("FFT Only", zf_s, zf_t, False),
            ("Time + FFT (No CORAL)", np.hstack([zt_s, zf_s]), np.hstack([zt_t, zf_t]), False),
            ("Time + CORAL", zt_s, zt_t, True),
            ("Time + FFT + CORAL (Full)", np.hstack([zt_s, zf_s]), np.hstack([zt_t, zf_t]), True),
        ]
        abl_rows = []
        for label, zs, zt, use_c in variants:
            m, s = eval_linear(zs, y_tr, zt, y_te, fraction, seeds, use_c, reg, max_iter)
            abl_rows.append({"variant": label, "task": f"{src}->{tgt}", "mean": m, "std": s})
        write_csv(abl_rows, args.output_dir / "cwru_ablation_run.csv")
        print(json.dumps(abl_rows, indent=2))


if __name__ == "__main__":
    main()
