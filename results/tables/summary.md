# Verified Benchmark Summary Tables

All multi-seed results report **mean ± standard deviation** over random seeds `[42, 0, 1]`.

## 1. CWRU Bearing Vibration — 6 Cross-Load Scenarios (14 Classes, 5% Labeled Source Data)

| Transfer Task | 1D-CNN (Scratch) | MOMENT Raw | MantisV2 Raw | MOMENT + Time+FFT+CORAL | **MantisV2 + Time+FFT+CORAL** |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `0HP -> 1HP` | 72.53 ± 2.73% | 77.78 ± 3.29% | 86.51 ± 1.71% | 88.77 ± 3.73% | **97.87 ± 0.65%** |
| `0HP -> 2HP` | 74.66 ± 2.45% | 80.20 ± 3.06% | 86.02 ± 3.01% | 87.33 ± 1.59% | **95.53 ± 0.71%** |
| `0HP -> 3HP` | 71.66 ± 2.87% | 45.74 ± 1.84% | 80.67 ± 3.55% | 81.33 ± 0.92% | **94.35 ± 0.66%** |
| `3HP -> 0HP` | 50.05 ± 1.65% | 67.73 ± 1.78% | 78.29 ± 2.06% | 79.72 ± 2.53% | **90.65 ± 0.92%** |
| `3HP -> 1HP` | 60.43 ± 2.93% | 72.82 ± 0.82% | 85.20 ± 0.81% | 83.56 ± 1.44% | **94.10 ± 1.06%** |
| `3HP -> 2HP` | 63.26 ± 3.16% | 77.98 ± 0.30% | 86.80 ± 0.76% | 87.95 ± 1.36% | **98.69 ± 0.77%** |
| **6-Task Mean** | **65.43%** | **70.38%** | **83.92%** | **84.78%** | **95.20%** |

## 2. Ablation Study (`0HP -> 3HP`, 5% Labeled Data)

| Variant | Accuracy (Mean ± Std) | Gain vs Time Only |
| :--- | :---: | :---: |
| Time Only | 80.67 ± 3.55% | — |
| FFT Only | 83.95 ± 0.47% | +3.28% |
| Time + FFT (No CORAL) | 83.95 ± 1.82% | +3.28% |
| Time + CORAL (`reg=1.0`) | 88.53 ± 0.88% | +7.86% |
| **Time + FFT + CORAL (Full)** | **94.35 ± 0.66%** | **+13.68%** |

## 3. 3-Phase PMSM Stator Current (3 Classes, `100 kHz -> 10 kHz`)

- **In-domain 1.0 kW (80% train split, balanced LR, Time+FFT):** `92.92%` (Healthy F1 `0.91`, ITSC F1 `0.94`, Inter-coil F1 `0.92`).
- **Few-shot 1.0 kW (Ours vs 1D-CNN):** 2% `60.42 ± 3.41%` vs `48.96 ± 4.09%`; 5% `72.29 ± 1.79%` vs `66.32 ± 1.54%`; 10% `75.83 ± 1.79%` vs `72.92 ± 2.45%`; 50% `88.47 ± 0.64%` vs `81.46 ± 1.39%`.
- **Few-shot 1.5 kW (Ours vs 1D-CNN):** 2% `85.35 ± 1.97%` vs `86.67 ± 0.90%`; 5% `91.46 ± 0.45%` vs `88.54 ± 0.90%`; 10% `94.51 ± 0.26%` vs `94.17 ± 0.29%`; 50% `97.78 ± 0.10%` vs `96.32 ± 1.39%`.
- **Cross-machine transfer (5% labeled, physical domain gap):** `1.0 kW -> 1.5 kW` `50.72 ± 6.37%` (100% balanced+CORAL: `53.79%`) vs CNN `43.75 ± 0.00%`; `1.5 kW -> 1.0 kW` `45.29 ± 1.57%` vs CNN `43.75 ± 0.00%`.
