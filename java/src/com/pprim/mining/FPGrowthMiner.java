package com.pprim.mining;

import com.pprim.io.MemoryTracker;
import com.pprim.model.Itemset;
import com.pprim.model.MiningResult;
import com.pprim.model.Transaction;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Lop thuat toan (Server Class): Khai thac Tap Hiem bang phuong phap FP-Growth (Frequent Pattern Tree).
 * <p>
 * 100% Pure Java SE - Khong su dung thu vien ben ngoai.
 * Cai dat chuan FP-Growth:
 * 1. Nen co so du lieu giao dich vao cau truc cay tien to FP-Tree kem con tro Header Table (nodeLink).
 * 2. Duyet nguoc Header Table tu tan so thap den cao, lan nguoc duong dan cha de thu thap
 *    Co so Mau Dieu kien (Conditional Pattern Base).
 * 3. Xay dung Cay FP Dieu kien (Conditional FP-Tree) de quy ma khong can quet lai tap giao dich goc.
 * </p>
 */
public class FPGrowthMiner {

    /** Ten dinh danh thuat toan dung cho bao cao va benchmark. */
    public static final String ALGORITHM_NAME = "FP-Growth";

    /**
     * Lop noi bo bieu dien mot giao dich da gan trong so (dung khi chieu Conditional Pattern Base).
     */
    private static class WeightedTransaction {

        /** Danh sach cac mat hang trong giao dich hoac duong dan tien to. */
        private final List<String> items;

        /** Trong so (so lan xuat hien tich luy) cua giao dich/duong dan tien to. */
        private final int weight;

        /**
         * Khoi tao mot giao dich co trong so.
         *
         * @param items  Danh sach mat hang
         * @param weight Trong so nguyen duong
         */
        WeightedTransaction(List<String> items, int weight) {
            this.items = items;
            this.weight = weight;
        }
    }

    /**
     * Lop noi bo bieu dien mot nut tren cay FP-Tree.
     */
    private static class FPNode {

        /** Ma mat hang tai nut (null neu la nut goc root). */
        private final String item;

        /** Tan so tich luy di qua nut nay. */
        private int count;

        /** Con tro tro ve nut cha tren cay. */
        private final FPNode parent;

        /** Bang bam anh xa ma mat hang con toi nut con tuong ung. */
        private final Map<String, FPNode> children;

        /** Con tro lien ket toi nut tiep theo co cung ma mat hang trong Header Table. */
        private FPNode nodeLink;

        /**
         * Khoi tao mot nut FP-Tree.
         *
         * @param item   Ma mat hang (hoac null cho nut goc)
         * @param parent Nut cha truc tiep
         */
        FPNode(String item, FPNode parent) {
            this.item = item;
            this.count = 0;
            this.parent = parent;
            this.children = new HashMap<>();
            this.nodeLink = null;
        }
    }

    /**
     * Lop noi bo bieu dien mot muc trong Bang Header Table cua cay FP-Tree.
     */
    private static class HeaderEntry {

        /** Tong tan so ho tro cua mat hang tren cay FP-Tree hien hanh. */
        private final int support;

        /** Con tro tro toi nut dau tien trong danh sach lien ket cung item. */
        private FPNode head;

        /** Con tro tro toi nut cuoi cung de chen nhanh O(1). */
        private FPNode tail;

        /**
         * Khoi tao mot muc Header Table.
         *
         * @param support Tong tan so ho tro cua mat hang
         */
        HeaderEntry(int support) {
            this.support = support;
            this.head = null;
            this.tail = null;
        }
    }

    /**
     * Lop noi bo dong goi cau truc mot cay FP-Tree hoan chinh.
     */
    private static class FPTree {

        /** Nut goc cua cay FP-Tree. */
        private final FPNode root;

        /** Bang Header Table anh xa tu ma item toi danh sach lien ket cac nut. */
        private final Map<String, HeaderEntry> headerTable;

        /** Danh sach cac item hop le da sap xep theo tan so giam dan (F-List). */
        private final List<String> orderedItems;

        /**
         * Khoi tao mot doi tuong FPTree.
         *
         * @param root         Nut goc cay
         * @param headerTable  Bang Header Table
         * @param orderedItems Danh sach mat hang da sap xep theo F-List
         */
        FPTree(FPNode root, Map<String, HeaderEntry> headerTable, List<String> orderedItems) {
            this.root = root;
            this.headerTable = headerTable;
            this.orderedItems = orderedItems;
        }
    }

    /**
     * Thuc thi thuat toan FP-Growth kem theo do dac thoi gian va bo nho su dung.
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
        // Step 1: Khoi dong bo do bo nho va dong ho nanoTime
        MemoryTracker memoryTracker = new MemoryTracker();
        memoryTracker.start();
        long startNs = System.nanoTime();

        // Step 2: Goi ham khai thac loi FP-Growth
        List<Itemset> itemsets = mine(transactions, maxSupportRatio, minSupportCount, maxItemsetSize);

        // Step 3: Dung dong ho, lay mau bo nho cuoi cung va dong goi ket qua
        long endNs = System.nanoTime();
        double elapsedMs = Math.round(((endNs - startNs) / 1_000_000.0) * 1000.0) / 1000.0;
        double usedMb = memoryTracker.stopAndGetUsedMb();

        return new MiningResult(ALGORITHM_NAME, itemsets, elapsedMs, usedMb);
    }

    /**
     * Khai thac toan bo tap muc hiem su dung cay FP-Tree va chieu Co so Mau Dieu kien.
     *
     * @param transactions    Danh sach giao dich dau vao
     * @param maxSupportRatio Nguong ty le ho tro toi da
     * @param minSupportCount Nguong tan so xuat hien toi thieu
     * @param maxItemsetSize  Kich thuoc tap muc toi da
     * @return Danh sach cac tap muc hiem da sap xep on dinh
     */
    public static List<Itemset> mine(
        List<Transaction> transactions,
        double maxSupportRatio,
        int minSupportCount,
        int maxItemsetSize
    ) {
        // Step 1: Kiem tra dieu kien bien dau vao
        int n = transactions.size();
        if (n == 0 || maxItemsetSize < 1) {
            return Collections.emptyList();
        }
        int maxSupportCount = (int) Math.floor(maxSupportRatio * n);

        // Step 2: Chuyen doi danh sach giao dich goc thanh cac giao dich co trong so = 1
        List<WeightedTransaction> initialWeightedTx = new ArrayList<>(n);
        for (Transaction tx : transactions) {
            if (!tx.getItems().isEmpty()) {
                initialWeightedTx.add(new WeightedTransaction(new ArrayList<>(tx.getItems()), 1));
            }
        }

        // Step 3: Xay dung cay FP-Tree goc
        FPTree rootTree = buildFPTree(initialWeightedTx, minSupportCount);
        if (rootTree == null) {
            return Collections.emptyList();
        }

        List<Itemset> rareResults = new ArrayList<>();
        Set<String> visitedSignatures = new HashSet<>();

        // Step 4: Khai thac de quy tren cay FP-Tree bang Conditional Pattern Base
        mineFPTree(rootTree, Collections.emptyList(), maxSupportCount, minSupportCount, maxItemsetSize, n, rareResults, visitedSignatures);

        // Step 5: Sap xep ket qua theo quy uoc chuan va tra ve
        Collections.sort(rareResults);
        return rareResults;
    }

    /**
     * Xay dung cau truc cay FP-Tree nen tu danh sach giao dich co trong so.
     *
     * @param weightedTransactions Danh sach giao dich kem trong so
     * @param minSupportCount      Nguong ho tro toi thieu de giu lai mot mat hang
     * @return Doi tuong FPTree hoac null neu khong co item nao dat nguong
     */
    private static FPTree buildFPTree(List<WeightedTransaction> weightedTransactions, int minSupportCount) {
        // Step 1: Dem tan so tich luy cua tung mat hang theo trong so
        Map<String, Integer> freqMap = new HashMap<>();
        for (WeightedTransaction tx : weightedTransactions) {
            for (String item : tx.items) {
                freqMap.put(item, freqMap.getOrDefault(item, 0) + tx.weight);
            }
        }

        // Step 2: Loc cac mat hang dat nguong minSupportCount va sap xep giam dan theo tan so (F-List)
        List<String> orderedItems = new ArrayList<>();
        for (Map.Entry<String, Integer> entry : freqMap.entrySet()) {
            if (entry.getValue() >= minSupportCount) {
                orderedItems.add(entry.getKey());
            }
        }
        if (orderedItems.isEmpty()) {
            return null;
        }

        orderedItems.sort((a, b) -> {
            int cmp = Integer.compare(freqMap.get(b), freqMap.get(a));
            return cmp != 0 ? cmp : a.compareTo(b);
        });

        // Step 3: Khoi tao bang xep hang thu tu uu tien (orderRank) va Header Table
        Map<String, Integer> orderRank = new HashMap<>();
        Map<String, HeaderEntry> headerTable = new HashMap<>();
        for (int i = 0; i < orderedItems.size(); i++) {
            String item = orderedItems.get(i);
            orderRank.put(item, i);
            headerTable.put(item, new HeaderEntry(freqMap.get(item)));
        }

        // Step 4: Chen tung giao dich vao cay FP-Tree theo thu tu F-List va cap nhat nodeLink
        FPNode root = new FPNode(null, null);
        for (WeightedTransaction tx : weightedTransactions) {
            List<String> filtered = new ArrayList<>();
            for (String item : tx.items) {
                if (orderRank.containsKey(item)) {
                    filtered.add(item);
                }
            }
            if (filtered.isEmpty()) {
                continue;
            }
            filtered.sort(Comparator.comparingInt(orderRank::get));

            FPNode currentNode = root;
            for (String item : filtered) {
                FPNode child = currentNode.children.get(item);
                if (child == null) {
                    child = new FPNode(item, currentNode);
                    currentNode.children.put(item, child);

                    HeaderEntry header = headerTable.get(item);
                    if (header.head == null) {
                        header.head = child;
                        header.tail = child;
                    } else {
                        header.tail.nodeLink = child;
                        header.tail = child;
                    }
                }
                child.count += tx.weight;
                currentNode = child;
            }
        }

        return new FPTree(root, headerTable, orderedItems);
    }

    /**
     * Khai thac de quy cay FP-Tree bang cach chieu Co so Mau Dieu kien va xay dung Conditional FP-Tree.
     *
     * @param tree              Cay FP-Tree hoac Conditional FP-Tree hien tai
     * @param suffix            Hau to tap muc da tich luy tu cac tang de quy truoc
     * @param maxSupportCount   Nguong tan so toi da de xac dinh tap hiem
     * @param minSupportCount   Nguong tan so toi thieu
     * @param maxItemsetSize    Kich thuoc tap muc toi da
     * @param totalTransactions Tong so giao dich cua co so du lieu goc |D|
     * @param rareResults       Danh sach tich luy tap muc hiem tim duoc
     * @param visitedSignatures Tap dinh danh chong trung lap ket qua
     */
    private static void mineFPTree(
        FPTree tree,
        List<String> suffix,
        int maxSupportCount,
        int minSupportCount,
        int maxItemsetSize,
        int totalTransactions,
        List<Itemset> rareResults,
        Set<String> visitedSignatures
    ) {
        // Step 1: Duyet nguoc Header Table tu muc co tan so thap nhat len cao nhat
        for (int idx = tree.orderedItems.size() - 1; idx >= 0; idx--) {
            String item = tree.orderedItems.get(idx);
            HeaderEntry header = tree.headerTable.get(item);
            if (header == null) {
                continue;
            }

            // Step 2: Tao mau moi bang cach ket hop item hien tai voi suffix
            List<String> pattern = new ArrayList<>(suffix);
            pattern.add(item);
            Collections.sort(pattern);

            if (pattern.size() > maxItemsetSize) {
                continue;
            }

            // Step 3: Kiem tra dieu kien tap hiem tu support ghi tren Header Table (khong quet lai DB!)
            int support = header.support;
            String sig = String.join(",", pattern);
            if (!visitedSignatures.contains(sig) && support >= minSupportCount && support <= maxSupportCount) {
                visitedSignatures.add(sig);
                rareResults.add(new Itemset(pattern, support, (double) support / totalTransactions));
            }

            // Step 4: Neu chua cham nguong do dai toi da, thu thap Conditional Pattern Base
            if (pattern.size() < maxItemsetSize) {
                List<WeightedTransaction> condPatternBase = new ArrayList<>();
                FPNode node = header.head;
                while (node != null) {
                    List<String> prefixPath = new ArrayList<>();
                    FPNode parent = node.parent;
                    while (parent != null && parent.item != null) {
                        prefixPath.add(parent.item);
                        parent = parent.parent;
                    }
                    if (!prefixPath.isEmpty()) {
                        Collections.reverse(prefixPath);
                        condPatternBase.add(new WeightedTransaction(prefixPath, node.count));
                    }
                    node = node.nodeLink;
                }

                // Step 5: Xay dung Conditional FP-Tree tu Conditional Pattern Base va de quy tiep
                if (!condPatternBase.isEmpty()) {
                    FPTree condTree = buildFPTree(condPatternBase, minSupportCount);
                    if (condTree != null) {
                        mineFPTree(
                            condTree,
                            pattern,
                            maxSupportCount,
                            minSupportCount,
                            maxItemsetSize,
                            totalTransactions,
                            rareResults,
                            visitedSignatures
                        );
                    }
                }
            }
        }
    }
}
