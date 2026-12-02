package com.pprim.client;

import com.pprim.io.DatasetReader;
import com.pprim.io.DatasetReader.DatasetLoadResult;
import com.pprim.io.ExperimentCsvWriter;
import com.pprim.mining.BranchAndBoundMiner;
import com.pprim.model.Itemset;
import com.pprim.model.Metrics;
import com.pprim.sanitize.PPRIMSanitizer;
import com.pprim.sanitize.PPRIMSanitizer.SanitizationResult;

import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Lop Client cho Thi nghiem 2: So sanh hieu qua 4 bien the thuat toan khu man cam PPRIM.
 * <p>
 * Doi chieu truc tiep 3 bien the co so ({@code random}, {@code min_cost}, {@code max_coverage})
 * voi giai phap cai tien de xuat ({@code hybrid_optimal}) tren cac chi so:
 * HF (%), MC, SE, Ghost Rare Itemsets, Distortion (%), Runtime (s) va Memory (MB).
 * </p>
 */
public class Experiment2SanitizationCompareClient {

    /** Danh sach cac bo du lieu chuan de danh gia khu man cam. */
    private static final String[] DEFAULT_DATASETS = {
        "public/data/online_retail_sample.csv",
        "data/input/retail_spmf_2k.txt",
        "data/input/dense_spmf_1k.txt"
    };

    /** Danh sach 4 chinh sach khu man cam can so sanh. */
    private static final String[] VARIANTS = {"random", "min_cost", "max_coverage", "hybrid_optimal"};

    /** Duong dan file CSV ket qua tong hop cho Thi nghiem 2. */
    private static final String OUTPUT_CSV = "data/output/exp2_sanitization_comparison.csv";

    /** Nguong ho tro toi da dung de khai thac tap hiem truoc khi khu man cam. */
    private final double maxSupport;

    /** So luong tap hiem nhay cam duoc chon de che giau. */
    private final int sensitiveCount;

    /**
     * Khoi tao Client Thi nghiem 2 voi tham so mac dinh (MaxSupport = 0.01, SensitiveCount = 10).
     */
    public Experiment2SanitizationCompareClient() {
        this(0.01, 10);
    }

    /**
     * Khoi tao Client Thi nghiem 2 voi tham so tuy chinh.
     *
     * @param maxSupport     Nguong ho tro toi da MaxSupport
     * @param sensitiveCount So tap nhay cam can che giau
     */
    public Experiment2SanitizationCompareClient(double maxSupport, int sensitiveCount) {
        this.maxSupport = maxSupport;
        this.sensitiveCount = sensitiveCount;
    }

    /**
     * Diem vao doc lap khi chay rieng Client Thi nghiem 2.
     *
     * @param args Tham so dong lenh tuy chon: [datasetPath] [maxSupport] [sensitiveCount]
     */
    public static void main(String[] args) {
        // Step 1: Doc tham so dong lenh neu co
        String customPath = args.length > 0 ? args[0] : null;
        double maxSupp = args.length > 1 ? Double.parseDouble(args[1]) : 0.01;
        int sensCount = args.length > 2 ? Integer.parseInt(args[2]) : 10;

        // Step 2: Khoi tao Client va thuc thi thi nghiem
        Experiment2SanitizationCompareClient client = new Experiment2SanitizationCompareClient(maxSupp, sensCount);
        client.run(customPath);
    }

    /**
     * Thuc thi Thi nghiem 2 tren cac bo du lieu, in bang so sanh va luu ket qua CSV + DB sau an.
     *
     * @param customDatasetPath Duong dan dataset tuy chon (null de chay toan bo bo du lieu chuan)
     */
    public void run(String customDatasetPath) {
        // Step 1: Xac dinh danh sach duong dan du lieu dau vao
        List<String> targetPaths = new ArrayList<>();
        if (customDatasetPath != null && !customDatasetPath.trim().isEmpty()) {
            targetPaths.add(Experiment1MiningBenchmarkClient.resolveInputPath(customDatasetPath));
        } else {
            for (String path : DEFAULT_DATASETS) {
                String resolved = Experiment1MiningBenchmarkClient.resolveInputPath(path);
                if (new File(resolved).exists()) {
                    targetPaths.add(resolved);
                }
            }
        }

        if (targetPaths.isEmpty()) {
            System.err.println("[Exp2] Khong tim thay tap tin du lieu nao.");
            return;
        }

        System.out.println("\n=========================================================================================================");
        System.out.println(" THI NGHIEM 2: SO SANH 4 CHIEN LUOC KHU MAN CAM (HF, MC, SE, GHOST RARE, DISTORTION, TIME & MEMORY)");
        System.out.println("=========================================================================================================");

        List<String> csvRows = new ArrayList<>();
        String csvHeader = "dataset,transactions,max_support,total_rare,sensitive_count,variant,hf_percent,mc,se,ghost_rare,distortion_percent,deleted_items,runtime_s,memory_mb";

        // Step 2: Vong lap qua tung tap du lieu
        for (String path : targetPaths) {
            try {
                DatasetLoadResult data = DatasetReader.loadAuto(path);
                double effectiveMaxSupp = "dense_spmf_1k.txt".equals(data.getDatasetName()) && maxSupport < 0.05
                    ? 0.05
                    : maxSupport;
                int effectiveMinSupp = "SPMF".equals(data.getFormat()) ? 2 : 1;

                // Step 2a: Goi Server khai thac Branch-and-Bound de lay toan bo tap hiem
                List<Itemset> allRare = BranchAndBoundMiner.mine(data.getTransactions(), effectiveMaxSupp, effectiveMinSupp, 3);
                if (allRare.isEmpty()) {
                    System.out.printf("[Exp2] Bo qua %s vi khong co tap hiem o nguong %.3f%n", data.getDatasetName(), effectiveMaxSupp);
                    continue;
                }

                // Step 2b: Chon danh sach tap nhay cam uu tien cac tap co >= 2 muc de thu thach giai thuat
                List<Itemset> sensitive = selectSensitiveSubset(allRare, sensitiveCount);

                System.out.printf(Locale.US, "%n[Dataset] %s | |D|=%d | MaxSupp=%.3f | Tong tap hiem=%d | Tap nhay cam=%d%n",
                    data.getDatasetName(), data.getTransactions().size(), effectiveMaxSupp, allRare.size(), sensitive.size());
                System.out.println("---------------------------------------------------------------------------------------------------------");
                System.out.printf("%-16s | %-8s | %-6s | %-6s | %-8s | %-10s | %-10s | %-10s%n",
                    "Bien the", "HF (%)", "MC", "SE", "Ghost", "Dist (%)", "Time (s)", "Mem (MB)");
                System.out.println("---------------------------------------------------------------------------------------------------------");

                // Step 2c: Chay lan luot 4 bien the khu man cam va thu thap chi so
                for (String variant : VARIANTS) {
                    SanitizationResult res = PPRIMSanitizer.sanitize(
                        data.getTransactions(),
                        sensitive,
                        allRare,
                        variant,
                        effectiveMaxSupp,
                        effectiveMinSupp,
                        3
                    );
                    Metrics m = res.getMetrics();

                    System.out.printf(Locale.US, "%-16s | %-8.2f | %-6d | %-6d | %-8d | %-10.2f | %-10.4f | %-10.2f%n",
                        variant, m.getHf(), m.getMc(), m.getSe(), m.getGhostRareCount(),
                        m.getDistortionPercent(), m.getRuntimeSeconds(), m.getMemoryUsedMb());

                    csvRows.add(String.format(Locale.US,
                        "%s,%d,%.4f,%d,%d,%s,%.2f,%d,%d,%d,%.2f,%d,%.4f,%.2f",
                        data.getDatasetName(),
                        data.getTransactions().size(),
                        effectiveMaxSupp,
                        allRare.size(),
                        sensitive.size(),
                        variant,
                        m.getHf(),
                        m.getMc(),
                        m.getSe(),
                        m.getGhostRareCount(),
                        m.getDistortionPercent(),
                        m.getDeletedItemsCount(),
                        m.getRuntimeSeconds(),
                        m.getMemoryUsedMb()
                    ));

                    // Luu lai DB da an cua phuong phap de xuat hybrid_optimal ra file SPMF
                    if ("hybrid_optimal".equals(variant)) {
                        String sanitizedFile = Experiment1MiningBenchmarkClient.resolveOutputPath(
                            "data/output/sanitized_" + data.getDatasetName().replace(".", "_") + "_hybrid_optimal.txt"
                        );
                        ExperimentCsvWriter.writeSanitizedSpmf(sanitizedFile, res.getSanitizedTransactions());
                    }
                }
                System.out.println("---------------------------------------------------------------------------------------------------------");
            } catch (IOException e) {
                System.err.println("[Exp2] Loi xu ly dataset " + path + ": " + e.getMessage());
            }
        }

        // Step 3: Ghi file CSV ket qua tong hop Thi nghiem 2
        String outPath = Experiment1MiningBenchmarkClient.resolveOutputPath(OUTPUT_CSV);
        try {
            ExperimentCsvWriter.writeCsv(outPath, csvHeader, csvRows);
            System.out.println("=> Da luu ket qua Thi nghiem 2 tai: " + outPath);
        } catch (IOException e) {
            System.err.println("[Exp2] Loi ghi CSV: " + e.getMessage());
        }
    }

    /**
     * Chon tap con nhay cam uu tien cac tap muc co do dai >= 2 (chua nhieu su tuong tac giua cac item).
     *
     * @param allRare Danh sach toan bo tap hiem da khai thac
     * @param count   So luong tap nhay cam mong muon
     * @return Danh sach tap nhay cam duoc chon
     */
    static List<Itemset> selectSensitiveSubset(List<Itemset> allRare, int count) {
        // Step 1: Uu tien lay cac tap hiem co kich thuoc >= 2 truoc
        List<Itemset> selected = new ArrayList<>();
        for (Itemset it : allRare) {
            if (it.size() >= 2) {
                selected.add(it);
                if (selected.size() >= count) {
                    return selected;
                }
            }
        }
        // Step 2: Neu chua du so luong, bo sung them tu cac tap con lai
        for (Itemset it : allRare) {
            if (it.size() < 2) {
                selected.add(it);
                if (selected.size() >= count) {
                    break;
                }
            }
        }
        return selected;
    }
}
