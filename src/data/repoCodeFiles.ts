export interface RepoFileSpec {
  path: string;
  folder: string;
  name: string;
  language: 'markdown' | 'python' | 'yaml' | 'toml' | 'json' | 'ipynb' | 'text' | 'gitignore';
  summary: string;
  isReferenceNotebook?: boolean;
  content: string;
}

const REPRODUCE_NOTEBOOK_JSON = JSON.stringify(
  {
    nbformat: 4,
    nbformat_minor: 5,
    metadata: {
      kernelspec: {
        display_name: 'Python 3',
        language: 'python',
        name: 'python3',
      },
      language_info: {
        name: 'python',
        version: '3.10.0',
      },
    },
    cells: [
      {
        cell_type: 'markdown',
        metadata: {},
        source: [
          '# Data-Efficient and Load-Invariant Motor Fault Diagnosis\n',
          '\n',
          '**Authors:** Mohammadreza Hiedary (First Author), Hossein Harizavian (Second Author) — Shahid Chamran University of Ahvaz\n',
          '\n',
          'This clean reproduction notebook invokes the modular `motor_fd` package to reproduce:\n',
          '1. **CWRU 6-Task Cross-Load Bearing Benchmark** (5% labeled source data, 3 seeds `[42, 0, 1]`, MantisV2 + MOMENT-1-small + 1D-CNN).\n',
          '2. **0HP -> 3HP Component Ablation** (Time Only, FFT Only, Time+FFT, Time+CORAL, Full Method).\n',
          '3. **3-Phase PMSM Few-Shot In-Domain & Cross-Machine Evaluation** (1.0 kW and 1.5 kW motors).\n',
        ],
      },
      {
        cell_type: 'code',
        execution_count: null,
        metadata: {},
        outputs: [],
        source: [
          'import json\n',
          'from pathlib import Path\n',
          'import torch\n',
          'import yaml\n',
          '\n',
          'from motor_fd.train_eval import (\n',
          '    run_cwru_ablation,\n',
          '    run_cwru_benchmark,\n',
          '    run_pmsm_benchmark,\n',
          '    save_results,\n',
          ')\n',
          '\n',
          'DEVICE = "cuda" if torch.cuda.is_available() else "cpu"\n',
          'print(f"Active compute device: {DEVICE}")\n',
        ],
      },
      {
        cell_type: 'markdown',
        metadata: {},
        source: [
          '## 1. Load YAML Experiment Configuration\n',
          'Configurations live in `configs/cwru_coral.yaml` and `configs/pmsm_fewshot.yaml`.\n',
        ],
      },
      {
        cell_type: 'code',
        execution_count: null,
        metadata: {},
        outputs: [],
        source: [
          'with open("../configs/cwru_coral.yaml", "r", encoding="utf-8") as f:\n',
          '    cwru_cfg = yaml.safe_load(f)\n',
          '\n',
          'with open("../configs/pmsm_fewshot.yaml", "r", encoding="utf-8") as f:\n',
          '    pmsm_cfg = yaml.safe_load(f)\n',
          '\n',
          'print("CWRU tasks:", cwru_cfg["experiment"]["tasks"])\n',
          'print("Seeds:", cwru_cfg["experiment"]["seeds"])\n',
          'print("CORAL reg:", cwru_cfg["alignment"]["reg"])\n',
        ],
      },
      {
        cell_type: 'markdown',
        metadata: {},
        source: [
          '## 2. CWRU 6-Task Cross-Load Benchmark (MantisV2 vs MOMENT-1-small vs 1D-CNN)\n',
          'Evaluates `0HP->1HP`, `0HP->2HP`, `0HP->3HP`, `3HP->0HP`, `3HP->1HP`, `3HP->2HP` at 5% labeled source data across seeds `[42, 0, 1]`.\n',
        ],
      },
      {
        cell_type: 'code',
        execution_count: null,
        metadata: {},
        outputs: [],
        source: [
          'mantis_results = run_cwru_benchmark(\n',
          '    backbone="mantisv2",\n',
          '    tasks=[tuple(t) for t in cwru_cfg["experiment"]["tasks"]],\n',
          '    fraction=cwru_cfg["experiment"]["label_fraction"],\n',
          '    seeds=cwru_cfg["experiment"]["seeds"],\n',
          '    coral_reg=cwru_cfg["alignment"]["reg"],\n',
          '    include_cnn_baseline=True,\n',
          '    device=DEVICE,\n',
          ')\n',
          'save_results(mantis_results, Path("../artifacts/cwru_mantisv2_5pct"))\n',
          'print(json.dumps(mantis_results, indent=2))\n',
        ],
      },
      {
        cell_type: 'code',
        execution_count: null,
        metadata: {},
        outputs: [],
        source: [
          'moment_results = run_cwru_benchmark(\n',
          '    backbone="moment",\n',
          '    tasks=[tuple(t) for t in cwru_cfg["experiment"]["tasks"]],\n',
          '    fraction=cwru_cfg["experiment"]["label_fraction"],\n',
          '    seeds=cwru_cfg["experiment"]["seeds"],\n',
          '    coral_reg=cwru_cfg["alignment"]["reg"],\n',
          '    include_cnn_baseline=False,\n',
          '    device=DEVICE,\n',
          ')\n',
          'save_results(moment_results, Path("../artifacts/cwru_moment_5pct"))\n',
          'print(json.dumps(moment_results, indent=2))\n',
        ],
      },
      {
        cell_type: 'markdown',
        metadata: {},
        source: [
          '## 3. Component Ablation & GPU Runtime Timing (`0HP -> 3HP`, 5% Labels)\n',
        ],
      },
      {
        cell_type: 'code',
        execution_count: null,
        metadata: {},
        outputs: [],
        source: [
          'ablation_results = run_cwru_ablation(\n',
          '    source_load="0HP",\n',
          '    target_load="3HP",\n',
          '    fraction=cwru_cfg["experiment"]["label_fraction"],\n',
          '    seeds=cwru_cfg["experiment"]["seeds"],\n',
          '    coral_reg=cwru_cfg["alignment"]["reg"],\n',
          '    device=DEVICE,\n',
          ')\n',
          'save_results(ablation_results, Path("../artifacts/cwru_ablation_0hp_3hp"))\n',
          'print(json.dumps(ablation_results, indent=2))\n',
        ],
      },
      {
        cell_type: 'markdown',
        metadata: {},
        source: [
          '## 4. 3-Phase PMSM Stator Current Benchmark (`1.0 kW` & `1.5 kW`)\n',
          'Ensure the Hugging Face dataset `dydyd/current_vibration` is downloaded locally into the directories configured in `configs/pmsm_fewshot.yaml`.\n',
        ],
      },
      {
        cell_type: 'code',
        execution_count: null,
        metadata: {},
        outputs: [],
        source: [
          'pmsm_results = run_pmsm_benchmark(\n',
          '    motor_1kw_dir=pmsm_cfg["data"]["motor_1kw_dir"],\n',
          '    motor_15kw_dir=pmsm_cfg["data"]["motor_15kw_dir"],\n',
          '    fractions=pmsm_cfg["experiment"]["fractions"],\n',
          '    seeds=pmsm_cfg["experiment"]["seeds"],\n',
          '    coral_reg=pmsm_cfg["alignment"]["reg"],\n',
          '    device=DEVICE,\n',
          ')\n',
          'save_results(pmsm_results, Path("../artifacts/pmsm_results"))\n',
          'print(json.dumps(pmsm_results, indent=2))\n',
        ],
      },
    ],
  },
  null,
  2
);

export const REPO_CODE_FILES: RepoFileSpec[] = [
  {
    path: 'src/motor_fd/__init__.py',
    folder: 'src/motor_fd',
    name: '__init__.py',
    language: 'python',
    summary: 'Public package API for motor_fd preprocessing, CORAL alignment, foundation adapters, and evaluation',
    content: `"""Data-Efficient and Load-Invariant Motor Fault Diagnosis (motor_fd).

Frozen time-series foundation models (MantisV2 / MOMENT-1-small) paired with
dual time-frequency (Time + |rFFT|) feature fusion, unsupervised regularized
CORAL covariance alignment, and lightweight linear classification.
"""

from motor_fd.alignment import coral_align, fit_transform_coral_pair
from motor_fd.models import (
    BaseFoundationExtractor,
    MantisV2Extractor,
    MomentSmallExtractor,
    Simple1DCNN,
    build_extractor,
    train_eval_1d_cnn,
)
from motor_fd.preprocessing import (
    DualDomainScalerFusion,
    compute_rfft_interpolated,
    segment_windows,
)

__version__ = "1.0.0"

__all__ = [
    "__version__",
    "segment_windows",
    "compute_rfft_interpolated",
    "DualDomainScalerFusion",
    "coral_align",
    "fit_transform_coral_pair",
    "BaseFoundationExtractor",
    "MantisV2Extractor",
    "MomentSmallExtractor",
    "Simple1DCNN",
    "build_extractor",
    "train_eval_1d_cnn",
]
`,
  },
  {
    path: 'src/motor_fd/preprocessing.py',
    folder: 'src/motor_fd',
    name: 'preprocessing.py',
    language: 'python',
    summary: 'Fixed-length L=512 windowing, |rFFT| linear interpolation to 512 bins, and independent StandardScaler fusion',
    content: `"""Signal windowing, dual-domain FFT transformation, and feature fusion.

Implements:
  - Fixed-length window segmentation (L = 512) for 1D and multichannel streams.
  - Single-sided real FFT magnitude |rFFT(X)| linearly interpolated from
    (L // 2 + 1) bins back to L = 512 bins for native TSFM compatibility.
  - Independent source/target StandardScaler normalization and Time+FFT fusion.
"""

from __future__ import annotations

from dataclasses import dataclass

import numpy as np
from sklearn.preprocessing import StandardScaler


def segment_windows(
    signal: np.ndarray,
    window_length: int = 512,
    stride: int | None = None,
    max_windows: int | None = None,
) -> np.ndarray:
    """Slice a continuous 1D or multichannel signal into fixed-length windows.

    Parameters
    ----------
    signal : np.ndarray
        Input array of shape \`\`(T,)\`\` or \`\`(C, T)\`\`.
    window_length : int, default=512
        Number of samples per window \`\`L\`\`.
    stride : int | None, default=None
        Step size between consecutive windows. Defaults to non-overlapping
        \`\`window_length\`\`.
    max_windows : int | None, default=None
        Optional upper bound on extracted windows.

    Returns
    -------
    np.ndarray
        Float32 tensor of shape \`\`(N, C, window_length)\`\`.
    """
    if window_length <= 0:
        raise ValueError(f"window_length must be positive, got {window_length}")

    arr = np.asarray(signal, dtype=np.float32)
    if arr.ndim == 1:
        arr = arr[np.newaxis, :]
    elif arr.ndim != 2:
        raise ValueError(f"Expected 1D (T,) or 2D (C, T) signal, got shape {arr.shape}")

    step = window_length if stride is None else stride
    if step <= 0:
        raise ValueError(f"stride must be positive, got {step}")

    n_channels, total_len = arr.shape
    if total_len < window_length:
        return np.empty((0, n_channels, window_length), dtype=np.float32)

    n_possible = (total_len - window_length) // step + 1
    n_win = min(n_possible, max_windows) if max_windows is not None else n_possible

    windows = np.empty((n_win, n_channels, window_length), dtype=np.float32)
    for i in range(n_win):
        start = i * step
        windows[i] = arr[:, start : start + window_length]
    return windows


def compute_rfft_interpolated(
    X: np.ndarray,
    target_length: int = 512,
) -> np.ndarray:
    """Compute |rFFT(X)| magnitude spectrum and linearly interpolate to target_length.

    For an input window of length \`\`L = 512\`\`, \`\`np.fft.rfft\`\` produces 257
    non-negative frequency bins. Each channel spectrum is linearly interpolated
    onto a uniform grid of length \`\`target_length = 512\`\` so frozen time-series
    foundation models can ingest spectral inputs directly without architectural
    modification.

    Parameters
    ----------
    X : np.ndarray
        Input time-domain array of shape \`\`(N, L)\`\` or \`\`(N, C, L)\`\`.
    target_length : int, default=512
        Output frequency-grid length.

    Returns
    -------
    np.ndarray
        Float32 array matching the rank of \`\`X\`\` with last axis \`\`target_length\`\`.
    """
    arr = np.asarray(X, dtype=np.float32)
    if arr.ndim not in (2, 3):
        raise ValueError(f"Expected 2D (N, L) or 3D (N, C, L) input, got shape {arr.shape}")

    squeeze_channel = arr.ndim == 2
    if squeeze_channel:
        arr = arr[:, np.newaxis, :]

    fft_mag = np.abs(np.fft.rfft(arr, axis=-1))  # (N, C, L // 2 + 1)
    n_bins = fft_mag.shape[-1]
    x_old = np.linspace(0.0, 1.0, n_bins, dtype=np.float64)
    x_new = np.linspace(0.0, 1.0, target_length, dtype=np.float64)

    n_samples, n_channels, _ = fft_mag.shape
    out = np.empty((n_samples, n_channels, target_length), dtype=np.float32)
    for i in range(n_samples):
        for c in range(n_channels):
            out[i, c] = np.interp(x_new, x_old, fft_mag[i, c]).astype(np.float32)

    return out[:, 0, :] if squeeze_channel else out


@dataclass
class DualDomainScalerFusion:
    """Fuse Time and FFT embeddings with independent domain-wise standardization.

    In cross-load and cross-machine transfer, fitting independent
    \`\`StandardScaler\`\` instances on source and unlabeled target embeddings
    removes first-order mean and variance shifts prior to CORAL covariance
    alignment.
    """

    independent_target_scaling: bool = True

    def fuse(
        self,
        z_time: np.ndarray,
        z_fft: np.ndarray | None = None,
    ) -> np.ndarray:
        """Concatenate Time and optional FFT embedding matrices column-wise."""
        zt = np.asarray(z_time, dtype=np.float64)
        if z_fft is None:
            return zt
        zf = np.asarray(z_fft, dtype=np.float64)
        if zt.shape[0] != zf.shape[0]:
            raise ValueError(
                f"Sample count mismatch between z_time ({zt.shape[0]}) and z_fft ({zf.shape[0]})"
            )
        return np.hstack([zt, zf])

    def transform_pair(
        self,
        z_src_time: np.ndarray,
        z_tgt_time: np.ndarray,
        z_src_fft: np.ndarray | None = None,
        z_tgt_fft: np.ndarray | None = None,
    ) -> tuple[np.ndarray, np.ndarray]:
        """Fuse and standardize source and target dual-domain representations."""
        z_src = self.fuse(z_src_time, z_src_fft)
        z_tgt = self.fuse(z_tgt_time, z_tgt_fft)

        src_scaler = StandardScaler()
        z_src_scaled = src_scaler.fit_transform(z_src)

        if self.independent_target_scaling:
            tgt_scaler = StandardScaler()
            z_tgt_scaled = tgt_scaler.fit_transform(z_tgt)
        else:
            z_tgt_scaled = src_scaler.transform(z_tgt)

        return z_src_scaled, z_tgt_scaled
`,
  },
  {
    path: 'src/motor_fd/alignment.py',
    folder: 'src/motor_fd',
    name: 'alignment.py',
    language: 'python',
    summary: 'Unsupervised regularized CORAL covariance whitening/re-coloring with numerically safe eigendecomposition',
    content: `"""Unsupervised Second-Order CORAL Domain Alignment.

Aligns source domain feature covariance to unlabeled target domain covariance
using closed-form symmetric eigendecomposition with isotropic ridge
regularization:

    C_s = cov(X_s) + reg * I
    C_t = cov(X_t) + reg * I
    X_s_aligned = X_s @ C_s^{-1/2} @ C_t^{1/2}

Reference:
    Sun, Feng, Saenko (2016), "Return of Frustratingly Easy Domain Adaptation".
"""

from __future__ import annotations

import numpy as np
from sklearn.preprocessing import StandardScaler


def _safe_sym_matrix_power(
    matrix: np.ndarray,
    power: float,
    min_eigval: float = 1e-6,
) -> np.ndarray:
    """Compute a real symmetric matrix fractional power via eigendecomposition.

    Symmetrizes the input before \`\`np.linalg.eigh\`\` and clamps eigenvalues to
    \`\`min_eigval\`\` to guarantee numerical stability in low-sample regimes.
    """
    sym = 0.5 * (matrix + matrix.T)
    eigvals, eigvecs = np.linalg.eigh(sym)
    clamped = np.maximum(eigvals, min_eigval)
    powered = np.power(clamped, power)
    return (eigvecs * powered) @ eigvecs.T


def coral_align(
    X_source: np.ndarray,
    X_target: np.ndarray,
    reg: float = 1.0,
    min_eigval: float = 1e-6,
) -> np.ndarray:
    """Align source embeddings to target second-order statistics via CORAL.

    Parameters
    ----------
    X_source : np.ndarray, shape (n_source, d)
        Standardized source embeddings.
    X_target : np.ndarray, shape (n_target, d)
        Standardized unlabeled target embeddings.
    reg : float, default=1.0
        Isotropic ridge regularization added to both covariance matrices.
    min_eigval : float, default=1e-6
        Lower eigenvalue clamp for safe inverse square root.

    Returns
    -------
    np.ndarray, shape (n_source, d)
        Covariance-aligned source embeddings mapped into the target subspace.
    """
    if reg < 0.0:
        raise ValueError(f"Regularization parameter reg must be >= 0, got {reg}")

    Xs = np.asarray(X_source, dtype=np.float64)
    Xt = np.asarray(X_target, dtype=np.float64)

    if Xs.ndim != 2 or Xt.ndim != 2:
        raise ValueError(
            f"Expected 2D arrays for CORAL, got Xs={Xs.shape}, Xt={Xt.shape}"
        )
    if Xs.shape[1] != Xt.shape[1]:
        raise ValueError(
            f"Feature dimension mismatch: Xs has {Xs.shape[1]}, Xt has {Xt.shape[1]}"
        )
    if Xs.shape[0] < 2 or Xt.shape[0] < 2:
        raise ValueError("CORAL requires at least 2 samples in both source and target.")

    dim = Xs.shape[1]
    eye = np.eye(dim, dtype=np.float64)

    cov_s = np.cov(Xs, rowvar=False) + reg * eye
    cov_t = np.cov(Xt, rowvar=False) + reg * eye

    cov_s_inv_sqrt = _safe_sym_matrix_power(cov_s, -0.5, min_eigval=min_eigval)
    cov_t_sqrt = _safe_sym_matrix_power(cov_t, 0.5, min_eigval=min_eigval)

    return Xs @ cov_s_inv_sqrt @ cov_t_sqrt


def fit_transform_coral_pair(
    X_source: np.ndarray,
    X_target: np.ndarray,
    reg: float = 1.0,
) -> tuple[np.ndarray, np.ndarray]:
    """Independently standardize source/target embeddings and apply CORAL."""
    Xs_scaled = StandardScaler().fit_transform(np.asarray(X_source, dtype=np.float64))
    Xt_scaled = StandardScaler().fit_transform(np.asarray(X_target, dtype=np.float64))
    Xs_aligned = coral_align(Xs_scaled, Xt_scaled, reg=reg)
    return Xs_aligned, Xt_scaled
`,
  },
  {
    path: 'src/motor_fd/models.py',
    folder: 'src/motor_fd',
    name: 'models.py',
    language: 'python',
    summary: 'Abstract frozen TSFM extractor interface, MantisV2 & MOMENT-1-small adapters, and 1D-CNN scratch baseline',
    content: `"""Frozen Time-Series Foundation Model Adapters and 1D-CNN Scratch Baseline.

Provides a unified \`\`BaseFoundationExtractor\`\` interface supporting:
  - \`\`MantisV2Extractor\`\` (paris-noah/MantisV2, layer 2, output_token="combined")
  - \`\`MomentSmallExtractor\`\` (AutonLab/MOMENT-1-small, task_name="embedding")
  - \`\`Simple1DCNN\`\` (3-block convolutional baseline trained from scratch)
"""

from __future__ import annotations

from abc import ABC, abstractmethod

import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, TensorDataset

from motor_fd.preprocessing import compute_rfft_interpolated


class BaseFoundationExtractor(ABC):
    """Abstract interface for frozen time-series foundation model extractors."""

    def __init__(self, device: str | None = None) -> None:
        self.device = device or ("cuda" if torch.cuda.is_available() else "cpu")

    @abstractmethod
    def encode_single_channel(self, X: np.ndarray) -> np.ndarray:
        """Encode single-channel windows of shape \`\`(N, 1, L)\`\` into \`\`(N, D)\`\`."""

    def extract_dual_domain(
        self,
        X: np.ndarray,
        include_fft: bool = True,
        target_length: int = 512,
    ) -> tuple[np.ndarray, np.ndarray | None]:
        """Extract channel-concatenated Time and optional FFT embeddings.

        Accepts \`\`(N, L)\`\` or \`\`(N, C, L)\`\` inputs. For multichannel signals
        such as 3-phase PMSM current \`\`(N, 3, 512)\`\`, each phase is encoded
        independently and concatenated along the feature dimension.
        """
        arr = np.asarray(X, dtype=np.float32)
        if arr.ndim == 2:
            arr = arr[:, np.newaxis, :]
        elif arr.ndim != 3:
            raise ValueError(f"Expected 2D (N, L) or 3D (N, C, L), got shape {arr.shape}")

        z_time_blocks: list[np.ndarray] = []
        z_fft_blocks: list[np.ndarray] = []

        for ch in range(arr.shape[1]):
            x_ch = arr[:, ch : ch + 1, :]
            z_time_blocks.append(self.encode_single_channel(x_ch))
            if include_fft:
                x_fft = compute_rfft_interpolated(x_ch, target_length=target_length)
                z_fft_blocks.append(self.encode_single_channel(x_fft))

        z_time = np.hstack(z_time_blocks)
        z_fft = np.hstack(z_fft_blocks) if include_fft else None
        return z_time, z_fft


class MantisV2Extractor(BaseFoundationExtractor):
    """Frozen paris-noah/MantisV2 adapter using layer-2 combined token output."""

    def __init__(
        self,
        model_id: str = "paris-noah/MantisV2",
        return_transf_layer: int = 2,
        output_token: str = "combined",
        device: str | None = None,
    ) -> None:
        super().__init__(device=device)
        from mantis.architecture import MantisV2
        from mantis.trainer import MantisV2Trainer

        network = MantisV2(
            device=self.device,
            return_transf_layer=return_transf_layer,
            output_token=output_token,
        ).from_pretrained(model_id)
        self.trainer = MantisV2Trainer(device=self.device, network=network)

    def encode_single_channel(self, X: np.ndarray) -> np.ndarray:
        return np.asarray(self.trainer.transform(X), dtype=np.float32)


class MomentSmallExtractor(BaseFoundationExtractor):
    """Frozen AutonLab/MOMENT-1-small adapter in embedding mode."""

    def __init__(
        self,
        model_id: str = "AutonLab/MOMENT-1-small",
        batch_size: int = 128,
        device: str | None = None,
    ) -> None:
        super().__init__(device=device)
        from momentfm import MOMENTPipeline

        self.batch_size = batch_size
        self.model = MOMENTPipeline.from_pretrained(
            model_id,
            model_kwargs={"task_name": "embedding"},
        )
        self.model.init()
        self.model.to(self.device)
        self.model.eval()

    @torch.no_grad()
    def encode_single_channel(self, X: np.ndarray) -> np.ndarray:
        tensor_x = torch.tensor(X, dtype=torch.float32)
        outputs: list[np.ndarray] = []
        for idx in range(0, len(tensor_x), self.batch_size):
            batch = tensor_x[idx : idx + self.batch_size].to(self.device)
            mask = torch.ones((batch.shape[0], batch.shape[2]), device=self.device)
            emb = self.model(x_enc=batch, input_mask=mask).embeddings
            outputs.append(emb.detach().cpu().numpy())
        return np.vstack(outputs).astype(np.float32)


def build_extractor(
    backbone: str,
    device: str | None = None,
) -> BaseFoundationExtractor:
    """Factory returning a frozen TSFM feature extractor by name."""
    key = backbone.lower().strip()
    if key == "mantisv2":
        return MantisV2Extractor(device=device)
    if key in ("moment", "moment-1-small"):
        return MomentSmallExtractor(device=device)
    raise ValueError(f"Unsupported backbone '{backbone}'. Expected 'mantisv2' or 'moment'.")


class Simple1DCNN(nn.Module):
    """Lightweight 3-block 1D-CNN baseline trained from scratch."""

    def __init__(self, in_channels: int, n_classes: int) -> None:
        super().__init__()
        self.features = nn.Sequential(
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
        )
        self.classifier = nn.Linear(128, n_classes)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        h = self.features(x).squeeze(-1)
        return self.classifier(h)


def train_eval_1d_cnn(
    X_train: np.ndarray,
    y_train: np.ndarray,
    X_test: np.ndarray,
    y_test: np.ndarray,
    n_classes: int,
    epochs: int = 40,
    batch_size: int = 64,
    lr: float = 1e-3,
    seed: int = 42,
    device: str | None = None,
) -> float:
    """Train Simple1DCNN from scratch and return test accuracy in percent."""
    torch.manual_seed(seed)
    np.random.seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)

    dev = device or ("cuda" if torch.cuda.is_available() else "cpu")

    X_tr = np.asarray(X_train, dtype=np.float32)
    X_te = np.asarray(X_test, dtype=np.float32)
    if X_tr.ndim == 2:
        X_tr = X_tr[:, np.newaxis, :]
    if X_te.ndim == 2:
        X_te = X_te[:, np.newaxis, :]

    mean = X_tr.mean(axis=(0, 2), keepdims=True)
    std = X_tr.std(axis=(0, 2), keepdims=True) + 1e-6
    X_tr = (X_tr - mean) / std
    X_te = (X_te - mean) / std

    model = Simple1DCNN(in_channels=X_tr.shape[1], n_classes=n_classes).to(dev)
    optimizer = torch.optim.Adam(model.parameters(), lr=lr)
    criterion = nn.CrossEntropyLoss()

    generator = torch.Generator()
    generator.manual_seed(seed)
    loader = DataLoader(
        TensorDataset(
            torch.tensor(X_tr, dtype=torch.float32),
            torch.tensor(y_train, dtype=torch.long),
        ),
        batch_size=min(batch_size, len(X_tr)),
        shuffle=True,
        generator=generator,
    )

    model.train()
    for _ in range(epochs):
        for bx, by in loader:
            bx = bx.to(dev)
            by = by.to(dev)
            optimizer.zero_grad()
            loss = criterion(model(bx), by)
            loss.backward()
            optimizer.step()

    model.eval()
    with torch.no_grad():
        logits = model(torch.tensor(X_te, dtype=torch.float32, device=dev))
        preds = logits.argmax(dim=1).cpu().numpy()
    return float((preds == y_test).mean() * 100.0)
`,
  },
  {
    path: 'src/motor_fd/train_eval.py',
    folder: 'src/motor_fd',
    name: 'train_eval.py',
    language: 'python',
    summary: 'Multi-seed CWRU & PMSM evaluation engine, mean ± std aggregation, JSON/CSV artifact export, and CLI',
    content: `"""Multi-seed Training, Cross-Condition Evaluation, and Artifact Export CLI.

Supports:
  - CWRU 6-task cross-load transfer benchmark (MantisV2, MOMENT-1-small, 1D-CNN)
  - CWRU 0HP -> 3HP component ablation & GPU extraction timing
  - 3-Phase PMSM (1.0 kW / 1.5 kW) few-shot in-domain and cross-machine evaluation
  - Deterministic mean +/- std reporting and JSON / CSV result serialization
"""

from __future__ import annotations

import argparse
import csv
import json
import os
import time
from pathlib import Path
from typing import Any, Sequence

import numpy as np
import yaml
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedShuffleSplit, train_test_split

from motor_fd.alignment import coral_align
from motor_fd.models import build_extractor, train_eval_1d_cnn
from motor_fd.preprocessing import DualDomainScalerFusion, segment_windows

CWRU_LOAD_RPMS: dict[str, str] = {
    "0HP": "1797",
    "1HP": "1772",
    "2HP": "1750",
    "3HP": "1730",
}

DEFAULT_CWRU_TASKS: list[tuple[str, str]] = [
    ("0HP", "1HP"),
    ("0HP", "2HP"),
    ("0HP", "3HP"),
    ("3HP", "0HP"),
    ("3HP", "1HP"),
    ("3HP", "2HP"),
]


def load_cwru_condition(
    rpm: str,
    window_length: int = 512,
    train_split: float = 0.8,
    seed: int = 42,
) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray, list[str]]:
    """Load one CWRU 12DriveEndFault load condition (14 classes incl. Normal)."""
    import cwru

    dataset = cwru.CWRU(
        "12DriveEndFault",
        rpm,
        window_length,
        train_split,
        seed=seed,
        normal_condition=True,
    )
    X_train = np.asarray(dataset.X_train, dtype=np.float32)
    y_train = np.asarray(dataset.y_train, dtype=np.int64)
    X_test = np.asarray(dataset.X_test, dtype=np.float32)
    y_test = np.asarray(dataset.y_test, dtype=np.int64)
    return X_train, y_train, X_test, y_test, list(dataset.labels)


def align_label_space(
    y_target: np.ndarray,
    source_labels: Sequence[str],
    target_labels: Sequence[str],
) -> tuple[np.ndarray, np.ndarray]:
    """Map target label indices into source class index order."""
    src_index = {label: idx for idx, label in enumerate(source_labels)}
    mapped = np.array([src_index.get(target_labels[int(y)], -1) for y in y_target], dtype=np.int64)
    valid_mask = mapped >= 0
    return mapped[valid_mask], valid_mask


def load_pmsm_tdms_folder(
    motor_dir: str | Path,
    window_length: int = 512,
    downsample_factor: int = 10,
    max_windows_per_file: int = 150,
) -> tuple[np.ndarray, np.ndarray]:
    """Load 3-phase PMSM stator current TDMS recordings (100 kHz -> 10 kHz).

    Class mapping:
      0 = Healthy, 1 = Inter-turn short circuit (ITSC), 2 = Inter-coil fault.
    """
    from nptdms import TdmsFile

    X_blocks: list[np.ndarray] = []
    y_blocks: list[np.ndarray] = []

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
            channels: list[np.ndarray] = []
            for group in tdms.groups():
                for ch in group.channels():
                    cname = ch.name.lower()
                    if "current" in cname or cname in {"iu", "iv", "iw", "u", "v", "w"}:
                        channels.append(np.asarray(ch[:][::downsample_factor], dtype=np.float32))

            if len(channels) < 3:
                continue

            min_len = min(len(c) for c in channels[:3])
            stacked = np.stack([c[:min_len] for c in channels[:3]], axis=0)
            wins = segment_windows(
                stacked,
                window_length=window_length,
                stride=window_length,
                max_windows=max_windows_per_file,
            )
            if len(wins) > 0:
                X_blocks.append(wins)
                y_blocks.append(np.full(len(wins), label, dtype=np.int64))

    if not X_blocks:
        raise FileNotFoundError(f"No valid 3-phase TDMS files found under {motor_dir}")

    return np.concatenate(X_blocks, axis=0), np.concatenate(y_blocks, axis=0)


def evaluate_linear_transfer(
    z_src_time: np.ndarray,
    y_src: np.ndarray,
    z_tgt_time: np.ndarray,
    y_tgt: np.ndarray,
    z_src_fft: np.ndarray | None = None,
    z_tgt_fft: np.ndarray | None = None,
    fraction: float = 0.05,
    seeds: Sequence[int] = (42, 0, 1),
    use_coral: bool = True,
    coral_reg: float = 1.0,
    max_iter: int = 1000,
    class_weight: str | None = None,
) -> dict[str, Any]:
    """Run stratified multi-seed linear evaluation with optional CORAL alignment."""
    fusion = DualDomainScalerFusion(independent_target_scaling=True)
    seed_scores: list[float] = []

    for seed in seeds:
        if fraction < 1.0:
            splitter = StratifiedShuffleSplit(n_splits=1, train_size=fraction, random_state=seed)
            sub_idx, _ = next(splitter.split(z_src_time, y_src))
        else:
            sub_idx = np.arange(len(y_src))

        xs_scaled, xt_scaled = fusion.transform_pair(
            z_src_time=z_src_time[sub_idx],
            z_tgt_time=z_tgt_time,
            z_src_fft=z_src_fft[sub_idx] if z_src_fft is not None else None,
            z_tgt_fft=z_tgt_fft if z_tgt_fft is not None else None,
        )

        if use_coral:
            xs_train = coral_align(xs_scaled, xt_scaled, reg=coral_reg)
        else:
            xs_train = xs_scaled

        clf = LogisticRegression(
            max_iter=max_iter,
            class_weight=class_weight,
            random_state=seed,
        )
        clf.fit(xs_train, y_src[sub_idx])
        acc = float(clf.score(xt_scaled, y_tgt) * 100.0)
        seed_scores.append(acc)

    return {
        "mean": round(float(np.mean(seed_scores)), 2),
        "std": round(float(np.std(seed_scores)), 2),
        "seeds": {str(s): round(v, 2) for s, v in zip(seeds, seed_scores)},
    }


def run_cwru_benchmark(
    backbone: str = "mantisv2",
    tasks: Sequence[tuple[str, str]] = DEFAULT_CWRU_TASKS,
    fraction: float = 0.05,
    seeds: Sequence[int] = (42, 0, 1),
    coral_reg: float = 1.0,
    include_cnn_baseline: bool = True,
    device: str | None = None,
) -> list[dict[str, Any]]:
    """Run CWRU cross-load benchmark across all requested transfer tasks."""
    extractor = build_extractor(backbone=backbone, device=device)

    needed_loads = sorted({load for pair in tasks for load in pair})
    raw_cache = {load: load_cwru_condition(CWRU_LOAD_RPMS[load]) for load in needed_loads}

    feat_cache: dict[str, tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]] = {}
    for load, (X_tr, _, X_te, _, _) in raw_cache.items():
        zt_tr, zf_tr = extractor.extract_dual_domain(X_tr[:, :, 0], include_fft=True)
        zt_te, zf_te = extractor.extract_dual_domain(X_te[:, :, 0], include_fft=True)
        assert zf_tr is not None and zf_te is not None
        feat_cache[load] = (zt_tr, zf_tr, zt_te, zf_te)

    rows: list[dict[str, Any]] = []
    for src, tgt in tasks:
        X_tr_raw, y_tr, _, _, src_labels = raw_cache[src]
        _, _, X_te_raw, y_te_raw, tgt_labels = raw_cache[tgt]
        y_te, mask = align_label_space(y_te_raw, src_labels, tgt_labels)

        zt_s, zf_s, _, _ = feat_cache[src]
        _, _, zt_t, zf_t = feat_cache[tgt]
        zt_t, zf_t = zt_t[mask], zf_t[mask]

        raw_res = evaluate_linear_transfer(
            z_src_time=zt_s,
            y_src=y_tr,
            z_tgt_time=zt_t,
            y_tgt=y_te,
            fraction=fraction,
            seeds=seeds,
            use_coral=False,
        )
        ours_res = evaluate_linear_transfer(
            z_src_time=zt_s,
            y_src=y_tr,
            z_tgt_time=zt_t,
            y_tgt=y_te,
            z_src_fft=zf_s,
            z_tgt_fft=zf_t,
            fraction=fraction,
            seeds=seeds,
            use_coral=True,
            coral_reg=coral_reg,
        )

        record: dict[str, Any] = {
            "task": f"{src}->{tgt}",
            "backbone": backbone,
            "fraction": fraction,
            "raw_mean": raw_res["mean"],
            "raw_std": raw_res["std"],
            "ours_mean": ours_res["mean"],
            "ours_std": ours_res["std"],
        }

        if include_cnn_baseline:
            cnn_scores: list[float] = []
            for seed in seeds:
                splitter = StratifiedShuffleSplit(n_splits=1, train_size=fraction, random_state=seed)
                sub_idx, _ = next(splitter.split(X_tr_raw, y_tr))
                cnn_scores.append(
                    train_eval_1d_cnn(
                        X_tr_raw[sub_idx, :, 0],
                        y_tr[sub_idx],
                        X_te_raw[mask, :, 0],
                        y_te,
                        n_classes=len(src_labels),
                        seed=seed,
                        device=device,
                    )
                )
            record["cnn_mean"] = round(float(np.mean(cnn_scores)), 2)
            record["cnn_std"] = round(float(np.std(cnn_scores)), 2)

        rows.append(record)
    return rows


def run_cwru_ablation(
    source_load: str = "0HP",
    target_load: str = "3HP",
    fraction: float = 0.05,
    seeds: Sequence[int] = (42, 0, 1),
    coral_reg: float = 1.0,
    device: str | None = None,
) -> list[dict[str, Any]]:
    """Run the 5-variant component ablation and time dual-domain extraction."""
    X_tr, y_tr, _, _, src_labels = load_cwru_condition(CWRU_LOAD_RPMS[source_load])
    _, _, X_te, y_te_raw, tgt_labels = load_cwru_condition(CWRU_LOAD_RPMS[target_load])
    y_te, mask = align_label_space(y_te_raw, src_labels, tgt_labels)

    extractor = build_extractor("mantisv2", device=device)
    t0 = time.perf_counter()
    zt_s, zf_s = extractor.extract_dual_domain(X_tr[:, :, 0], include_fft=True)
    zt_t, zf_t = extractor.extract_dual_domain(X_te[mask, :, 0], include_fft=True)
    extraction_sec = round(time.perf_counter() - t0, 2)
    assert zf_s is not None and zf_t is not None

    variants = [
        ("Time Only", zt_s, None, zt_t, None, False),
        ("FFT Only", zf_s, None, zf_t, None, False),
        ("Time + FFT (No CORAL)", zt_s, zf_s, zt_t, zf_t, False),
        ("Time + CORAL", zt_s, None, zt_t, None, True),
        ("Time + FFT + CORAL (Full)", zt_s, zf_s, zt_t, zf_t, True),
    ]

    results: list[dict[str, Any]] = []
    for name, zs_t, zs_f, zt_t_in, zt_f_in, use_coral in variants:
        metrics = evaluate_linear_transfer(
            z_src_time=zs_t,
            y_src=y_tr,
            z_tgt_time=zt_t_in,
            y_tgt=y_te,
            z_src_fft=zs_f,
            z_tgt_fft=zt_f_in,
            fraction=fraction,
            seeds=seeds,
            use_coral=use_coral,
            coral_reg=coral_reg,
        )
        results.append(
            {
                "variant": name,
                "task": f"{source_load}->{target_load}",
                "mean": metrics["mean"],
                "std": metrics["std"],
                "extraction_seconds": extraction_sec,
            }
        )
    return results


def run_pmsm_benchmark(
    motor_1kw_dir: str | Path,
    motor_15kw_dir: str | Path,
    fractions: Sequence[float] = (0.02, 0.05, 0.10, 0.50),
    seeds: Sequence[int] = (42, 0, 1),
    coral_reg: float = 1.0,
    device: str | None = None,
) -> list[dict[str, Any]]:
    """Run 3-phase PMSM few-shot in-domain and cross-machine evaluations."""
    X10, y10 = load_pmsm_tdms_folder(motor_1kw_dir)
    X15, y15 = load_pmsm_tdms_folder(motor_15kw_dir)

    extractor = build_extractor("mantisv2", device=device)
    zt10, zf10 = extractor.extract_dual_domain(X10, include_fft=True)
    zt15, zf15 = extractor.extract_dual_domain(X15, include_fft=True)
    assert zf10 is not None and zf15 is not None

    rows: list[dict[str, Any]] = []

    for motor_name, X_all, zt_all, zf_all, y_all in [
        ("1.0kW", X10, zt10, zf10, y10),
        ("1.5kW", X15, zt15, zf15, y15),
    ]:
        X_tr, X_te, zt_tr, zt_te, zf_tr, zf_te, y_tr, y_te = train_test_split(
            X_all, zt_all, zf_all, y_all, test_size=0.2, stratify=y_all, random_state=42
        )
        for frac in fractions:
            ours = evaluate_linear_transfer(
                z_src_time=zt_tr,
                y_src=y_tr,
                z_tgt_time=zt_te,
                y_tgt=y_te,
                z_src_fft=zf_tr,
                z_tgt_fft=zf_te,
                fraction=frac,
                seeds=seeds,
                use_coral=False,
                class_weight="balanced",
            )
            cnn_scores: list[float] = []
            for seed in seeds:
                splitter = StratifiedShuffleSplit(n_splits=1, train_size=frac, random_state=seed)
                idx, _ = next(splitter.split(X_tr, y_tr))
                cnn_scores.append(
                    train_eval_1d_cnn(
                        X_tr[idx],
                        y_tr[idx],
                        X_te,
                        y_te,
                        n_classes=3,
                        seed=seed,
                        device=device,
                    )
                )
            rows.append(
                {
                    "setting": f"in_domain_{motor_name}",
                    "fraction": frac,
                    "cnn_mean": round(float(np.mean(cnn_scores)), 2),
                    "cnn_std": round(float(np.std(cnn_scores)), 2),
                    "ours_mean": ours["mean"],
                    "ours_std": ours["std"],
                }
            )

    for name, zt_s, zf_s, y_s, zt_t, zf_t, y_t in [
        ("cross_1.0kW->1.5kW", zt10, zf10, y10, zt15, zf15, y15),
        ("cross_1.5kW->1.0kW", zt15, zf15, y15, zt10, zf10, y10),
    ]:
        ours_cross = evaluate_linear_transfer(
            z_src_time=zt_s,
            y_src=y_s,
            z_tgt_time=zt_t,
            y_tgt=y_t,
            z_src_fft=zf_s,
            z_tgt_fft=zf_t,
            fraction=0.05,
            seeds=seeds,
            use_coral=True,
            coral_reg=coral_reg,
            class_weight="balanced",
        )
        rows.append(
            {
                "setting": name,
                "fraction": 0.05,
                "ours_mean": ours_cross["mean"],
                "ours_std": ours_cross["std"],
            }
        )

    return rows


def save_results(rows: list[dict[str, Any]], output_stem: Path) -> None:
    """Serialize evaluation rows to both JSON and CSV."""
    output_stem.parent.mkdir(parents=True, exist_ok=True)
    json_path = output_stem.with_suffix(".json")
    csv_path = output_stem.with_suffix(".csv")

    with json_path.open("w", encoding="utf-8") as jf:
        json.dump(rows, jf, indent=2)

    if rows:
        fieldnames = sorted({k for row in rows for k in row.keys()})
        with csv_path.open("w", encoding="utf-8", newline="") as cf:
            writer = csv.DictWriter(cf, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(rows)


def main() -> None:
    """CLI entry point for reproducible motor_fd experiments."""
    parser = argparse.ArgumentParser(
        description="Run reproducible CWRU / PMSM fault diagnosis benchmarks."
    )
    parser.add_argument(
        "--mode",
        choices=["cwru", "ablation", "pmsm"],
        required=True,
        help="Experiment suite to execute.",
    )
    parser.add_argument(
        "--config",
        type=Path,
        required=True,
        help="Path to YAML configuration file.",
    )
    parser.add_argument(
        "--backbone",
        choices=["mantisv2", "moment"],
        default=None,
        help="Override foundation model backbone from YAML config.",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("artifacts/results"),
        help="Output path stem (writes .json and .csv).",
    )
    args = parser.parse_args()

    with args.config.open("r", encoding="utf-8") as f:
        cfg = yaml.safe_load(f)

    if args.mode == "cwru":
        backbone = args.backbone or cfg["model"]["backbone"]
        results = run_cwru_benchmark(
            backbone=backbone,
            tasks=[tuple(t) for t in cfg["experiment"]["tasks"]],
            fraction=float(cfg["experiment"]["label_fraction"]),
            seeds=cfg["experiment"]["seeds"],
            coral_reg=float(cfg["alignment"]["reg"]),
            include_cnn_baseline=bool(cfg["experiment"].get("include_cnn_baseline", True)),
        )
    elif args.mode == "ablation":
        results = run_cwru_ablation(
            source_load=cfg["ablation"]["source_load"],
            target_load=cfg["ablation"]["target_load"],
            fraction=float(cfg["experiment"]["label_fraction"]),
            seeds=cfg["experiment"]["seeds"],
            coral_reg=float(cfg["alignment"]["reg"]),
        )
    else:
        results = run_pmsm_benchmark(
            motor_1kw_dir=cfg["data"]["motor_1kw_dir"],
            motor_15kw_dir=cfg["data"]["motor_15kw_dir"],
            fractions=cfg["experiment"]["fractions"],
            seeds=cfg["experiment"]["seeds"],
            coral_reg=float(cfg["alignment"]["reg"]),
        )

    save_results(results, args.output)
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
`,
  },
  {
    path: 'tests/test_preprocessing_and_coral.py',
    folder: 'tests',
    name: 'test_preprocessing_and_coral.py',
    language: 'python',
    summary: 'Unit tests verifying window shapes, rFFT interpolation determinism, and CORAL covariance convergence',
    content: `"""Unit tests for windowing, dual-domain FFT preprocessing, and CORAL alignment."""

from __future__ import annotations

import numpy as np
import pytest

from motor_fd.alignment import coral_align, fit_transform_coral_pair
from motor_fd.preprocessing import (
    DualDomainScalerFusion,
    compute_rfft_interpolated,
    segment_windows,
)


def test_segment_windows_shapes_and_bounds() -> None:
    sig_1d = np.arange(1200, dtype=np.float32)
    wins_1d = segment_windows(sig_1d, window_length=512)
    assert wins_1d.shape == (2, 1, 512)
    assert np.allclose(wins_1d[0, 0], np.arange(512, dtype=np.float32))

    sig_3ch = np.random.default_rng(42).standard_normal((3, 2048)).astype(np.float32)
    wins_3ch = segment_windows(sig_3ch, window_length=512, max_windows=3)
    assert wins_3ch.shape == (3, 3, 512)


def test_rfft_interpolated_shape_nonnegative_and_deterministic() -> None:
    rng = np.random.default_rng(7)
    x_2d = rng.standard_normal((16, 512)).astype(np.float32)
    f1 = compute_rfft_interpolated(x_2d, target_length=512)
    f2 = compute_rfft_interpolated(x_2d, target_length=512)

    assert f1.shape == (16, 512)
    assert f1.dtype == np.float32
    assert np.all(f1 >= 0.0)
    assert np.array_equal(f1, f2)

    x_3d = rng.standard_normal((8, 3, 512)).astype(np.float32)
    f3 = compute_rfft_interpolated(x_3d, target_length=512)
    assert f3.shape == (8, 3, 512)
    assert np.all(f3 >= 0.0)


def test_dual_domain_scaler_fusion_independent_normalization() -> None:
    rng = np.random.default_rng(0)
    z_st = rng.normal(loc=5.0, scale=2.0, size=(40, 16))
    z_sf = rng.normal(loc=-3.0, scale=4.0, size=(40, 16))
    z_tt = rng.normal(loc=25.0, scale=10.0, size=(50, 16))
    z_tf = rng.normal(loc=-12.0, scale=0.5, size=(50, 16))

    fusion = DualDomainScalerFusion(independent_target_scaling=True)
    xs, xt = fusion.transform_pair(z_st, z_tt, z_sf, z_tf)

    assert xs.shape == (40, 32)
    assert xt.shape == (50, 32)
    assert np.allclose(xs.mean(axis=0), 0.0, atol=1e-6)
    assert np.allclose(xt.mean(axis=0), 0.0, atol=1e-6)


def test_coral_reduces_frobenius_covariance_distance() -> None:
    rng = np.random.default_rng(42)
    d = 12

    # Construct distinct anisotropic source and target covariance structures
    a_src = rng.standard_normal((d, d))
    a_tgt = rng.standard_normal((d, d)) * 2.5

    xs_raw = rng.standard_normal((300, d)) @ a_src
    xt_raw = rng.standard_normal((300, d)) @ a_tgt

    xs_centered = xs_raw - xs_raw.mean(axis=0)
    xt_centered = xt_raw - xt_raw.mean(axis=0)

    dist_before = np.linalg.norm(
        np.cov(xs_centered, rowvar=False) - np.cov(xt_centered, rowvar=False),
        ord="fro",
    )
    xs_aligned = coral_align(xs_centered, xt_centered, reg=1e-3)
    dist_after = np.linalg.norm(
        np.cov(xs_aligned, rowvar=False) - np.cov(xt_centered, rowvar=False),
        ord="fro",
    )

    assert xs_aligned.shape == xs_centered.shape
    assert np.isfinite(xs_aligned).all()
    assert dist_after < dist_before * 0.1


def test_coral_validation_errors() -> None:
    xs = np.ones((10, 8))
    xt = np.ones((10, 6))
    with pytest.raises(ValueError, match="Feature dimension mismatch"):
        coral_align(xs, xt, reg=1.0)

    with pytest.raises(ValueError, match="reg must be >= 0"):
        coral_align(xs, np.ones((10, 8)), reg=-0.5)

    xs_a, xt_s = fit_transform_coral_pair(
        np.random.default_rng(1).standard_normal((20, 6)),
        np.random.default_rng(2).standard_normal((25, 6)),
        reg=1.0,
    )
    assert xs_a.shape == (20, 6)
    assert xt_s.shape == (25, 6)
`,
  },
  {
    path: 'notebooks/reproduce_experiments.ipynb',
    folder: 'notebooks',
    name: 'reproduce_experiments.ipynb',
    language: 'ipynb',
    summary: 'Clean, modular Jupyter notebook calling src/motor_fd to reproduce CWRU, Ablation, and PMSM results',
    content: REPRODUCE_NOTEBOOK_JSON,
  },
];
