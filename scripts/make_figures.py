#!/usr/bin/env python3
"""Generate publication-ready 300-DPI figures from results/tables/*.csv.

Outputs PNG and PDF charts into results/figures/:
  - fig1_cwru_cross_load.png / .pdf
  - fig2_ablation_0hp_3hp.png / .pdf
  - fig3_pmsm_data_efficiency.png / .pdf
"""

from __future__ import annotations

import argparse
import csv
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np


def read_csv_rows(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def plot_cwru_cross_load(tables_dir: Path, fig_dir: Path) -> None:
    rows = read_csv_rows(tables_dir / "cwru_cross_load.csv")
    tasks = [r["task"] for r in rows]
    x = np.arange(len(tasks))
    width = 0.16

    series = [
        ("1D-CNN (Scratch)", "cnn_mean", "cnn_std", "#94A3B8"),
        ("MOMENT Raw", "moment_raw_mean", "moment_raw_std", "#F59E0B"),
        ("MantisV2 Raw", "mantis_raw_mean", "mantis_raw_std", "#60A5FA"),
        ("MOMENT + Ours", "moment_ours_mean", "moment_ours_std", "#D97706"),
        ("MantisV2 + Ours", "mantis_ours_mean", "mantis_ours_std", "#2563EB"),
    ]

    fig, ax = plt.subplots(figsize=(10.5, 4.4))
    for i, (label, m_key, s_key, color) in enumerate(series):
        means = [float(r[m_key]) for r in rows]
        stds = [float(r[s_key]) for r in rows]
        offset = (i - 2) * width
        ax.bar(
            x + offset,
            means,
            width,
            yerr=stds,
            capsize=2.5,
            label=label,
            color=color,
            edgecolor="#0F172A",
            linewidth=0.5,
        )

    ax.set_ylabel("Target Load Accuracy (%)")
    ax.set_title("CWRU 6-Task Cross-Load Bearing Transfer (5% Labeled Source Data, 3 Seeds)")
    ax.set_xticks(x)
    ax.set_xticklabels(tasks)
    ax.set_ylim(38, 104)
    ax.grid(axis="y", linestyle="--", alpha=0.4)
    ax.legend(ncol=5, loc="upper center", bbox_to_anchor=(0.5, -0.14), frameon=False, fontsize=9)
    fig.tight_layout()

    for ext in ("png", "pdf"):
        fig.savefig(fig_dir / f"fig1_cwru_cross_load.{ext}", dpi=300, bbox_inches="tight")
    plt.close(fig)


def plot_ablation(tables_dir: Path, fig_dir: Path) -> None:
    rows = read_csv_rows(tables_dir / "cwru_ablation_0hp_3hp.csv")
    labels = [r["variant"] for r in rows]
    means = [float(r["mean"]) for r in rows]
    stds = [float(r["std"]) for r in rows]
    colors = ["#94A3B8", "#64748B", "#64748B", "#60A5FA", "#2563EB"]

    fig, ax = plt.subplots(figsize=(7.6, 3.8))
    y = np.arange(len(labels))
    bars = ax.barh(y, means, xerr=stds, capsize=3, color=colors, edgecolor="#0F172A", linewidth=0.5)
    ax.set_yticks(y)
    ax.set_yticklabels(labels)
    ax.invert_yaxis()
    ax.set_xlim(70, 100)
    ax.set_xlabel("0HP -> 3HP Target Accuracy (%)")
    ax.set_title("Component Ablation Study (5% Labeled Source Data, Seeds [42, 0, 1])")
    ax.grid(axis="x", linestyle="--", alpha=0.4)

    for bar, m, s in zip(bars, means, stds):
        ax.text(m + s + 0.5, bar.get_y() + bar.get_height() / 2, f"{m:.2f} ± {s:.2f}%", va="center", fontsize=8.5)

    fig.tight_layout()
    for ext in ("png", "pdf"):
        fig.savefig(fig_dir / f"fig2_ablation_0hp_3hp.{ext}", dpi=300, bbox_inches="tight")
    plt.close(fig)


def plot_pmsm_efficiency(tables_dir: Path, fig_dir: Path) -> None:
    rows = read_csv_rows(tables_dir / "pmsm_benchmarks.csv")

    fig, axes = plt.subplots(1, 2, figsize=(10.0, 4.0), sharey=True)
    for ax, motor in zip(axes, ("1.0kW", "1.5kW")):
        sub = [r for r in rows if r["setting"] == f"in_domain_{motor}" and float(r["fraction"]) <= 0.5]
        fracs = [float(r["fraction"]) * 100 for r in sub]
        cnn_m = [float(r["cnn_mean"]) for r in sub]
        cnn_s = [float(r["cnn_std"]) for r in sub]
        ours_m = [float(r["ours_mean"]) for r in sub]
        ours_s = [float(r["ours_std"]) for r in sub]

        ax.errorbar(fracs, ours_m, yerr=ours_s, marker="o", color="#2563EB", linewidth=2, capsize=3, label="MantisV2 Time+FFT")
        ax.errorbar(fracs, cnn_m, yerr=cnn_s, marker="s", linestyle="--", color="#64748B", linewidth=1.6, capsize=3, label="1D-CNN Scratch")
        ax.set_xscale("log")
        ax.set_xticks(fracs)
        ax.set_xticklabels([f"{int(f)}%" for f in fracs])
        ax.set_xlabel("Labeled Training Fraction")
        ax.set_title(f"PMSM {motor} Motor (3-Phase Current)")
        ax.grid(True, linestyle="--", alpha=0.4)
        ax.legend(frameon=False, loc="lower right")

    axes[0].set_ylabel("In-Domain Test Accuracy (%)")
    axes[0].set_ylim(42, 102)
    fig.tight_layout()
    for ext in ("png", "pdf"):
        fig.savefig(fig_dir / f"fig3_pmsm_data_efficiency.{ext}", dpi=300, bbox_inches="tight")
    plt.close(fig)


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate journal figures from CSV tables.")
    parser.add_argument("--tables-dir", type=Path, default=Path("results/tables"))
    parser.add_argument("--figures-dir", type=Path, default=Path("results/figures"))
    args = parser.parse_args()

    args.figures_dir.mkdir(parents=True, exist_ok=True)
    plot_cwru_cross_load(args.tables_dir, args.figures_dir)
    plot_ablation(args.tables_dir, args.figures_dir)
    plot_pmsm_efficiency(args.tables_dir, args.figures_dir)
    print(f"Saved publication figures to {args.figures_dir}")


if __name__ == "__main__":
    main()
