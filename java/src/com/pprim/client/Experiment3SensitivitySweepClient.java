package com.pprim.client;

import com.pprim.io.DatasetReader;
import com.pprim.io.DatasetReader.DatasetLoadResult;
import com.pprim.io.ExperimentCsvWriter;
import com.pprim.mining.BranchAndBoundMiner;
import com.pprim.model.Itemset;
import com.pprim.model.Metrics;
import com.pprim.sanitize.PPRIMSanitizer;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Lop Client cho Thi nghiem 3: Phan tich do nhay (Sensitivity Sweep) theo so luong tap nhay cam |S|.
 * <p>
 * Khao sat su bien thien cua MC, SE, Ghost Rare Itemsets va Data Distortion (%)
 * khi so luong tap nhay cam tang dan tu 2 den 20 tren ca 4 bien the thuat toan.
 * </p>
 */
public class Experiment3SensitivitySweepClient {

    /** Duong dan tap du lieu chuan SPMF dung cho phan tich do nhay. */
    private static final String DEFAULT_SWEEP_DATASET = "data/input/retail_spmf_2k.txt";

    /** Danh sach 4 bien the can ve duong cong do nhay. */
    private static final String[] VARIANTS = {"random", "min_cost", "max_coverage", "hybrid_optimal"};

    /** Duong dan file CSV ket qua cua Thi nghiem 3. */
    private static final String OUTPUT_CSV = "data/output/exp3_sensitivity_sweep.csv";

    /** Nguong ho tro toi da dung trong khao sat do nhay. */
    private final double maxSupport;

    /**
     * Khoi tao Client Thi nghiem 3 voi nguong ho tro mac dinh MaxSupport = 0.01.
     */
    public Experiment3SensitivitySweepClient() {
        this(0.01);
    }

    /**
     * Khoi tao Client Thi nghiem 3 voi nguong ho tro tuy chinh.
     *
     * @param maxSupport Nguong ho tro toi da MaxSupport
     */
    public Experiment3SensitivitySweepClient(double maxSupport) {
        this.maxSupport = maxSupport;
    }

    /**
     * Diem vao doc lap khi chay rieng Client Thi nghiem 3.
     *
     * @param args Tham so dong lenh tuy chon: [datasetPath] [maxSupport]
     */
    public static void main(String[] args) {
        // Step 1: Doc tham so dong lenh neu co
        String customPath = args.length > 0 ? args[0] : null;
        double maxSupp = args.length > 1 ? Double.parseDouble(args[1]) : 0.01;

        // Step 2: Khoi tao va chay phan tich do nhay
        Experiment3SensitivitySweepClient client = new Experiment3SensitivitySweepClient(maxSupp);
        client.run(customPath);
    }

    /**
     * Thuc thi Thi nghiem 3 va luu chuoi du lieu Sensitivity Sweep ra file CSV.
     *
     * @param customDatasetPath Duong dan dataset tuy chon (null de dung retail_spmf_2k.txt)
     */
    public void run(String customDatasetPath) {
        // Step 1: Chon tap du lieu khao sat do nhay
        String targetPath = (customDatasetPath != null && !customDatasetPath.trim().isEmpty())
            ? Experiment1MiningBenchmarkClient.resolveInputPath(customDatasetPath)
            : Experiment1MiningBenchmarkClient.resolveInputPath(DEFAULT_SWEEP_DATASET);

        System.out.println("\n========================================================================================");
        System.out.println(" THI NGHIEM 3: PHAN TICH DO NHAY (SENSITIVITY SWEEP) KHI TANG DAN SO TAP NHAY CAM |S|");
        System.out.println("========================================================================================");

        try {
            // Step 2: Doc du lieu va khai thac toan bo tap hiem ban dau
            DatasetLoadResult data = DatasetReader.loadAuto(targetPath);
            int effectiveMinSupp = "SPMF".equals(data.getFormat()) ? 2 : 1;
            List<Itemset> allRare = BranchAndBoundMiner.mine(data.getTransactions(), maxSupport, effectiveMinSupp, 3);
            List<Itemset> poolSensitive = Experiment2SanitizationCompareClient.selectSensitiveSubset(allRare, 20);

            if (poolSensitive.isEmpty()) {
                System.err.println("[Exp3] Khong du tap hiem de chay khao sat do nhay.");
                return;
            }

            System.out.printf(Locale.US, "[Dataset] %s | |D|=%d | MaxSupp=%.3f | Pool nhay cam toi da=%d%n",
                data.getDatasetName(), data.getTransactions().size(), maxSupport, poolSensitive.size());
            System.out.println("----------------------------------------------------------------------------------------");
            System.out.printf("%-6s | %-16s | %-6s | %-6s | %-8s | %-10s | %-10s%n",
                "|S|", "Bien the", "MC", "SE", "Ghost", "Dist (%)", "Runtime(s)");
            System.out.println("----------------------------------------------------------------------------------------");

            List<String> csvRows = new ArrayList<>();
            String csvHeader = "dataset,sensitive_count,variant,hf_percent,mc,se,ghost_rare,distortion_percent,runtime_s,memory_mb";

            // Step 3: Quet so luong tap nhay cam |S| tang dan theo buoc nhay 2 (2, 4, ..., 20)
            int maxPool = poolSensitive.size();
            for (int k = 2; k <= maxPool; k += 2) {
                List<Itemset> subSensitive = poolSensitive.subList(0, k);
                for (String variant : VARIANTS) {
                    Metrics m = PPRIMSanitizer.sanitize(
                        data.getTransactions(),
                        subSensitive,
                        allRare,
                        variant,
                        maxSupport,
                        effectiveMinSupp,
                        3
                    ).getMetrics();

                    System.out.printf(Locale.US, "%-6d | %-16s | %-6d | %-6d | %-8d | %-10.2f | %-10.4f%n",
                        k, variant, m.getMc(), m.getSe(), m.getGhostRareCount(), m.getDistortionPercent(), m.getRuntimeSeconds());

                    csvRows.add(String.format(Locale.US,
                        "%s,%d,%s,%.2f,%d,%d,%d,%.2f,%.4f,%.2f",
                        data.getDatasetName(),
                        k,
                        variant,
                        m.getHf(),
                        m.getMc(),
                        m.getSe(),
                        m.getGhostRareCount(),
                        m.getDistortionPercent(),
                        m.getRuntimeSeconds(),
                        m.getMemoryUsedMb()
                    ));
                }
                System.out.println("----------------------------------------------------------------------------------------");
            }

            // Step 4: Ghi ket qua CSV phuc vu Python ve bieu do duong (Line Chart)
            String outPath = Experiment1MiningBenchmarkClient.resolveOutputPath(OUTPUT_CSV);
            ExperimentCsvWriter.writeCsv(outPath, csvHeader, csvRows);
            System.out.println("=> Da luu ket qua Thi nghiem 3 tai: " + outPath);
        } catch (IOException e) {
            System.err.println("[Exp3] Loi khi thuc thi phan tich do nhay: " + e.getMessage());
        }
    }
}
