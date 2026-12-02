package com.pprim.client;

import com.pprim.io.DatasetReader;
import com.pprim.io.DatasetReader.DatasetLoadResult;
import com.pprim.io.ExperimentCsvWriter;
import com.pprim.mining.AprioriMiner;
import com.pprim.mining.BranchAndBoundMiner;
import com.pprim.mining.FPGrowthMiner;
import com.pprim.model.Itemset;
import com.pprim.model.MiningResult;

import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Lop Client cho Thi nghiem 1: So sanh hieu nang va tinh nhat quan cua 3 thuat toan khai thac tap hiem.
 * <p>
 * Goi cac Server class ({@link DatasetReader}, {@link BranchAndBoundMiner}, {@link AprioriMiner},
 * {@link FPGrowthMiner}, {@link ExperimentCsvWriter}) de thu thap thoi gian, bo nho (MB)
 * va kiem chung tap nghiem dong nhat qua nhieu bo du lieu va nhieu nguong MaxSupport.
 * </p>
 */
public class Experiment1MiningBenchmarkClient {

    /** Danh sach cac duong dan tap du lieu benchmark mac dinh (SPMF + UCI CSV). */
    private static final String[] DEFAULT_DATASETS = {
        "public/data/online_retail_sample.csv",
        "data/input/retail_spmf_2k.txt",
        "data/input/dense_spmf_1k.txt"
    };

    /** Cac nguong ho tro toi da MaxSupport dung de kiem thu do nhay thuat toan. */
    private static final double[] DEFAULT_THRESHOLDS = {0.005, 0.01, 0.02, 0.05};

    /** Duong dan tap tin CSV dau ra cua Thi nghiem 1. */
    private static final String OUTPUT_CSV = "data/output/exp1_mining_benchmark.csv";

    /** Nguong ho tro toi thieu mac dinh. */
    private final int minSupportCount;

    /** Do dai tap muc toi da khi khai thac. */
    private final int maxItemsetSize;

    /**
     * Khoi tao Client Thi nghiem 1 voi tham so mac dinh (minSupportCount = 1, maxItemsetSize = 3).
     */
    public Experiment1MiningBenchmarkClient() {
        this(1, 3);
    }

    /**
     * Khoi tao Client Thi nghiem 1 voi tham so tuy chinh.
     *
     * @param minSupportCount Nguong ho tro toi thieu
     * @param maxItemsetSize  Kich thuoc toi da cua tap muc
     */
    public Experiment1MiningBenchmarkClient(int minSupportCount, int maxItemsetSize) {
        this.minSupportCount = minSupportCount;
        this.maxItemsetSize = maxItemsetSize;
    }

    /**
     * Diem vao doc lap neu chay truc tiep Client Thi nghiem 1 tu dong lenh.
     *
     * @param args Tham so dong lenh (tuy chon duong dan dataset)
     */
    public static void main(String[] args) {
        // Step 1: Khoi tao Client va chay thu nghiem
        Experiment1MiningBenchmarkClient client = new Experiment1MiningBenchmarkClient();
        String customDataset = args.length > 0 ? args[0] : null;
        client.run(customDataset);
    }

    /**
     * Chay toan bo kich ban Thi nghiem 1 va ghi ket qua CSV ra thu muc data/output.
     *
     * @param customDatasetPath Duong dan dataset tuy chon (null de chay toan bo benchmark mac dinh)
     */
    public void run(String customDatasetPath) {
        // Step 1: Xac dinh danh sach cac bo du lieu se kiem thu
        List<String> targetPaths = new ArrayList<>();
        if (customDatasetPath != null && !customDatasetPath.trim().isEmpty()) {
            targetPaths.add(resolveInputPath(customDatasetPath));
        } else {
            for (String path : DEFAULT_DATASETS) {
                String resolved = resolveInputPath(path);
                if (new File(resolved).exists()) {
                    targetPaths.add(resolved);
                }
            }
        }

        if (targetPaths.isEmpty()) {
            System.err.println("[Exp1] Khong tim thay tap tin du lieu nao de chay benchmark.");
            return;
        }

        System.out.println("\n========================================================================================");
        System.out.println(" THI NGHIEM 1: SO SANH HIEU NANG 3 THUAT TOAN KHAI THAC TAP HIEM (TIME & MEMORY)");
        System.out.println("========================================================================================");

        List<String> csvRows = new ArrayList<>();
        String csvHeader = "dataset,format,transactions,unique_items,avg_tx_len,max_support,algorithm,rare_count,runtime_ms,memory_mb,matches_baseline";

        // Step 2: Vong lap qua tung tap du lieu va tung nguong MaxSupport
        for (String path : targetPaths) {
            try {
                DatasetLoadResult data = DatasetReader.loadAuto(path);
                System.out.printf(Locale.US, "\n[Dataset] %s (%s) | |D|=%d giao dich | |I|=%d items | AvgLen=%.2f%n",
                    data.getDatasetName(), data.getFormat(), data.getTransactions().size(),
                    data.getUniqueItemsCount(), data.getAvgTransactionLength());
                System.out.println("----------------------------------------------------------------------------------------");
                System.out.printf("%-10s | %-18s | %-10s | %-13s | %-11s | %-15s%n",
                    "MaxSupp", "Thuat toan", "Tap hiem", "Runtime (ms)", "Memory (MB)", "Nhat quan");
                System.out.println("----------------------------------------------------------------------------------------");

                int effectiveMinSupp = "SPMF".equals(data.getFormat()) ? Math.max(2, minSupportCount) : minSupportCount;
                for (double maxSupp : DEFAULT_THRESHOLDS) {
                    // Step 2a: Goi 3 Server class thuat toan khai thac kem do thoi gian va bo nho
                    MiningResult resBB = BranchAndBoundMiner.mineWithBenchmark(data.getTransactions(), maxSupp, effectiveMinSupp, maxItemsetSize);
                    MiningResult resAp = AprioriMiner.mineWithBenchmark(data.getTransactions(), maxSupp, effectiveMinSupp, maxItemsetSize);
                    MiningResult resFP = FPGrowthMiner.mineWithBenchmark(data.getTransactions(), maxSupp, effectiveMinSupp, maxItemsetSize);

                    // Step 2b: Xay dung tap chu ky chuan tu Branch-and-Bound de kiem chung tinh toan ven
                    Set<String> baselineSigs = toSignatureSet(resBB.getItemsets());
                    MiningResult[] results = {resBB, resAp, resFP};

                    for (MiningResult res : results) {
                        boolean matches = matchesBaseline(res.getItemsets(), baselineSigs);
                        System.out.printf(Locale.US, "%-10.3f | %-18s | %-10d | %-13.3f | %-11.2f | %-15s%n",
                            maxSupp, res.getAlgorithmName(), res.getItemsets().size(),
                            res.getExecutionTimeMs(), res.getMemoryUsedMb(), matches ? "Khop 100%" : "Sai lech");

                        csvRows.add(String.format(Locale.US,
                            "%s,%s,%d,%d,%.2f,%.4f,%s,%d,%.3f,%.2f,%s",
                            data.getDatasetName(),
                            data.getFormat(),
                            data.getTransactions().size(),
                            data.getUniqueItemsCount(),
                            data.getAvgTransactionLength(),
                            maxSupp,
                            res.getAlgorithmName(),
                            res.getItemsets().size(),
                            res.getExecutionTimeMs(),
                            res.getMemoryUsedMb(),
                            matches
                        ));
                    }
                    System.out.println("----------------------------------------------------------------------------------------");
                }
            } catch (IOException e) {
                System.err.println("[Exp1] Loi khi doc du lieu " + path + ": " + e.getMessage());
            }
        }

        // Step 3: Xuat toan bo bang ket qua ra file CSV phuc vu Python ve hinh
        String outPath = resolveOutputPath(OUTPUT_CSV);
        try {
            ExperimentCsvWriter.writeCsv(outPath, csvHeader, csvRows);
            System.out.println("=> Da luu ket qua Thi nghiem 1 tai: " + outPath);
        } catch (IOException e) {
            System.err.println("[Exp1] Loi khi ghi file CSV: " + e.getMessage());
        }
    }

    /**
     * Chuyen danh sach Itemset thanh tap hop chuoi dinh danh duy nhat de doi chieu tap nghiem.
     *
     * @param itemsets Danh sach tap muc
     * @return Tap hop chuoi dinh danh signature
     */
    private static Set<String> toSignatureSet(List<Itemset> itemsets) {
        Set<String> sigs = new HashSet<>(itemsets.size());
        for (Itemset it : itemsets) {
            sigs.add(it.getSignature());
        }
        return sigs;
    }

    /**
     * Kiem tra danh sach ket qua cua mot thuat toan co trung khop 100% voi baseline hay khong.
     *
     * @param candidate    Danh sach Itemset can kiem chung
     * @param baselineSigs Tap chu ky chuan cua thuat toan doi chieu
     * @return true neu trung khop hoan toan ve kich thuoc va tung phan tu
     */
    private static boolean matchesBaseline(List<Itemset> candidate, Set<String> baselineSigs) {
        if (candidate.size() != baselineSigs.size()) {
            return false;
        }
        for (Itemset it : candidate) {
            if (!baselineSigs.contains(it.getSignature())) {
                return false;
            }
        }
        return true;
    }

    /**
     * Phan giai duong dan tap tin dau vao linh hoat khi chay tu thu muc goc hoac thu muc java/.
     *
     * @param relativePath Duong dan tuong doi tu goc du an
     * @return Duong dan hop le tren he thong tep tin
     */
    static String resolveInputPath(String relativePath) {
        File direct = new File(relativePath);
        if (direct.exists()) {
            return direct.getPath();
        }
        File parent = new File("..", relativePath);
        if (parent.exists()) {
            return parent.getPath();
        }
        return relativePath;
    }

    /**
     * Phan giai duong dan ghi file dau ra sao cho luon nam o thu muc data/output cua du an.
     *
     * @param relativePath Duong dan tuong doi tu goc du an
     * @return Duong dan ghi tep thich hop
     */
    static String resolveOutputPath(String relativePath) {
        if (new File("java").exists() || new File("data").exists()) {
            return relativePath;
        }
        return "../" + relativePath;
    }
}
