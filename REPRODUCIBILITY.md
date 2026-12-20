# Reproducibility Guide

This guide documents exact random seeds, determinism settings, expected runtimes, dataset preparation, and troubleshooting steps for reproducing all empirical results in:

> **Data-Efficient and Load-Invariant Motor Fault Diagnosis via Frozen Time-Series Foundation Models, Time-Frequency Fusion, and CORAL Alignment**  
> Mohammadreza Hiedary (First Author, Shahid Chamran University of Ahvaz)  
> Hossein Harizavian (Second Author, Alumni, Shahid Chamran University of Ahvaz, Iran)

---

## 1. Seeds & Determinism

- **Multi-seed Evaluation Protocol:** All cross-load, ablation, few-shot, and cross-machine runs average over three fixed seeds: `seeds = [42, 0, 1]`.
- **Dataset Splits:**
  - CWRU: `12DriveEndFault`, `window_length = 512`, `train_split = 0.8`, `split_seed = 42`, `normal_condition = True`.
  - PMSM: Stratified `80/20` train/test split with `random_state = 42`.
- **Linear Classifier:** `sklearn.linear_model.LogisticRegression(max_iter=1000, random_state=seed)` (with `class_weight="balanced"` for imbalanced PMSM classes).
- **CORAL Alignment:** Deterministic closed-form symmetric eigendecomposition (`np.linalg.eigh`) with isotropic regularization `reg = 1.0` and eigenvalue floor `min_eigval = 1e-6`.
- **1D-CNN Baseline:** Seeds `torch.manual_seed(seed)`, `np.random.seed(seed)`, `torch.cuda.manual_seed_all(seed)`, and a seeded `torch.Generator` for `DataLoader` shuffling. Minor floating-point variance (< 0.2%) may occur across different CUDA / cuDNN driver versions on GPU.

---

## 2. Expected Runtime (NVIDIA Tesla T4, 16 GB VRAM)

| Stage | Approximate Runtime (T4 GPU) | Approximate Runtime (CPU) |
| :--- | :---: | :---: |
| CWRU `0HP` train + `3HP` test dual-domain extraction (`MantisV2`) | **1.17 s** | ~25–35 s |
| CWRU all 4 loads dual-domain extraction (`MantisV2`) | ~3–5 s | ~1.5 min |
| CWRU all 4 loads dual-domain extraction (`MOMENT-1-small`) | ~10–15 s | ~3–5 min |
| CWRU 6-task linear + CORAL evaluation (3 seeds) | ~5–8 s | ~8–12 s |
| CWRU 6-task 1D-CNN scratch baseline (40 epochs × 3 seeds × 6 tasks) | ~25–40 s | ~4–6 min |
| PMSM 1.0 kW + 1.5 kW 3-phase extraction (`MantisV2`) | ~12–18 s | ~4–6 min |
| `scripts/make_figures.py` (300-DPI PNG + PDF) | < 2 s | < 2 s |

---

## 3. Troubleshooting

1. **Hugging Face Model Download Rate Limits:**
   Export an access token before running scripts:
   ```bash
   export HF_TOKEN=hf_your_read_only_token
   ```
2. **Installing `mantis-tsfm` from GitHub:**
   Ensure `git` is installed on the machine. If installing in Google Colab, run:
   ```bash
   pip install git+https://github.com/vfeofanov/mantis.git
   ```
3. **PMSM TDMS Directory Paths:**
   After running `snapshot_download(repo_id="dydyd/current_vibration", ...)`, verify that `configs/pmsm.yaml` points `motor_1kw_dir` and `motor_15kw_dir` to the exact folders containing the `.tdms` files for the 1.0 kW and 1.5 kW motors.
4. **Importing `run_cwru` from `run_pmsm.py`:**
   Run `python scripts/run_pmsm.py` from the repository root directory so `scripts/` is automatically on `sys.path`.
5. **LogisticRegression Convergence Warnings:**
   Always retain per-domain `StandardScaler` normalization before CORAL alignment and keep `max_iter = 1000`.
