package com.pprim.sanitize;

import com.pprim.io.MemoryTracker;
import com.pprim.mining.FPGrowthMiner;
import com.pprim.model.Itemset;
import com.pprim.model.Metrics;
import com.pprim.model.Transaction;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.Set;

/**
 * Lop thuat toan (Server Class): Khu man cam du lieu giao dich bao toan quyen rieng tu (PPRIM Sanitization).
 * <p>
 * 100% Pure Java SE - Khong su dung thu vien ngoai.
 * Ho tro 4 bien the chien luoc lua chon phan tu nan nhan (Victim Item Selection):
 * 1. {@code random}: Chon ngau nhien phan tu trong tap nhay cam (Baseline).
 * 2. {@code min_cost}: Chon phan tu it lam vo cac tap hiem lanh tinh nhat (giam SE).
 * 3. {@code max_coverage}: Chon phan tu bao phu nhieu tap nhay cam nhat (giam MC).
 * 4. {@code hybrid_optimal}: Giai phap de xuat cai tien ket hop Sap xep uu tien giao dich
 *    va Ham muc tieu da trong so giua do bao phu (Coverage) va chi phi tac dung phu (SE).
 * </p>
 */
public class PPRIMSanitizer {

    /** Trong so uu tien giam Side Effect trong ham muc tieu cua bien the Hybrid de xuat. */
    private static final double HYBRID_SE_WEIGHT = 1.5;

    /** Trong so uu tien tang do bao phu tap nhay cam trong ham muc tieu Hybrid de xuat. */
    private static final double HYBRID_COV_WEIGHT = 1.0;

    /**
     * Lop dong goi ket qua sau qua trinh khu man cam du lieu.
     */
    public static class SanitizationResult {

        /** Danh sach cac giao dich sau khi da loai bo cac phan tu nan nhan. */
        private final List<Transaction> sanitizedTransactions;

        /** Tap hop cac chi so danh gia HF, MC, SE, GhostRare, Distortion, Runtime, Memory. */
        private final Metrics metrics;

        /** Tap hop ID cua cac giao dich da bi chinh sua. */
        private final Set<String> modifiedTransactionIds;

        /** Tong so luot mat hang da bi xoa khoi co so du lieu. */
        private final int deletedItemsCount;

        /**
         * Khoi tao ket qua khu man cam.
         *
         * @param sanitizedTransactions  Danh sach giao dich sau khu man cam
         * @param metrics                Bo chi so danh gia hieu nang
         * @param modifiedTransactionIds Tap ID giao dich da bi chinh sua
         * @param deletedItemsCount      Tong so mat hang bi loai bo
         */
        public SanitizationResult(
            List<Transaction> sanitizedTransactions,
            Metrics metrics,
            Set<String> modifiedTransactionIds,
            int deletedItemsCount
        ) {
            this.sanitizedTransactions = sanitizedTransactions;
            this.metrics = metrics;
            this.modifiedTransactionIds = modifiedTransactionIds;
            this.deletedItemsCount = deletedItemsCount;
        }

        /**
         * Lay danh sach giao dich sau khu man cam.
         *
         * @return Danh sach Transaction da lam sach
         */
        public List<Transaction> getSanitizedTransactions() {
            return sanitizedTransactions;
        }

        /**
         * Lay bo chi so danh gia chat luong va hieu nang.
         *
         * @return Doi tuong Metrics
         */
        public Metrics getMetrics() {
            return metrics;
        }

        /**
         * Lay tap ID cac giao dich da bi sua doi.
         *
         * @return Tap hop Transaction ID
         */
        public Set<String> getModifiedTransactionIds() {
            return modifiedTransactionIds;
        }

        /**
         * Lay tong so item da xoa khoi co so du lieu.
         *
         * @return So luong item da xoa
         */
        public int getDeletedItemsCount() {
            return deletedItemsCount;
        }
    }

    /**
     * Thuc thi khu man cam voi nguong ho tro toi thieu mac dinh minSupportCount = 1 va maxItemsetSize = 3.
     *
     * @param originalTransactions Co so du lieu giao dich goc
     * @param sensitiveItemsets    Danh sach cac tap hiem nhay cam can che giau
     * @param allRareItemsets      Toan bo tap hiem ban dau de do Side Effect
     * @param variant              Ten bien the (random, min_cost, max_coverage, hybrid_optimal)
     * @param maxSupportRatio      Nguong ho tro toi da MaxSupport
     * @return Ket qua khu man cam SanitizationResult
     */
    public static SanitizationResult sanitize(
        List<Transaction> originalTransactions,
        List<Itemset> sensitiveItemsets,
        List<Itemset> allRareItemsets,
        String variant,
        double maxSupportRatio
    ) {
        return sanitize(originalTransactions, sensitiveItemsets, allRareItemsets, variant, maxSupportRatio, 1, 3);
    }

    /**
     * Thuc thi thuat toan khu man cam voi day du tham so de do ca Side Effect va Ghost Rare Itemsets.
     *
     * @param originalTransactions Co so du lieu giao dich goc
     * @param sensitiveItemsets    Danh sach tap nhay cam can che giau
     * @param allRareItemsets      Danh sach tat ca tap hiem ban dau
     * @param variant              Ten bien the khu man cam
     * @param maxSupportRatio      Nguong ho tro toi da MaxSupport
     * @param minSupportCount      Nguong ho tro toi thieu MinSupportCount
     * @param maxItemsetSize       Do dai toi da cua tap muc de kiem tra Ghost Rare Itemsets
     * @return Doi tuong SanitizationResult chua DB moi va day du chi so danh gia
     */
    public static SanitizationResult sanitize(
        List<Transaction> originalTransactions,
        List<Itemset> sensitiveItemsets,
        List<Itemset> allRareItemsets,
        String variant,
        double maxSupportRatio,
        int minSupportCount,
        int maxItemsetSize
    ) {
        // Step 1: Khoi dong bo do bo nho va dong ho thoi gian
        MemoryTracker memoryTracker = new MemoryTracker();
        memoryTracker.start();
        long startNs = System.nanoTime();

        // Step 2: Phan loai tap hiem lanh tinh (non-sensitive) va tap chu ky tap hiem ban dau
        Set<String> sensitiveSignatures = new HashSet<>();
        for (Itemset s : sensitiveItemsets) {
            sensitiveSignatures.add(s.getSignature());
        }

        List<Itemset> nonSensitiveRareSets = new ArrayList<>();
        Set<String> originalRareSignatures = new HashSet<>();
        for (Itemset r : allRareItemsets) {
            originalRareSignatures.add(r.getSignature());
            if (!sensitiveSignatures.contains(r.getSignature())) {
                nonSensitiveRareSets.add(r);
            }
        }

        // Step 3: Tao ban sao doc lap cua DB giao dich va dem tong so phan tu ban dau
        Map<String, Set<String>> workingTx = new HashMap<>();
        int totalOriginalItemInstances = 0;
        for (Transaction tx : originalTransactions) {
            workingTx.put(tx.getId(), new HashSet<>(tx.getItems()));
            totalOriginalItemInstances += tx.size();
        }

        Set<String> modifiedTxIds = new HashSet<>();
        int deletedItemsCount = 0;
        Random rng = new Random(42);

        // Step 4: Sap xep thu tu tap nhay cam khi dung bien the de xuat hybrid_optimal
        List<Itemset> orderedSensitive = new ArrayList<>(sensitiveItemsets);
        if ("hybrid_optimal".equalsIgnoreCase(variant)) {
            orderedSensitive.sort(Comparator.comparingInt(Itemset::getSupportCount).thenComparingInt(Itemset::size));
        }

        // Step 5: Duyet tung tap nhay cam va loai bo phan tu nan nhan cho toi khi hoan toan an
        for (int sIdx = 0; sIdx < orderedSensitive.size(); sIdx++) {
            Itemset sens = orderedSensitive.get(sIdx);
            List<String> targetItems = sens.getItems();
            Set<String> targetSet = sens.getItemSet();

            // Step 5a: Thu thap tat ca giao dich hien van con chua tap nhay cam nay
            List<String> containingTxIds = new ArrayList<>();
            for (Transaction tx : originalTransactions) {
                Set<String> currentSet = workingTx.get(tx.getId());
                if (currentSet != null && currentSet.containsAll(targetSet)) {
                    containingTxIds.add(tx.getId());
                }
            }

            if (containingTxIds.isEmpty()) {
                continue;
            }

            // Step 5b: Voi hybrid_optimal, sap xep uu tien giao dich it chua tap hiem lanh tinh nhat
            if ("hybrid_optimal".equalsIgnoreCase(variant) && containingTxIds.size() > 1) {
                containingTxIds.sort(Comparator.comparingInt(txId -> {
                    Set<String> txItems = workingTx.get(txId);
                    int nonSensCount = 0;
                    for (Itemset ns : nonSensitiveRareSets) {
                        if (txItems.containsAll(ns.getItemSet())) {
                            nonSensCount++;
                        }
                    }
                    return nonSensCount;
                }));
            }

            // Step 5c: Chon va xoa victim item trong tung giao dich chua tap nhay cam
            for (String txId : containingTxIds) {
                Set<String> currentItems = workingTx.get(txId);
                if (!currentItems.containsAll(targetSet)) {
                    continue;
                }

                String victimItem = selectVictimItem(
                    variant,
                    targetItems,
                    currentItems,
                    nonSensitiveRareSets,
                    orderedSensitive,
                    sIdx,
                    rng
                );

                currentItems.remove(victimItem);
                modifiedTxIds.add(txId);
                deletedItemsCount++;
            }
        }

        // Step 6: Tai tao danh sach giao dich da khu man cam D'
        List<Transaction> sanitizedList = new ArrayList<>(originalTransactions.size());
        for (Transaction tx : originalTransactions) {
            sanitizedList.add(new Transaction(tx.getId(), workingTx.get(tx.getId())));
        }

        // Step 7: Tinh chi so Hiding Failure (HF%) va Misses Cost (MC)
        int remainingSensitiveCount = 0;
        for (Itemset sens : sensitiveItemsets) {
            int count = countSupport(sanitizedList, sens.getItemSet());
            if (count > 0) {
                remainingSensitiveCount++;
            }
        }
        double hf = sensitiveItemsets.isEmpty() ? 0.0 : ((double) remainingSensitiveCount / sensitiveItemsets.size()) * 100.0;
        int mc = modifiedTxIds.size();

        // Step 8: Tinh chi so Side Effect (SE) - so tap hiem lanh tinh bi tut duoi nguong minSupportCount
        int se = 0;
        for (Itemset ns : nonSensitiveRareSets) {
            int count = countSupport(sanitizedList, ns.getItemSet());
            if (count < minSupportCount) {
                se++;
            }
        }

        // Step 9: Tinh so luong tap hiem gia (Ghost Rare Itemsets) bang cach khai thac lai D' voi FP-Growth
        int ghostRareCount = 0;
        List<Itemset> reminedRare = FPGrowthMiner.mine(sanitizedList, maxSupportRatio, minSupportCount, maxItemsetSize);
        for (Itemset afterSet : reminedRare) {
            if (!originalRareSignatures.contains(afterSet.getSignature())) {
                ghostRareCount++;
            }
        }

        // Step 10: Tinh ty le bien dang du lieu (Data Distortion %) va dung dong ho/bo nho
        double distortionPercent = totalOriginalItemInstances == 0
            ? 0.0
            : ((double) deletedItemsCount / totalOriginalItemInstances) * 100.0;

        long endNs = System.nanoTime();
        double runtimeSeconds = (endNs - startNs) / 1_000_000_000.0;
        double usedMb = memoryTracker.stopAndGetUsedMb();

        Metrics metrics = new Metrics(
            variant,
            maxSupportRatio,
            Math.round(hf * 100.0) / 100.0,
            mc,
            se,
            ghostRareCount,
            Math.round(distortionPercent * 100.0) / 100.0,
            deletedItemsCount,
            Math.round(runtimeSeconds * 10000.0) / 10000.0,
            usedMb,
            sensitiveItemsets.size(),
            sensitiveItemsets.size() - remainingSensitiveCount
        );

        return new SanitizationResult(sanitizedList, metrics, modifiedTxIds, deletedItemsCount);
    }

    /**
     * Chon phan tu nan nhan (Victim Item) de xoa khoi giao dich theo chinh sach chi dinh.
     *
     * @param variant              Ten bien the khu man cam
     * @param targetItems          Danh sach cac item thuoc tap nhay cam dang xu ly
     * @param currentItems         Tap hop cac item hien co trong giao dich dang xet
     * @param nonSensitiveRareSets Danh sach cac tap hiem khong nhay cam
     * @param orderedSensitive     Danh sach cac tap nhay cam can che giau
     * @param currentSensIdx       Chi so cua tap nhay cam hien tai
     * @param rng                  Bo sinh so ngau nhien co dinh seed
     * @return Ma mat hang duoc chon de loai bo
     */
    private static String selectVictimItem(
        String variant,
        List<String> targetItems,
        Set<String> currentItems,
        List<Itemset> nonSensitiveRareSets,
        List<Itemset> orderedSensitive,
        int currentSensIdx,
        Random rng
    ) {
        // Step 1: Chinh sach Random Victim (chon ngau nhien)
        if ("random".equalsIgnoreCase(variant)) {
            return targetItems.get(rng.nextInt(targetItems.size()));
        }

        // Step 2: Chinh sach Min-Cost Victim (toi thieu so tap hiem lanh tinh bi pha vo)
        if ("min_cost".equalsIgnoreCase(variant)) {
            String bestItem = targetItems.get(0);
            int minCost = Integer.MAX_VALUE;
            for (String candidate : targetItems) {
                int cost = 0;
                for (Itemset ns : nonSensitiveRareSets) {
                    if (ns.getItemSet().contains(candidate) && currentItems.containsAll(ns.getItemSet())) {
                        cost++;
                    }
                }
                if (cost < minCost) {
                    minCost = cost;
                    bestItem = candidate;
                }
            }
            return bestItem;
        }

        // Step 3: Chinh sach Max-Coverage Victim (toi da so tap nhay cam cung chia se item nay)
        if ("max_coverage".equalsIgnoreCase(variant)) {
            String bestItem = targetItems.get(0);
            int maxCoverage = -1;
            for (String candidate : targetItems) {
                int coverage = 0;
                for (Itemset otherSens : orderedSensitive) {
                    if (otherSens.getItemSet().contains(candidate)) {
                        coverage++;
                    }
                }
                if (coverage > maxCoverage) {
                    maxCoverage = coverage;
                    bestItem = candidate;
                }
            }
            return bestItem;
        }

        // Step 4: Giai phap de xuat Hybrid Optimal (can bang giua do bao phu con lai va chi phi SE cuc bo)
        String bestItem = targetItems.get(0);
        double bestScore = Double.NEGATIVE_INFINITY;
        for (String candidate : targetItems) {
            int localSeCost = 0;
            for (Itemset ns : nonSensitiveRareSets) {
                if (ns.getItemSet().contains(candidate) && currentItems.containsAll(ns.getItemSet())) {
                    localSeCost++;
                }
            }

            int remainingCoverage = 0;
            for (int j = currentSensIdx; j < orderedSensitive.size(); j++) {
                if (orderedSensitive.get(j).getItemSet().contains(candidate)) {
                    remainingCoverage++;
                }
            }

            double score = (HYBRID_COV_WEIGHT * remainingCoverage) - (HYBRID_SE_WEIGHT * localSeCost);
            if (score > bestScore) {
                bestScore = score;
                bestItem = candidate;
            }
        }
        return bestItem;
    }

    /**
     * Dem so giao dich chua tron ven mot tap muc cho truoc.
     *
     * @param transactions Danh sach giao dich can dem
     * @param targetSet    Tap hop ma mat hang can kiem tra
     * @return Tan so xuat hien (Support Count)
     */
    private static int countSupport(List<Transaction> transactions, Set<String> targetSet) {
        // Step 1: Duyet qua toan bo giao dich va tang bien dem neu bao ham targetSet
        int count = 0;
        for (Transaction tx : transactions) {
            if (tx.containsItemset(targetSet)) {
                count++;
            }
        }
        return count;
    }
}
