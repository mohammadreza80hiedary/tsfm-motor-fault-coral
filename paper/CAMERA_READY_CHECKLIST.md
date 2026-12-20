# Camera-Ready & Supplementary Materials Checklist

Use this checklist prior to submitting the manuscript and archiving the companion repository on Zenodo (planned DOI: `10.5281/zenodo.25446203`, CC-BY-4.0).

## 1. Manuscript-to-Repository Consistency
- [ ] Verify paper title matches `README.md` and `CITATION.cff` verbatim:
  *Data-Efficient and Load-Invariant Motor Fault Diagnosis via Frozen Time-Series Foundation Models, Time-Frequency Fusion, and CORAL Alignment*
- [ ] Verify author names and affiliations:
  - Mohammadreza Hiedary (First Author, Shahid Chamran University of Ahvaz)
  - Hossein Harizavian (Second Author, Alumni, Shahid Chamran University of Ahvaz, Iran)
- [ ] Confirm all numbers in Tables 1–3 match `results/tables/cwru_cross_load.csv`, `results/tables/cwru_ablation_0hp_3hp.csv`, and `results/tables/pmsm_benchmarks.csv`.
- [ ] Confirm hyperparameters reported in the text match `configs/cwru.yaml` and `configs/pmsm.yaml` (`L = 512`, `reg = 1.0`, `max_iter = 1000`, `seeds = [42, 0, 1]`, `MantisV2` layer 2 `combined`, `MOMENT-1-small` `embedding`).

## 2. Figures & Vector Quality
- [ ] Regenerate all figures via `python scripts/make_figures.py` and verify 300-DPI PNG and vector PDF outputs in `results/figures/`.
- [ ] Confirm axis labels, units (`%`, `RPM`, `kW`), error bars (`±1 SD`), and legends are legible in grayscale print.
- [ ] Run `notebooks/03_ablation_and_tsne.ipynb` to export `results/figures/fig4_tsne_coral_0hp_3hp.png` for the feature-alignment section.

## 3. Data & Code Availability Statement (Template Text)
> The source code, configuration files, reproduction notebooks, and summary result tables are publicly available in the companion GitHub repository and archived on Zenodo under DOI `10.5281/zenodo.25446203` (MIT license for code; CC-BY-4.0 for manuscript artifacts). The CWRU bearing vibration dataset is publicly accessible via the `multivariate-cwru` package, and the 3-phase PMSM stator current dataset is publicly hosted on Hugging Face (`dydyd/current_vibration`). Pretrained foundation model weights are publicly hosted on Hugging Face (`paris-noah/MantisV2` and `AutonLab/MOMENT-1-small`).

## 4. Archival Release Steps
- [ ] Clean any transient local outputs (`data/`, `.ipynb_checkpoints/`, `__pycache__/`).
- [ ] Create an annotated git tag (e.g., `git tag -a v1.0.0 -m "Journal submission release"`).
- [ ] Link the GitHub repository to Zenodo to mint the permanent DOI and replace the placeholder badge/citation if needed.
- [ ] Do **not** commit copyrighted journal LaTeX templates or publisher-owned PDFs into this repository.
