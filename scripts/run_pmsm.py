#!/usr/bin/env python3
"""Reproduce 3-Phase PMSM Stator Current In-Domain & Cross-Machine Benchmarks.

Dataset: Hugging Face `dydyd/current_vibration` (1.0 kW and 1.5 kW PMSM motors,
3-phase stator currents resampled 100 kHz -> 10 kHz, window length L=512,
3 classes: Healthy, ITSC, Inter-coil).
"""

from __future__ import annotations

import argparse
import csv
import json
import os
from pathlib import Path
from typing import Any

import numpy as np
import torch
import yaml
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
from sklearn.model_selection import StratifiedShuffleSplit, train_test_split
from sklearn.preprocessing import StandardScaler

from run_cwru import coral_align, to_rfft_interpolated, train_eval_cnn


def load_pmsm_tdms(
    motor_dir: str | Path,
    window_length: int = 512,
    downsample_factor: int = 10,
    max_windows_per_file: int = 150,
) -> tuple[np.ndarray, np.ndarray]:
    """Read 3-phase stator current TDMS recordings and segment into (N, 3, 512)."""
    from nptdms import TdmsFile

    X_list: list[np.ndarray] = []
    y_list: list[int] = []

    for root, _, files in os.walk(motor_dir):
        for fname in sorted(files):
            if not fname.endswith(".tdms"):
                continue
            low = fname.lower()
            if "healthy" in low or "normal" in low:
                label = 0
            elif "turn" in low:
                label = 1
            elif "coil" in low:
                label = 2
            else:
                continue

            tdms = TdmsFile.read(os.path.join(root, fname))
            phases: list[np.ndarray] = []
            for group in tdms.groups():
                for ch in group.channels():
                    cname = ch.name.lower()
                    if "current" in cname or cname in {"iu", "iv", "iw", "u", "v", "w"}:
                        phases.append(np.asarray(ch[:][::downsample_factor], dtype=np.float32))
            if len(phases) < 3:
                continue

            min_len = min(len(p) for p in phases[:3])
            sig = np.stack([p[:min_len] for p in phases[:3]], axis=0)
            n_win = min(min_len // window_length, max_windows_per_file)
            for w in range(n_win):
                X_list.append(sig[:, w * window_length : (w + 1) * window_length])
                y_list.append(label)

    if not X_list:
        raise FileNotFoundError(
            f"No 3-phase TDMS files found under '{motor_dir}'. "
            "Download 'dydyd/current_vibration' from Hugging Face first."
        )

    return np.asarray(X_list, dtype=np.float32), np.asarray(y_list, dtype=np.int64)


def extract_pmsm_mantis_dual(X_3phase: np.ndarray, cfg: dict[str, Any], device: str) -> np.ndarray:
    """Extract channel-concatenated Time + |rFFT| frozen MantisV2 features for 3 phases."""
    from mantis.architecture import MantisV2
    from mantis.trainer import MantisV2Trainer

    bcfg = cfg["backbone"]
    net = MantisV2(
        device=device,
        return_transf_layer=int(bcfg["return_transf_layer"]),
        output_token=str(bcfg["output_token"]),
    ).from_pretrained(str(bcfg["hf_id"]))
    trainer = MantisV2Trainer(device=device, network=net)

    z_time_blocks = []
    z_fft_blocks = []
    target_len = int(cfg["features"]["fft_target_length"])

    for ch in range(X_3phase.shape[1]):
        x_ch = X_3phase[:, ch : ch + 1, :]
        z_time_blocks.append(np.asarray(trainer.transform(x_ch), dtype=np.float32))
        x_fft = to_rfft_interpolated(x_ch, target_length=target_len)[:, None, :]
        z_fft_blocks.append(np.asarray(trainer.transform(x_fft), dtype=np.float32))

    return np.hstack(z_time_blocks + z_fft_blocks)


def write_csv(rows: list[dict[str, Any]], path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    if not rows:
        return
    keys = sorted({k for row in rows for k in row.keys()})
    with path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=keys)
        writer.writeheader()
        writer.writerows(rows)


def main() -> None:
    parser = argparse.ArgumentParser(description="Run 3-phase PMSM benchmarks.")
    parser.add_argument("--config", type=Path, default=Path("configs/pmsm.yaml"))
    parser.add_argument("--output-dir", type=Path, default=Path("results/tables"))
    args = parser.parse_args()

    with args.config.open("r", encoding="utf-8") as f:
        cfg = yaml.safe_load(f)

    device = "cuda" if torch.cuda.is_available() else "cpu"
    dcfg = cfg["dataset"]
    ecfg = cfg["evaluation"]
    seeds = ecfg["seeds"]
    reg = float(cfg["alignment"]["reg"])
    max_iter = int(cfg["classifier"]["max_iter"])
    class_weight = cfg["classifier"]["class_weight"]

    X10, y10 = load_pmsm_tdms(
        dcfg["motor_1kw_dir"],
        window_length=int(dcfg["window_length"]),
        downsample_factor=int(dcfg["downsample_factor"]),
        max_windows_per_file=int(dcfg["max_windows_per_file"]),
    )
    X15, y15 = load_pmsm_tdms(
        dcfg["motor_15kw_dir"],
        window_length=int(dcfg["window_length"]),
        downsample_factor=int(dcfg["downsample_factor"]),
        max_windows_per_file=int(dcfg["max_windows_per_file"]),
    )

    Z10 = extract_pmsm_mantis_dual(X10, cfg, device)
    Z15 = extract_pmsm_mantis_dual(X15, cfg, device)

    rows: list[dict[str, Any]] = []

    for motor_label, X_all, Z_all, y_all in [
        ("1.0kW", X10, Z10, y10),
        ("1.5kW", X15, Z15, y15),
    ]:
        X_tr, X_te, Z_tr, Z_te, y_tr, y_te = train_test_split(
            X_all,
            Z_all,
            y_all,
            test_size=float(ecfg["in_domain_test_size"]),
            stratify=y_all,
            random_state=int(ecfg["split_seed"]),
        )

        # Full 80% split evaluation
        sc_full = StandardScaler()
        clf_full = LogisticRegression(max_iter=max_iter, class_weight=class_weight, random_state=42)
        clf_full.fit(sc_full.fit_transform(Z_tr), y_tr)
        acc_full = float(clf_full.score(sc_full.transform(Z_te), y_te) * 100.0)
        print(f"=== PMSM {motor_label} In-Domain (80% train): {acc_full:.2f}% ===")
        print(
            classification_report(
                y_te,
                clf_full.predict(sc_full.transform(Z_te)),
                target_names=["Healthy", "ITSC", "Inter-coil"],
            )
        )
        rows.append(
            {
                "setting": f"in_domain_{motor_label}",
                "fraction": 0.80,
                "ours_mean": round(acc_full, 2),
                "ours_std": 0.0,
            }
        )

        # Few-shot efficiency sweep
        for frac in ecfg["fractions"]:
            cnn_scores, ours_scores = [], []
            for seed in seeds:
                sss = StratifiedShuffleSplit(n_splits=1, train_size=float(frac), random_state=seed)
                idx, _ = next(sss.split(Z_tr, y_tr))

                sc = StandardScaler()
                clf = LogisticRegression(max_iter=max_iter, class_weight=class_weight, random_state=seed)
                clf.fit(sc.fit_transform(Z_tr[idx]), y_tr[idx])
                ours_scores.append(float(clf.score(sc.transform(Z_te), y_te) * 100.0))

                cnn_scores.append(
                    train_eval_cnn(
                        X_tr[idx],
                        y_tr[idx],
                        X_te,
                        y_te,
                        num_classes=3,
                        epochs=int(cfg["cnn_baseline"]["epochs"]),
                        batch_size=int(cfg["cnn_baseline"]["batch_size"]),
                        lr=float(cfg["cnn_baseline"]["lr"]),
                        seed=seed,
                        device=device,
                    )
                )

            rows.append(
                {
                    "setting": f"in_domain_{motor_label}",
                    "fraction": float(frac),
                    "cnn_mean": round(float(np.mean(cnn_scores)), 2),
                    "cnn_std": round(float(np.std(cnn_scores)), 2),
                    "ours_mean": round(float(np.mean(ours_scores)), 2),
                    "ours_std": round(float(np.std(ours_scores)), 2),
                }
            )

    # Cross-machine transfer (5% labeled, documenting physical domain gap)
    cross_frac = float(ecfg["cross_machine_fraction"])
    for name, Xs, Zs, ys, Xt, Zt, yt in [
        ("cross_1.0kW->1.5kW", X10, Z10, y10, X15, Z15, y15),
        ("cross_1.5kW->1.0kW", X15, Z15, y15, X10, Z10, y10),
    ]:
        cnn_scores, raw_scores, ours_scores = [], [], []
        for seed in seeds:
            sss = StratifiedShuffleSplit(n_splits=1, train_size=cross_frac, random_state=seed)
            idx, _ = next(sss.split(Zs, ys))

            xs_sc = StandardScaler().fit_transform(Zs[idx])
            xt_sc = StandardScaler().fit_transform(Zt)

            clf_raw = LogisticRegression(max_iter=max_iter, class_weight=class_weight, random_state=seed)
            clf_raw.fit(xs_sc, ys[idx])
            raw_scores.append(float(clf_raw.score(xt_sc, yt) * 100.0))

            xs_al = coral_align(xs_sc, xt_sc, reg=reg)
            clf_ours = LogisticRegression(max_iter=max_iter, class_weight=class_weight, random_state=seed)
            clf_ours.fit(xs_al, ys[idx])
            ours_scores.append(float(clf_ours.score(xt_sc, yt) * 100.0))

            cnn_scores.append(
                train_eval_cnn(
                    Xs[idx],
                    ys[idx],
                    Xt,
                    yt,
                    num_classes=3,
                    epochs=int(cfg["cnn_baseline"]["epochs"]),
                    batch_size=int(cfg["cnn_baseline"]["batch_size"]),
                    lr=float(cfg["cnn_baseline"]["lr"]),
                    seed=seed,
                    device=device,
                )
            )

        rows.append(
            {
                "setting": name,
                "fraction": cross_frac,
                "cnn_mean": round(float(np.mean(cnn_scores)), 2),
                "cnn_std": round(float(np.std(cnn_scores)), 2),
                "raw_mean": round(float(np.mean(raw_scores)), 2),
                "raw_std": round(float(np.std(raw_scores)), 2),
                "ours_mean": round(float(np.mean(ours_scores)), 2),
                "ours_std": round(float(np.std(ours_scores)), 2),
            }
        )

    write_csv(rows, args.output_dir / "pmsm_run.csv")
    print(json.dumps(rows, indent=2))


if __name__ == "__main__":
    main()
