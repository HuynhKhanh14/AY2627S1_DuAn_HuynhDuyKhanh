package com.pprim.mining;

import com.pprim.io.MemoryTracker;
import com.pprim.model.Itemset;
import com.pprim.model.MiningResult;
import com.pprim.model.Transaction;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Lop thuat toan (Server Class): Khai thac Tap Hiem bang phuong phap Apriori (Duyet theo tung cap).
 * <p>
 * 100% Pure Java SE - Khong su dung thu vien ben ngoai.
 * Co che hoat dong:
 * - Sinh ung vien C_k tu tap hop le L_{k-1} bang phep ket noi (Apriori Join).
 * - Quet co so du lieu de tinh Support va giu lai cac tap thoa man minSupportCount.
 * - Thu thap cac tap co Support <= maxSupportCount lam tap muc hiem.
 * </p>
 */
public class AprioriMiner {

    /** Ten dinh danh thuat toan dung cho bao cao va benchmark. */
    public static final String ALGORITHM_NAME = "Apriori";

    /**
     * Thuc thi thuat toan Apriori kem theo do dac thoi gian va bo nho su dung.
     *
     * @param transactions    Danh sach giao dich dau vao
     * @param maxSupportRatio Nguong ho tro toi da MaxSupport trong (0, 1]
     * @param minSupportCount Nguong ho tro toi thieu (>= 1)
     * @param maxItemsetSize  Kich thuoc toi da cua tap muc can khai thac
     * @return Doi tuong MiningResult chua danh sach tap hiem, Runtime (ms) va Memory (MB)
     */
    public static MiningResult mineWithBenchmark(
        List<Transaction> transactions,
        double maxSupportRatio,
        int minSupportCount,
        int maxItemsetSize
    ) {
        // Step 1: Khoi dong bo do bo nho va dong ho thoi gian
        MemoryTracker memoryTracker = new MemoryTracker();
        memoryTracker.start();
        long startNs = System.nanoTime();

        // Step 2: Chay thuat toan Apriori
        List<Itemset> itemsets = mine(transactions, maxSupportRatio, minSupportCount, maxItemsetSize);

        // Step 3: Tinh toan thoi gian thuc thi va bo nho da dung
        long endNs = System.nanoTime();
        double elapsedMs = Math.round(((endNs - startNs) / 1_000_000.0) * 1000.0) / 1000.0;
        double usedMb = memoryTracker.stopAndGetUsedMb();

        return new MiningResult(ALGORITHM_NAME, itemsets, elapsedMs, usedMb);
    }

    /**
     * Khai thac tat ca tap muc hiem theo chien luoc sinh ung vien theo cap do cua Apriori.
     *
     * @param transactions    Danh sach giao dich dau vao
     * @param maxSupportRatio Nguong ty le ho tro toi da
     * @param minSupportCount Nguong tan so xuat hien toi thieu
     * @param maxItemsetSize  Kich thuoc tap muc toi da
     * @return Danh sach cac tap muc hiem da sap xep
     */
    public static List<Itemset> mine(
        List<Transaction> transactions,
        double maxSupportRatio,
        int minSupportCount,
        int maxItemsetSize
    ) {
        // Step 1: Kiem tra dieu kien bien cua dau vao
        int n = transactions.size();
        if (n == 0 || maxItemsetSize < 1) {
            return Collections.emptyList();
        }
        int maxSupportCount = (int) Math.floor(maxSupportRatio * n);

        // Step 2: Quet DB lan dau de dem tan so cua tung 1-itemset
        Map<String, Integer> itemCounts = new HashMap<>();
        for (Transaction tx : transactions) {
            for (String item : tx.getItems()) {
                itemCounts.put(item, itemCounts.getOrDefault(item, 0) + 1);
            }
        }

        // Step 3: Sap xep cac key de dam bao phep Join k-2 phan tu dau chinh xac
        List<String> sortedKeys = new ArrayList<>(itemCounts.keySet());
        Collections.sort(sortedKeys);

        List<Itemset> rareResults = new ArrayList<>();
        List<List<String>> currentViable = new ArrayList<>();

        // Step 4: Loc L_1 (cac 1-itemset >= minSupportCount) va thu thap 1-itemset hiem
        for (String item : sortedKeys) {
            int count = itemCounts.get(item);
            if (count >= minSupportCount) {
                currentViable.add(Collections.singletonList(item));
                if (count <= maxSupportCount) {
                    rareResults.add(new Itemset(Collections.singletonList(item), count, (double) count / n));
                }
            }
        }

        // Step 5: Lap tu k = 2 den maxItemsetSize de sinh ung vien va dem Support
        int k = 2;
        while (k <= maxItemsetSize && !currentViable.isEmpty()) {
            // Step 5a: Sinh tap ung vien C_k tu L_{k-1}
            List<List<String>> candidates = generateCandidates(currentViable, k);
            if (candidates.isEmpty()) {
                break;
            }

            List<List<String>> nextLevelViable = new ArrayList<>();

            // Step 5b: Dem Support cua tung ung vien va loc nhung ung vien dat minSupportCount
            for (List<String> cand : candidates) {
                Set<String> candSet = new HashSet<>(cand);
                int count = 0;
                for (Transaction tx : transactions) {
                    if (tx.containsItemset(candSet)) {
                        count++;
                    }
                }

                if (count >= minSupportCount) {
                    nextLevelViable.add(cand);
                    if (count <= maxSupportCount) {
                        rareResults.add(new Itemset(cand, count, (double) count / n));
                    }
                }
            }

            // Step 5c: Cap nhat L_{k} cho vong lap tiep theo
            currentViable = nextLevelViable;
            k++;
        }

        // Step 6: Sap xep danh sach tap hiem va tra ve
        Collections.sort(rareResults);
        return rareResults;
    }

    /**
     * Thuc hien buoc Apriori Join: Ghep hai tap co kich thuoc (k-1) co cung (k-2) phan tu dau
     * de tao ra tap ung vien kich thuoc k.
     *
     * @param prevItemsets Danh sach cac tap hop le o cap (k-1) da sap xep
     * @param targetSize   Kich thuoc k cua tap ung vien can sinh
     * @return Danh sach cac tap ung vien kich thuoc k
     */
    private static List<List<String>> generateCandidates(List<List<String>> prevItemsets, int targetSize) {
        // Step 1: Khoi tao danh sach chua ung vien moi
        List<List<String>> candidates = new ArrayList<>();
        int len = prevItemsets.size();

        // Step 2: Duyet tung cap (setA, setB) trong L_{k-1}
        for (int i = 0; i < len; i++) {
            List<String> setA = prevItemsets.get(i);
            for (int j = i + 1; j < len; j++) {
                List<String> setB = prevItemsets.get(j);

                // Step 2a: Kiem tra (k-2) phan tu tien to co trung nhau hay khong
                boolean prefixMatch = true;
                for (int m = 0; m < targetSize - 2; m++) {
                    if (!setA.get(m).equals(setB.get(m))) {
                        prefixMatch = false;
                        break;
                    }
                }

                // Step 2b: Neu tien to khop va phan tu cuoi co thu tu tang dan, ghep thanh ung vien k-itemset
                if (prefixMatch) {
                    String lastA = setA.get(targetSize - 2);
                    String lastB = setB.get(targetSize - 2);
                    if (lastA.compareTo(lastB) < 0) {
                        List<String> newCand = new ArrayList<>(setA);
                        newCand.add(lastB);
                        candidates.add(newCand);
                    }
                }
            }
        }
        return candidates;
    }
}
