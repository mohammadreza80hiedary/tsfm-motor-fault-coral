# Data-Efficient and Load-Invariant Motor Fault Diagnosis via Frozen Time-Series Foundation Models, Time-Frequency Fusion, and CORAL Alignment

[![Zenodo DOI](https://img.shields.io/badge/Zenodo%20DOI-10.5281%2Fzenodo.25446203-2563EB.svg)](https://doi.org/10.5281/zenodo.25446203)
[![License: MIT / CC-BY-4.0](https://img.shields.io/badge/License-MIT%20(Code)%20%7C%20CC--BY--4.0%20(Paper)-059669.svg)](LICENSE)
[![Python 3.10+](https://img.shields.io/badge/Python-3.10%2B-0F172A.svg)](requirements.txt)

**Authors:**
- **Mohammadreza Hiedary** *(First Author)* — Shahid Chamran University of Ahvaz
- **Hossein Harizavian** *(Second Author)* — Alumni, Shahid Chamran University of Ahvaz, Iran

---

## Abstract

Industrial rotating machinery operates across continuously varying load regimes while labeled fault records remain costly to collect. Deep neural networks trained from scratch degrade substantially under cross-load covariate shifts, and full fine-tuning of pretrained foundation models overfits source load conditions while incurring heavy GPU overhead.

This companion repository implements a training-free, data-efficient motor fault diagnosis pipeline combining:
1. **Frozen Time-Series Foundation Models (TSFMs):** `paris-noah/MantisV2` (`combined` token output from transformer layer 2) and `AutonLab/MOMENT-1-small` (`embedding` mode) to verify backbone-agnostic transferability.
2. **Dual Time-Frequency Representation:** Raw time-domain windows (`L = 512`) concatenated with linearly interpolated single-sided FFT magnitude spectra (`|rFFT(X)|`, resized from 257 to 512 bins).
3. **Per-Domain Standardization & Unsupervised CORAL Alignment:** Independent `StandardScaler` normalization per domain followed by regularized second-order covariance alignment (`reg = 1.0`).
4. **Lightweight Linear Classifier:** `LogisticRegression(max_iter=1000)` trained on as little as 5% labeled source data.

Across all six Case Western Reserve University (CWRU) cross-load bearing transfer scenarios (14 classes, 5% labeled source data, 3 seeds `[42, 0, 1]`), **MantisV2 + Time + FFT + CORAL** achieves **90.65%–98.69%** accuracy (mean **95.20%**) compared to **50.05%–74.66%** (mean **65.43%**) for a 1D-CNN trained from scratch. On 3-phase Permanent Magnet Synchronous Motor (PMSM) stator current recordings (`100 kHz -> 10 kHz`, 3 classes), the approach reaches **92.92%** in-domain accuracy on the 1.0 kW motor (80% split) while highlighting the physical cross-machine domain gap between distinct 1.0 kW and 1.5 kW motors.

---

## Repository Map

```text
.
├── README.md                              # Project overview, results, execution order, citation
├── REPRODUCIBILITY.md                     # Seeds, determinism, runtime, T4 GPU & troubleshooting
├── CITATION.cff                           # Machine-readable citation metadata
├── LICENSE                                # MIT (code) + CC-BY-4.0 (paper/figures/Zenodo)
├── requirements.txt                       # Pip dependencies
├── environment.yml                        # Conda environment specification
├── .gitignore                             # Ignore rules for caches, raw data, checkpoints
├── configs/
│   ├── cwru.yaml                          # CWRU 6-task cross-load & ablation hyperparameters
│   └── pmsm.yaml                          # 3-phase PMSM few-shot & cross-machine config
├── notebooks/
│   ├── 01_cwru_cross_load_coral.ipynb     # CWRU 6-task benchmark (MantisV2, MOMENT, 1D-CNN)
│   ├── 02_pmsm_fewshot_and_transfer.ipynb # PMSM 1.0 kW / 1.5 kW in-domain & cross-machine
│   └── 03_ablation_and_tsne.ipynb         # 0HP->3HP ablation study & t-SNE manifold plots
├── scripts/
│   ├── run_cwru.py                        # CLI script for CWRU cross-load & ablation runs
│   ├── run_pmsm.py                        # CLI script for PMSM in-domain & cross-machine runs
│   └── make_figures.py                    # Generates 300-DPI PNG/PDF figures from CSV tables
├── results/
│   ├── tables/
│   │   ├── cwru_cross_load.csv            # Verified 6-task CWRU benchmark CSV
│   │   ├── cwru_ablation_0hp_3hp.csv      # Verified 0HP->3HP ablation CSV
│   │   ├── pmsm_benchmarks.csv            # Verified PMSM 1.0 kW / 1.5 kW CSV
│   │   └── summary.md                     # Formatted Markdown summary tables
│   └── figures/
│       └── .gitkeep                       # Target directory for generated journal figures
└── paper/
    └── CAMERA_READY_CHECKLIST.md          # Submission & supplementary materials checklist
```

---

## Hardware & Google Colab T4 Notes

- **Tested Reference Environment:** Single NVIDIA Tesla T4 GPU (16 GB VRAM, Google Colab / Linux CUDA 12.x), Python 3.10.
- **Extraction Speed:** Dual-domain (Time + FFT) frozen `MantisV2` embedding extraction across `0HP` training (2,845 windows) and `3HP` test (814 windows) completes in **1.17 s** on GPU (vs 20 min 55 s for 500-epoch `Mantis-8M` fine-tuning).
- **VRAM Usage:** Peak GPU memory remains below 2.5 GB for both `paris-noah/MantisV2` and `AutonLab/MOMENT-1-small`.

---

## Quickstart & Exact Execution Order

### 1. Environment Setup

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Or using Conda:

```bash
conda env create -f environment.yml
conda activate motor-fd
```

### 2. Script Execution Order

```bash
# Step 1: CWRU 6-task cross-load transfer + 0HP->3HP ablation (MantisV2 + 1D-CNN)
python scripts/run_cwru.py --config configs/cwru.yaml --backbone mantisv2 --run-ablation

# Step 2: CWRU backbone-agnostic verification (MOMENT-1-small)
python scripts/run_cwru.py --config configs/cwru.yaml --backbone moment --skip-cnn

# Step 3: Download PMSM dataset (if not cached locally) and run 3-phase PMSM benchmarks
python -c "from huggingface_hub import snapshot_download; snapshot_download(repo_id='dydyd/current_vibration', repo_type='dataset', local_dir='data/pmsm')"
python scripts/run_pmsm.py --config configs/pmsm.yaml

# Step 4: Generate 300-DPI PNG and PDF figures into results/figures/
python scripts/make_figures.py --tables-dir results/tables --figures-dir results/figures
```

### 3. Notebook Execution Order

1. `notebooks/01_cwru_cross_load_coral.ipynb`
2. `notebooks/02_pmsm_fewshot_and_transfer.ipynb`
3. `notebooks/03_ablation_and_tsne.ipynb`

---

## Summary Results

### Table 1 — CWRU Cross-Load Bearing Transfer (14 Classes, 5% Labeled Source Data, Mean ± Std over Seeds `[42, 0, 1]`)

| Transfer Task | 1D-CNN (Scratch) | MOMENT Raw | MantisV2 Raw | MOMENT + Time+FFT+CORAL | **MantisV2 + Time+FFT+CORAL** |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `0HP -> 1HP` (1797→1772 RPM) | 72.53 ± 2.73% | 77.78 ± 3.29% | 86.51 ± 1.71% | 88.77 ± 3.73% | **97.87 ± 0.65%** |
| `0HP -> 2HP` (1797→1750 RPM) | 74.66 ± 2.45% | 80.20 ± 3.06% | 86.02 ± 3.01% | 87.33 ± 1.59% | **95.53 ± 0.71%** |
| `0HP -> 3HP` (1797→1730 RPM) | 71.66 ± 2.87% | 45.74 ± 1.84% | 80.67 ± 3.55% | 81.33 ± 0.92% | **94.35 ± 0.66%** |
| `3HP -> 0HP` (1730→1797 RPM) | 50.05 ± 1.65% | 67.73 ± 1.78% | 78.29 ± 2.06% | 79.72 ± 2.53% | **90.65 ± 0.92%** |
| `3HP -> 1HP` (1730→1772 RPM) | 60.43 ± 2.93% | 72.82 ± 0.82% | 85.20 ± 0.81% | 83.56 ± 1.44% | **94.10 ± 1.06%** |
| `3HP -> 2HP` (1730→1750 RPM) | 63.26 ± 3.16% | 77.98 ± 0.30% | 86.80 ± 0.76% | 87.95 ± 1.36% | **98.69 ± 0.77%** |
| **6-Task Mean** | **65.43%** | **70.38%** | **83.92%** | **84.78%** | **95.20%** |

### Table 2 — Component Ablation Study (`0HP -> 3HP`, 5% Labeled Source Data, 3 Seeds)

| Configuration | Accuracy (Mean ± Std) | Gain vs Time Only |
| :--- | :---: | :---: |
| Time Only (Frozen MantisV2) | 80.67 ± 3.55% | — |
| FFT Only (Frozen MantisV2) | 83.95 ± 0.47% | +3.28% |
| Time + FFT (No CORAL) | 83.95 ± 1.82% | +3.28% |
| Time + CORAL (`reg=1.0`) | 88.53 ± 0.88% | +7.86% |
| **Time + FFT + CORAL (Full)** | **94.35 ± 0.66%** | **+13.68%** |

### Table 3 — 3-Phase PMSM Stator Current (`dydyd/current_vibration`, `100 kHz -> 10 kHz`, 3 Classes)

| Evaluation Setting | 1D-CNN (Scratch) | MantisV2 Raw | **MantisV2 + Time+FFT (+ CORAL)** |
| :--- | :---: | :---: | :---: |
| In-Domain `1.0 kW` (80% split, balanced LR) | — | — | **92.92%** |
| In-Domain `1.0 kW` (5% / 50% labels, 3 seeds) | 66.32% / 81.46% | — | **72.29% / 88.47%** |
| In-Domain `1.5 kW` (5% / 50% labels, 3 seeds) | 88.54% / 96.32% | — | **91.46% / 97.78%** |
| Cross-Machine `1.0 kW -> 1.5 kW` (5% labels) | 43.75 ± 0.00% | 40.04 ± 4.04% | **50.72 ± 6.37%** |
| Cross-Machine `1.5 kW -> 1.0 kW` (5% labels) | 43.75 ± 0.00% | 43.75 ± 0.00% | **45.29 ± 1.57%** |

---

## Dataset & Pretrained Model Access

- **CWRU Bearing Vibration:** Automatically downloaded via the `multivariate-cwru` Python package (`12DriveEndFault`, `L = 512`, `train_split = 0.8`, `seed = 42`, `normal_condition = True`).
- **3-Phase PMSM Stator Current:** Hosted on Hugging Face at [`dydyd/current_vibration`](https://huggingface.co/datasets/dydyd/current_vibration). TDMS files are downsampled by 10x (`100 kHz -> 10 kHz`) into `(N, 3, 512)` windows across 3 classes (`Healthy`, `ITSC`, `Inter-coil`).
- **Frozen Foundation Models:**
  - [`paris-noah/MantisV2`](https://huggingface.co/paris-noah/MantisV2) (`return_transf_layer=2`, `output_token="combined"`)
  - [`AutonLab/MOMENT-1-small`](https://huggingface.co/AutonLab/MOMENT-1-small) (`task_name="embedding"`)

---

## Limitations & Domain-Shift Discussion

1. **Cross-Load Vibration vs. Cross-Machine Electrical Current:** Unsupervised second-order CORAL alignment closes covariate shifts across mechanical loads on the same bearing rig (`90.65%–98.69%` on CWRU). However, transferring across physically distinct 1.0 kW and 1.5 kW PMSM stator windings introduces structural impedance, current amplitude, and slot-harmonic shifts that second-order covariance alignment alone only partially bridges (`50.72%` on `1.0 kW -> 1.5 kW` at 5% labels; `53.79%` at 100% balanced + CORAL).
2. **Unlabeled Target Batch Assumption:** CORAL estimates target covariance $\Sigma_t$ from a batch of unlabeled target windows; single-sample online inference without a calibration buffer requires accumulating an initial target batch.
3. **Label Space Consistency:** Cross-domain transfer assumes a shared fault taxonomy between source and target operating regimes.

---

## Citation & Zenodo Archive

Machine-readable citation metadata is provided in [`CITATION.cff`](CITATION.cff). Planned Zenodo archive DOI: **`10.5281/zenodo.25446203`** (licensed under **CC-BY-4.0** for manuscript/figures; **MIT** for code).

```bibtex
@misc{hiedary2026motorfd,
  title        = {Data-Efficient and Load-Invariant Motor Fault Diagnosis via Frozen Time-Series Foundation Models, Time-Frequency Fusion, and CORAL Alignment},
  author       = {Hiedary, Mohammadreza and Harizavian, Hossein},
  institution  = {Shahid Chamran University of Ahvaz},
  year         = {2026},
  doi          = {10.5281/zenodo.25446203},
  url          = {https://doi.org/10.5281/zenodo.25446203},
  note         = {Planned Zenodo DOI placeholder (CC-BY-4.0)}
}
```
