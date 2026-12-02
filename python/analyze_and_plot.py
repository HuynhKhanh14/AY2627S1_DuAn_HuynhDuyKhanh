"""
PPRIM-Explorer: Script Phan tich Thong ke & Ve Bieu do Ket qua Thuc nghiem (Muc 7 Bao cao)
Doc du lieu CSV tu data/output/ (do Java SE 25 Clients xuat ra) va ve 4 bieu do 300 DPI.
"""

from pathlib import Path
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

ROOT_DIR = Path(__file__).resolve().parent.parent
OUTPUT_DIR = ROOT_DIR / "data" / "output"
CHARTS_DIR = OUTPUT_DIR / "charts"

VARIANT_LABELS = {
    "random": "Random (Baseline)",
    "min_cost": "Min-Cost",
    "max_coverage": "Max-Coverage",
    "hybrid_optimal": "Hybrid (Proposed)",
}

VARIANT_COLORS = {
    "random": "#ef4444",
    "min_cost": "#10b981",
    "max_coverage": "#3b82f6",
    "hybrid_optimal": "#6366f1",
}


def setup_plot_style() -> None:
    """Thiet lap phong cach bieu do hoc thuat sach se, ro net."""
    sns.set_theme(style="whitegrid", context="paper", font_scale=1.15)
    plt.rcParams["figure.dpi"] = 300
    plt.rcParams["savefig.dpi"] = 300
    plt.rcParams["axes.edgecolor"] = "#cbd5e1"


def plot_experiment1_mining(exp1_df: pd.DataFrame) -> None:
    """Ve Fig 1: Thoi gian thuc thi va Bo nho cua 3 thuat toan khai thac tap hiem."""
    # Loc nguong 0.01 va 0.05 tren 3 bo du lieu de so sanh truc quan
    fig, axes = plt.subplots(1, 2, figsize=(13, 5))

    subset_time = exp1_df[exp1_df["dataset"] == "retail_spmf_2k.txt"]
    sns.lineplot(
        data=subset_time,
        x="max_support",
        y="runtime_ms",
        hue="algorithm",
        style="algorithm",
        markers=True,
        dashes=False,
        linewidth=2.3,
        ax=axes[0],
    )
    axes[0].set_title("Execution Time vs MaxSupport (retail_spmf_2k.txt)", fontweight="bold")
    axes[0].set_xlabel("MaxSupport Threshold")
    axes[0].set_ylabel("Runtime (ms)")
    axes[0].legend(title="Algorithm")

    sns.barplot(
        data=exp1_df[exp1_df["max_support"] == 0.0100],
        x="dataset",
        y="memory_mb",
        hue="algorithm",
        ax=axes[1],
    )
    axes[1].set_title("Memory Usage Across Datasets (MaxSupport = 0.01)", fontweight="bold")
    axes[1].set_xlabel("Dataset")
    axes[1].set_ylabel("Memory Used (MB)")
    axes[1].tick_params(axis="x", rotation=12)
    axes[1].legend(title="Algorithm")

    plt.tight_layout()
    plt.savefig(CHARTS_DIR / "fig1_mining_runtime_memory.png", bbox_inches="tight")
    plt.close()


def plot_experiment2_sanitization(exp2_df: pd.DataFrame) -> None:
    """Ve Fig 2: So sanh MC, SE, Ghost Rare va Distortion (%) giua 4 bien the."""
    df = exp2_df.copy()
    df["variant_label"] = df["variant"].map(VARIANT_LABELS)
    palette = {VARIANT_LABELS[k]: v for k, v in VARIANT_COLORS.items()}

    fig, axes = plt.subplots(2, 2, figsize=(13, 9))
    metrics = [
        ("mc", "Misses Cost - Modified Transactions (MC)"),
        ("se", "Side Effect - Lost Benign Rare Itemsets (SE)"),
        ("ghost_rare", "Ghost Rare Itemsets Generated"),
        ("distortion_percent", "Database Distortion (%)"),
    ]

    for ax, (col, title) in zip(axes.flat, metrics):
        sns.barplot(data=df, x="dataset", y=col, hue="variant_label", palette=palette, ax=ax)
        ax.set_title(title, fontweight="bold")
        ax.set_xlabel("Dataset")
        ax.set_ylabel(col.upper())
        ax.tick_params(axis="x", rotation=10)
        ax.legend(title="Policy", fontsize=8)

    plt.tight_layout()
    plt.savefig(CHARTS_DIR / "fig2_sanitization_comparison.png", bbox_inches="tight")
    plt.close()


def plot_experiment3_sensitivity(exp3_df: pd.DataFrame) -> None:
    """Ve Fig 3: Duong cong do nhay MC va SE khi so luong tap nhay cam |S| tang dan."""
    df = exp3_df.copy()
    df["variant_label"] = df["variant"].map(VARIANT_LABELS)
    palette = {VARIANT_LABELS[k]: v for k, v in VARIANT_COLORS.items()}

    fig, axes = plt.subplots(1, 2, figsize=(13, 5))

    sns.lineplot(
        data=df,
        x="sensitive_count",
        y="mc",
        hue="variant_label",
        palette=palette,
        style="variant_label",
        markers=True,
        linewidth=2.3,
        ax=axes[0],
    )
    axes[0].set_title("Misses Cost (MC) vs Sensitive Set Size |S|", fontweight="bold")
    axes[0].set_xlabel("Number of Sensitive Itemsets |S|")
    axes[0].set_ylabel("Misses Cost (Transactions Modified)")
    axes[0].legend(title="Sanitization Policy")

    sns.lineplot(
        data=df,
        x="sensitive_count",
        y="se",
        hue="variant_label",
        palette=palette,
        style="variant_label",
        markers=True,
        linewidth=2.3,
        ax=axes[1],
    )
    axes[1].set_title("Side Effect (SE) vs Sensitive Set Size |S|", fontweight="bold")
    axes[1].set_xlabel("Number of Sensitive Itemsets |S|")
    axes[1].set_ylabel("Side Effect (Lost Benign Rare Itemsets)")
    axes[1].legend(title="Sanitization Policy")

    plt.tight_layout()
    plt.savefig(CHARTS_DIR / "fig3_sensitivity_sweep.png", bbox_inches="tight")
    plt.close()


def plot_scalability_overview(exp1_df: pd.DataFrame) -> None:
    """Ve Fig 4: So sanh thoi gian chay tren cac tap du lieu thưa vs day."""
    df = exp1_df[exp1_df["max_support"] == 0.0200]
    fig, ax = plt.subplots(figsize=(9, 5))
    sns.barplot(data=df, x="dataset", y="runtime_ms", hue="algorithm", ax=ax)
    ax.set_title("Algorithm Scalability Across Sparse & Dense Datasets (MaxSupport = 0.02)", fontweight="bold")
    ax.set_xlabel("Dataset")
    ax.set_ylabel("Runtime (ms)")
    ax.legend(title="Algorithm")
    plt.tight_layout()
    plt.savefig(CHARTS_DIR / "fig4_dataset_scalability.png", bbox_inches="tight")
    plt.close()


def export_summary_statistics(exp1_df: pd.DataFrame, exp2_df: pd.DataFrame, exp3_df: pd.DataFrame) -> None:
    """Tinh toan va ghi bang thong ke tom tat phuc vu dien giai Muc 7 bao cao."""
    lines = [
        "========================================================================",
        " PPRIM-EXPLORER: BANG THONG KE TOM TAT KET QUA THUC NGHIEM (PYTHON)",
        "========================================================================\n",
        "[1] Kiem chung tinh nhat quan 3 thuat toan khai thac:",
        f"- Tong so cau hinh kiem thu: {len(exp1_df)}",
        f"- Ty le khop tap nghiem 100%: {(exp1_df['matches_baseline'] == True).mean() * 100:.2f}%\n",
        "[2] Thong ke trung binh Runtime (ms) & Memory (MB) theo thuat toan:",
        exp1_df.groupby("algorithm")[["runtime_ms", "memory_mb"]].mean().round(3).to_string(),
        "\n\n[3] So sanh trung binh cac bien the khu man cam (Exp 2):",
        exp2_df.groupby("variant")[["hf_percent", "mc", "se", "ghost_rare", "distortion_percent", "runtime_s", "memory_mb"]].mean().round(3).to_string(),
        "\n\n[4] Gia tri cuc dai tai |S| lon nhat trong khao sat do nhay (Exp 3):",
        exp3_df[exp3_df["sensitive_count"] == exp3_df["sensitive_count"].max()][
            ["variant", "mc", "se", "ghost_rare", "distortion_percent"]
        ].to_string(index=False),
        "\n",
    ]
    summary_path = OUTPUT_DIR / "summary_statistics.txt"
    summary_path.write_text("\n".join(lines), encoding="utf-8")
    print(f"Saved summary statistics -> {summary_path}")


def main() -> None:
    CHARTS_DIR.mkdir(parents=True, exist_ok=True)
    setup_plot_style()

    exp1_df = pd.read_csv(OUTPUT_DIR / "exp1_mining_benchmark.csv")
    exp2_df = pd.read_csv(OUTPUT_DIR / "exp2_sanitization_comparison.csv")
    exp3_df = pd.read_csv(OUTPUT_DIR / "exp3_sensitivity_sweep.csv")

    plot_experiment1_mining(exp1_df)
    plot_experiment2_sanitization(exp2_df)
    plot_experiment3_sensitivity(exp3_df)
    plot_scalability_overview(exp1_df)
    export_summary_statistics(exp1_df, exp2_df, exp3_df)

    print(f"All 4 figures saved in: {CHARTS_DIR}")


if __name__ == "__main__":
    main()
