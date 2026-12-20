import { REFERENCE_NOTEBOOK_REPO_PATH } from './benchmarks';
import { REPO_CODE_FILES, RepoFileSpec } from './repoCodeFiles';

export type RepoFile = RepoFileSpec;

export const REPO_NAME = 'motor-fd-tsfm-coral';

const DOC_AND_CONFIG_FILES: RepoFile[] = [
  {
    path: 'README.md',
    folder: '',
    name: 'README.md',
    language: 'markdown',
    summary: 'Publication-grade repository README with badges, Mermaid diagram, CLI usage, verified benchmark tables, and BibTeX',
    content: `# Data-Efficient and Load-Invariant Motor Fault Diagnosis via Frozen Time-Series Foundation Models, Time-Frequency Fusion, and CORAL Alignment

[![DOI](https://img.shields.io/badge/Zenodo%20DOI-10.5281%2Fzenodo.25446203-2563EB.svg)](https://doi.org/10.5281/zenodo.25446203)
[![License: MIT / CC-BY-4.0](https://img.shields.io/badge/License-MIT%20(Code)%20%7C%20CC--BY--4.0%20(Paper)-059669.svg)](LICENSE)
[![Python 3.10+](https://img.shields.io/badge/Python-3.10%2B-0F172A.svg)](pyproject.toml)
[![CI](https://img.shields.io/badge/CI-Ruff%20%2B%20Pytest-1D4ED8.svg)](.github/workflows/ci.yml)

**Authors:** **Mohammadreza Hiedary** (First Author), **Hossein Harizavian** (Second Author)  
**Affiliation:** Shahid Chamran University of Ahvaz

---

## Overview

Industrial rotating machinery operates under continuously varying mechanical loads while labeled fault records remain scarce. End-to-end deep neural networks trained from scratch degrade sharply under cross-load shifts, and full fine-tuning of time-series foundation models (TSFMs) overfits source operating regimes while requiring tens of minutes per run.

We present **\`motor_fd\`**, a training-free feature-adaptation framework that pairs **frozen TSFMs** (\`paris-noah/MantisV2\` layer-2 \`combined\` output; verified backbone-agnostically with \`AutonLab/MOMENT-1-small\`), **dual time-frequency representations** (raw $L=512$ window + linearly interpolated $|\\mathrm{rFFT}(X)|$ resized to 512), **independent domain-wise standardization**, **unsupervised regularized CORAL alignment** ($\\lambda = 1.0$), and a lightweight **Logistic Regression** head (\`max_iter=1000\`).

- **90.65%–98.69%** cross-load accuracy across all 6 CWRU bearing transfer tasks using only **5% labeled source data** (~142 samples), vs **50.05%–74.66%** for a 1D-CNN trained from scratch.
- **1.17 s** dual-domain feature extraction on a single GPU (vs 20 min 55 s for 500-epoch Mantis-8M fine-tuning).
- Validated on **3-phase PMSM stator current** (1.0 kW and 1.5 kW motors, resampled 100 kHz → 10 kHz), reaching **92.92%** in-domain accuracy on 1.0 kW (80% split) while transparently documenting the physical cross-machine domain gap.

---

## Method Architecture

\`\`\`mermaid
flowchart LR
    X["Raw Window X<br/>(L = 512)"] --> T["Time Branch<br/>Identity (512)"]
    X --> F["Frequency Branch<br/>|rFFT(X)| -> Interp(512)"]
    T --> FM["Frozen TSFM Backbone<br/>MantisV2 (layer 2, combined)<br/>or MOMENT-1-small (embedding)"]
    F --> FM
    FM --> CAT["Dual-Domain Concat<br/>[Z_time || Z_fft]"]
    CAT --> SC["Independent StandardScaler<br/>(Source & Unlabeled Target)"]
    SC --> CORAL["Unsupervised CORAL<br/>C_s^(-1/2) · C_t^(1/2), reg=1.0"]
    CORAL --> LR["Logistic Regression<br/>max_iter=1000 (5% Labels)"]
    LR --> Y["Fault Diagnosis Prediction"]
\`\`\`

---

## Installation

\`\`\`bash
git clone https://github.com/<your-org>/motor-fd-tsfm-coral.git
cd motor-fd-tsfm-coral

python -m venv .venv
source .venv/bin/activate

# Install core package + foundation model dependencies
pip install -e ".[backbones,dev]"
\`\`\`

See [\`docs/REPRODUCIBILITY.md\`](docs/REPRODUCIBILITY.md) for Google Colab T4 GPU notes, Hugging Face model caching, and PMSM TDMS dataset preparation.

---

## CLI Usage & Reproduction Commands

\`\`\`bash
# 1. Run unit tests (windowing, |rFFT| interpolation, CORAL covariance alignment)
pytest -q

# 2. Reproduce CWRU 6-task cross-load benchmark with MantisV2 + 1D-CNN (5% labels, seeds 42, 0, 1)
motor-fd --mode cwru --config configs/cwru_coral.yaml --backbone mantisv2 --output artifacts/cwru_mantisv2

# 3. Verify backbone-agnostic transferability with MOMENT-1-small
motor-fd --mode cwru --config configs/cwru_coral.yaml --backbone moment --output artifacts/cwru_moment

# 4. Reproduce 0HP -> 3HP component ablation & GPU extraction timing
motor-fd --mode ablation --config configs/cwru_coral.yaml --output artifacts/cwru_ablation

# 5. Reproduce 3-phase PMSM few-shot in-domain & cross-machine benchmarks
motor-fd --mode pmsm --config configs/pmsm_fewshot.yaml --output artifacts/pmsm_fewshot
\`\`\`

You can also execute the clean modular notebook [\`notebooks/reproduce_experiments.ipynb\`](notebooks/reproduce_experiments.ipynb) directly.

---

## Verified Benchmark Results

### 1. CWRU Bearing Vibration — 6 Cross-Load Transfer Tasks (14 Classes, 5% Labeled Source Data, Mean ± Std over Seeds \`[42, 0, 1]\`)

| Transfer Task | 1D-CNN (Scratch) | MOMENT Raw | MantisV2 Raw | MOMENT + Time+FFT+CORAL | **MantisV2 + Time+FFT+CORAL** |
| :--- | :---: | :---: | :---: | :---: | :---: |
| \`0HP -> 1HP\` (1797→1772 RPM) | 72.53 ± 2.73% | 77.78 ± 3.29% | 86.51 ± 1.71% | 88.77 ± 3.73% | **97.87 ± 0.65%** |
| \`0HP -> 2HP\` (1797→1750 RPM) | 74.66 ± 2.45% | 80.20 ± 3.06% | 86.02 ± 3.01% | 87.33 ± 1.59% | **95.53 ± 0.71%** |
| \`0HP -> 3HP\` (1797→1730 RPM) | 71.66 ± 2.87% | 45.74 ± 1.84% | 80.67 ± 3.55% | 81.33 ± 0.92% | **94.35 ± 0.66%** |
| \`3HP -> 0HP\` (1730→1797 RPM) | 50.05 ± 1.65% | 67.73 ± 1.78% | 78.29 ± 2.06% | 79.72 ± 2.53% | **90.65 ± 0.92%** |
| \`3HP -> 1HP\` (1730→1772 RPM) | 60.43 ± 2.93% | 72.82 ± 0.82% | 85.20 ± 0.81% | 83.56 ± 1.44% | **94.10 ± 1.06%** |
| \`3HP -> 2HP\` (1730→1750 RPM) | 63.26 ± 3.16% | 77.98 ± 0.30% | 86.80 ± 0.76% | 87.95 ± 1.36% | **98.69 ± 0.77%** |
| **6-Task Mean** | **65.43%** | **70.38%** | **83.92%** | **84.78%** | **95.20%** |

### 2. Component Ablation Study (\`0HP -> 3HP\`, 5% Labeled Data, 3 Seeds)

| Configuration | Accuracy (Mean ± Std) | Delta vs Time Only |
| :--- | :---: | :---: |
| Time Only (Frozen MantisV2) | 80.67 ± 3.55% | — |
| FFT Only (Frozen MantisV2) | 83.95 ± 0.47% | +3.28% |
| Time + FFT (No CORAL) | 83.95 ± 1.82% | +3.28% |
| Time + CORAL (\`reg=1.0\`) | 88.53 ± 0.88% | +7.86% |
| **Time + FFT + CORAL (Full)** | **94.35 ± 0.66%** | **+13.68%** |

### 3. 3-Phase PMSM Stator Current (\`dydyd/current_vibration\`, 100 kHz → 10 kHz, 3 Classes: Healthy, ITSC, Inter-coil)

- **In-Domain 1.0 kW (80/20 split, balanced Logistic Regression, Time+FFT):** **92.92%** (Healthy F1 \`0.91\`, ITSC F1 \`0.94\`, Inter-coil F1 \`0.92\`).
- **Few-Shot In-Domain (Mean ± Std, 3 Seeds):**
  - \`1.0 kW\`: 2% (\`60.42 ± 3.41%\` vs CNN \`48.96 ± 4.09%\`), 5% (\`72.29 ± 1.79%\` vs \`66.32 ± 1.54%\`), 10% (\`75.83 ± 1.79%\` vs \`72.92 ± 2.45%\`), 50% (\`88.47 ± 0.64%\` vs \`81.46 ± 1.39%\`).
  - \`1.5 kW\`: 2% (\`85.35 ± 1.97%\` vs CNN \`86.67 ± 0.90%\`), 5% (\`91.46 ± 0.45%\` vs \`88.54 ± 0.90%\`), 10% (\`94.51 ± 0.26%\` vs \`94.17 ± 0.29%\`), 50% (\`97.78 ± 0.10%\` vs \`96.32 ± 1.39%\`).
- **Cross-Machine Domain Gap (5% Labeled, 3 Seeds):**
  - \`1.0 kW -> 1.5 kW\`: Ours **50.72 ± 6.37%** (100% balanced + CORAL: \`53.79%\`) vs MantisV2 Raw \`40.04 ± 4.04%\` and 1D-CNN \`43.75 ± 0.00%\`.
  - \`1.5 kW -> 1.0 kW\`: Ours **45.29 ± 1.57%** vs MantisV2 Raw \`43.75 ± 0.00%\` and 1D-CNN \`43.75 ± 0.00%\`.
  - *Physical Domain-Gap Note:* Transfer across physically distinct stator windings introduces severe impedance and harmonic mismatches compared to cross-load mechanical vibration on a single test rig.

---

## Repository Layout

\`\`\`text
motor-fd-tsfm-coral/
├── .github/workflows/ci.yml
├── configs/
│   ├── cwru_coral.yaml
│   └── pmsm_fewshot.yaml
├── docs/
│   └── REPRODUCIBILITY.md
├── notebooks/
│   ├── reproduce_experiments.ipynb
│   └── Data_Efficient_Motor_Fault.ipynb
├── src/motor_fd/
│   ├── __init__.py
│   ├── preprocessing.py
│   ├── alignment.py
│   ├── models.py
│   └── train_eval.py
├── tests/
│   └── test_preprocessing_and_coral.py
├── CITATION.cff
├── LICENSE
├── pyproject.toml
├── .gitignore
└── README.md
\`\`\`

---

## Citation

If you use this codebase or methodology in your research, please cite:

\`\`\`bibtex
@misc{hiedary2026motorfd,
  title        = {Data-Efficient and Load-Invariant Motor Fault Diagnosis via Frozen Time-Series Foundation Models, Time-Frequency Fusion, and CORAL Alignment},
  author       = {Hiedary, Mohammadreza and Harizavian, Hossein},
  institution  = {Shahid Chamran University of Ahvaz},
  year         = {2026},
  doi          = {10.5281/zenodo.25446203},
  url          = {https://doi.org/10.5281/zenodo.25446203},
  note         = {Planned Zenodo archive (CC-BY-4.0)}
}
\`\`\`

## License

- **Source Code:** MIT License (see [\`LICENSE\`](LICENSE)).
- **Paper, Figures & Zenodo Research Artifacts:** Creative Commons Attribution 4.0 International (\`CC-BY-4.0\`, planned DOI: \`10.5281/zenodo.25446203\`).
`,
  },
  {
    path: 'pyproject.toml',
    folder: '',
    name: 'pyproject.toml',
    language: 'toml',
    summary: 'PEP 621 package metadata, dependencies, CLI entry point, and ruff/black/pytest tooling configuration',
    content: `[build-system]
requires = ["setuptools>=68.0", "wheel"]
build-backend = "setuptools.build_meta"

[project]
name = "motor-fd"
version = "1.0.0"
description = "Data-Efficient and Load-Invariant Motor Fault Diagnosis via Frozen Time-Series Foundation Models, Time-Frequency Fusion, and CORAL Alignment"
readme = "README.md"
requires-python = ">=3.10"
license = { text = "MIT" }
authors = [
  { name = "Mohammadreza Hiedary" },
  { name = "Hossein Harizavian" },
]
keywords = [
  "motor fault diagnosis",
  "time-series foundation models",
  "CORAL domain adaptation",
  "CWRU",
  "PMSM",
  "MantisV2",
  "MOMENT",
]
classifiers = [
  "Development Status :: 4 - Beta",
  "Intended Audience :: Science/Research",
  "License :: OSI Approved :: MIT License",
  "Programming Language :: Python :: 3",
  "Programming Language :: Python :: 3.10",
  "Programming Language :: Python :: 3.11",
  "Topic :: Scientific/Engineering :: Artificial Intelligence",
]
dependencies = [
  "numpy>=1.24.0",
  "scikit-learn>=1.3.0",
  "torch>=2.1.0",
  "pyyaml>=6.0",
]

[project.optional-dependencies]
backbones = [
  "einops>=0.7.0",
  "huggingface-hub>=0.23.0",
  "mantis-tsfm @ git+https://github.com/vfeofanov/mantis.git",
  "momentfm>=0.1.3",
  "multivariate-cwru",
  "nptdms>=1.9.0",
  "matplotlib>=3.8.0",
]
dev = [
  "black>=24.4.0",
  "pytest>=8.0.0",
  "ruff>=0.5.0",
]

[project.scripts]
motor-fd = "motor_fd.train_eval:main"

[tool.setuptools.packages.find]
where = ["src"]

[tool.ruff]
line-length = 100
target-version = "py310"

[tool.ruff.lint]
select = ["E", "F", "I", "W", "B", "UP"]
ignore = ["E501"]

[tool.black]
line-length = 100
target-version = ["py310"]

[tool.pytest.ini_options]
pythonpath = ["src"]
testpaths = ["tests"]
addopts = "-ra"
`,
  },
  {
    path: 'LICENSE',
    folder: '',
    name: 'LICENSE',
    language: 'text',
    summary: 'Dual licensing notice: MIT License for source code and CC-BY-4.0 for manuscript and Zenodo artifacts',
    content: `DUAL LICENSING NOTICE
=====================

1. Source Code (MIT License)
----------------------------
Copyright (c) 2026 Mohammadreza Hiedary and Hossein Harizavian
Shahid Chamran University of Ahvaz

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

2. Manuscript, Figures, and Zenodo Archive (CC-BY-4.0)
------------------------------------------------------
The accompanying research paper, figures, benchmark tables, and Zenodo archive
(planned DOI: 10.5281/zenodo.25446203) are licensed under the Creative Commons
Attribution 4.0 International License (CC-BY-4.0):
https://creativecommons.org/licenses/by/4.0/
`,
  },
  {
    path: 'CITATION.cff',
    folder: '',
    name: 'CITATION.cff',
    language: 'yaml',
    summary: 'Machine-readable Citation File Format metadata with authors, affiliation, and Zenodo DOI placeholder',
    content: `cff-version: 1.2.0
message: "If you use this software or research methodology, please cite it using the metadata below."
title: "Data-Efficient and Load-Invariant Motor Fault Diagnosis via Frozen Time-Series Foundation Models, Time-Frequency Fusion, and CORAL Alignment"
version: 1.0.0
date-released: "2026-01-01"
license: MIT
doi: 10.5281/zenodo.25446203
authors:
  - family-names: Hiedary
    given-names: Mohammadreza
    affiliation: "Shahid Chamran University of Ahvaz"
  - family-names: Harizavian
    given-names: Hossein
    affiliation: "Shahid Chamran University of Ahvaz"
keywords:
  - motor fault diagnosis
  - time-series foundation models
  - MantisV2
  - MOMENT-1-small
  - CORAL alignment
  - CWRU bearing dataset
  - PMSM stator current
`,
  },
  {
    path: '.gitignore',
    folder: '',
    name: '.gitignore',
    language: 'gitignore',
    summary: 'Ignore rules for Python bytecode, Jupyter checkpoints, raw datasets, Hugging Face caches, and artifacts',
    content: `# Python bytecode and packaging
__pycache__/
*.py[cod]
*$py.class
*.egg-info/
dist/
build/
.eggs/
.pytest_cache/
.ruff_cache/

# Virtual environments
.venv/
venv/
env/

# Jupyter notebooks
.ipynb_checkpoints/
*/.ipynb_checkpoints/

# Raw motor datasets & binary waveforms
data/
datasets/
*.mat
*.tdms
*.tdms_index
*.h5
*.npz

# Model caches & checkpoints
.cache/
huggingface_cache/
wandb/
*.pt
*.pth
*.ckpt
*.safetensors

# Generated evaluation artifacts & logs
artifacts/
outputs/
*.log
.DS_Store
`,
  },
  {
    path: '.github/workflows/ci.yml',
    folder: '.github/workflows',
    name: 'ci.yml',
    language: 'yaml',
    summary: 'GitHub Actions CI running Ruff lint, Python syntax/import checks, and pytest unit suite',
    content: `name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  lint-and-test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        python-version: ["3.10", "3.11"]

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up Python \${{ matrix.python-version }}
        uses: actions/setup-python@v5
        with:
          python-version: \${{ matrix.python-version }}
          cache: pip

      - name: Install CPU PyTorch and package with dev dependencies
        run: |
          python -m pip install --upgrade pip
          pip install --index-url https://download.pytorch.org/whl/cpu torch
          pip install -e ".[dev]"

      - name: Run Ruff lint checks
        run: ruff check src tests

      - name: Verify Python bytecode compilation and package imports
        run: |
          python -m compileall -q src tests
          python -c "import motor_fd; print(motor_fd.__version__)"

      - name: Run unit test suite
        run: pytest -v
`,
  },
  {
    path: 'configs/cwru_coral.yaml',
    folder: 'configs',
    name: 'cwru_coral.yaml',
    language: 'yaml',
    summary: 'CWRU 6-task cross-load transfer and 0HP->3HP ablation configuration (5% labels, seeds 42/0/1)',
    content: `# CWRU Bearing Vibration Cross-Load Transfer Configuration
data:
  dataset: "12DriveEndFault"
  window_length: 512
  train_split: 0.8
  normal_condition: true
  num_classes: 14
  loads:
    0HP: "1797"
    1HP: "1772"
    2HP: "1750"
    3HP: "1730"

model:
  backbone: "mantisv2"              # Supported: "mantisv2" | "moment"
  mantisv2_id: "paris-noah/MantisV2"
  mantisv2_layer: 2
  mantisv2_output_token: "combined"
  moment_id: "AutonLab/MOMENT-1-small"

features:
  use_time: true
  use_fft: true
  fft_target_length: 512
  independent_target_scaling: true

alignment:
  method: "coral"
  reg: 1.0

classifier:
  type: "logistic_regression"
  max_iter: 1000
  class_weight: null

experiment:
  label_fraction: 0.05
  seeds: [42, 0, 1]
  include_cnn_baseline: true
  tasks:
    - ["0HP", "1HP"]
    - ["0HP", "2HP"]
    - ["0HP", "3HP"]
    - ["3HP", "0HP"]
    - ["3HP", "1HP"]
    - ["3HP", "2HP"]

ablation:
  source_load: "0HP"
  target_load: "3HP"
`,
  },
  {
    path: 'configs/pmsm_fewshot.yaml',
    folder: 'configs',
    name: 'pmsm_fewshot.yaml',
    language: 'yaml',
    summary: '3-Phase PMSM stator current (1.0 kW & 1.5 kW, 100kHz->10kHz) few-shot and cross-machine config',
    content: `# 3-Phase PMSM Stator Current Benchmark Configuration
data:
  hf_dataset_id: "dydyd/current_vibration"
  motor_1kw_dir: "data/pmsm/1.0kW"
  motor_15kw_dir: "data/pmsm/1.5kW"
  original_sampling_hz: 100000
  downsample_factor: 10             # 100 kHz -> 10 kHz
  window_length: 512
  channels: 3                       # 3-phase stator currents (Iu, Iv, Iw)
  max_windows_per_file: 150
  classes:
    0: "Healthy"
    1: "Inter-turn short circuit (ITSC)"
    2: "Inter-coil fault"

model:
  backbone: "mantisv2"
  mantisv2_id: "paris-noah/MantisV2"
  mantisv2_layer: 2
  mantisv2_output_token: "combined"

features:
  use_time: true
  use_fft: true
  fft_target_length: 512
  independent_target_scaling: true

alignment:
  method: "coral"
  reg: 1.0

classifier:
  type: "logistic_regression"
  max_iter: 1000
  class_weight: "balanced"

experiment:
  test_size: 0.2
  fractions: [0.02, 0.05, 0.10, 0.50]
  cross_machine_fraction: 0.05
  seeds: [42, 0, 1]
`,
  },
  {
    path: 'docs/REPRODUCIBILITY.md',
    folder: 'docs',
    name: 'REPRODUCIBILITY.md',
    language: 'markdown',
    summary: 'Hardware/T4 GPU notes, Hugging Face model & PMSM dataset IDs, determinism guide, and troubleshooting',
    content: `# Reproducibility Guide

This document details the exact compute environment, external assets, deterministic seeding protocol, and troubleshooting steps required to reproduce all experiments in:

> **Data-Efficient and Load-Invariant Motor Fault Diagnosis via Frozen Time-Series Foundation Models, Time-Frequency Fusion, and CORAL Alignment**  
> Mohammadreza Hiedary, Hossein Harizavian — Shahid Chamran University of Ahvaz  
> Planned Zenodo DOI: \`10.5281/zenodo.25446203\` (CC-BY-4.0)

---

## 1. Compute Environment & NVIDIA T4 GPU Notes

- **Reference Hardware:** Single NVIDIA T4 GPU (16 GB VRAM, Google Colab / Linux CUDA 12.x), Python 3.10+.
- **Dual-Domain Extraction Runtime:** Frozen \`MantisV2\` extracts both Time and interpolated \`|rFFT|\` embeddings for the full \`0HP\` training set (2,845 windows) and \`3HP\` target test set (814 windows) in **1.17 s** on a T4 GPU.
- **Peak Memory Footprint:** Under 2.5 GB VRAM for both \`paris-noah/MantisV2\` and \`AutonLab/MOMENT-1-small\` (batch size 128).
- **CPU Fallback:** All unit tests and CORAL alignment run cleanly on CPU. Foundation-model inference works on CPU but takes approximately 15–30x longer than T4 GPU.

---

## 2. Pretrained Models & Datasets

| Asset | Identifier / Source | Notes |
| :--- | :--- | :--- |
| Primary TSFM Backbone | \`paris-noah/MantisV2\` | Loaded via \`MantisV2(return_transf_layer=2, output_token="combined")\` |
| Secondary TSFM Backbone | \`AutonLab/MOMENT-1-small\` | Loaded via \`MOMENTPipeline.from_pretrained(..., model_kwargs={"task_name": "embedding"})\` |
| Dataset 1 (Bearing Vibration) | \`multivariate-cwru\` (\`12DriveEndFault\`) | 4 load conditions (\`1797\`, \`1772\`, \`1750\`, \`1730\` RPM), 14 classes, \`L=512\`, \`seed=42\` |
| Dataset 2 (3-Phase PMSM) | \`dydyd/current_vibration\` (Hugging Face) | TDMS files for \`1.0 kW\` & \`1.5 kW\` motors, resampled \`100 kHz -> 10 kHz\` (\`downsample=10\`), 3 classes |

### Downloading the PMSM Dataset

\`\`\`bash
python -c "from huggingface_hub import snapshot_download; snapshot_download(repo_id='dydyd/current_vibration', repo_type='dataset', local_dir='data/pmsm')"
\`\`\`

Organize or point \`configs/pmsm_fewshot.yaml\` (\`motor_1kw_dir\` and \`motor_15kw_dir\`) to the extracted \`1.0kW\` and \`1.5kW\` TDMS directories.

---

## 3. Determinism & Seed Protocol

- All multi-seed benchmarks use \`seeds = [42, 0, 1]\` for stratified source subsampling (\`StratifiedShuffleSplit\`), PyTorch 1D-CNN weight initialization, DataLoader shuffling, and \`LogisticRegression(random_state=seed)\`.
- CWRU train/test splits use \`train_split = 0.8\`, \`seed = 42\`, and \`normal_condition = True\`.
- Metrics are reported strictly as **mean ± standard deviation** across the 3 seeds, serialized simultaneously to \`.json\` and \`.csv\` via \`motor_fd.train_eval.save_results\`.

---

## 4. Troubleshooting

1. **\`ModuleNotFoundError: No module named 'mantis'\` or \`momentfm\`**:
   Install the optional backbone extras: \`pip install -e ".[backbones]"\`.
2. **Hugging Face Rate Limits during Model Download**:
   Export a read-only token via \`export HF_TOKEN=hf_...\` before running \`motor-fd\`.
3. **Numerical Warnings or Singular Covariance in Extreme Few-Shot Regimes**:
   Keep \`alignment.reg = 1.0\` (default). \`motor_fd.alignment.coral_align\` symmetrizes covariance matrices and clamps eigenvalues at \`1e-6\` before computing $C_s^{-1/2}$ and $C_t^{1/2}$.
4. **LogisticRegression Convergence Warning on High-Dimensional Dual-Domain Features**:
   Ensure \`DualDomainScalerFusion\` runs before fitting and keep \`max_iter=1000\`.
5. **PMSM Class Imbalance (\`300\` Healthy vs \`1050\` ITSC / \`1050\` Inter-coil)**:
   Always retain \`class_weight: "balanced"\` in \`configs/pmsm_fewshot.yaml\`.
`,
  },
];

const ARCHIVED_REFERENCE_NOTEBOOK: RepoFile = {
  path: REFERENCE_NOTEBOOK_REPO_PATH,
  folder: 'notebooks',
  name: 'Data_Efficient_Motor_Fault.ipynb',
  language: 'ipynb',
  isReferenceNotebook: true,
  summary: 'Original executed Google Colab reference notebook (19 cells with archived stdout and figures)',
  content: '',
};

export const REPO_FILES: RepoFile[] = [
  ...DOC_AND_CONFIG_FILES,
  ...REPO_CODE_FILES,
  ARCHIVED_REFERENCE_NOTEBOOK,
];
