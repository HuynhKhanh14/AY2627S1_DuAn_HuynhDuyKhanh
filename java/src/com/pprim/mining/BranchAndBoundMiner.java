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
 * Lop thuat toan (Server Class): Khai thac Tap Hiem bang phuong phap Branch-and-Bound (Nhanh va Can).
 * <p>
 * 100% Pure Java SE - Khong su dung thu vien ben ngoai.
 * Co so toan hoc:
 * - Khong gian tim kiem: Cay luoi tap muc (Itemset Lattice Tree) duyet theo thu tu tu vung.
 * - Can tren (Upper Bound): Supp(X U {e}) <= min(Supp(X), Supp({e})).
 * - Chien luoc cat tia (Pruning): Loai bo som cac nhanh co Upper Bound < minSupportCount.
 * </p>
 */
public class BranchAndBoundMiner {

    /** Ten dinh danh thuat toan dung cho bao cao va benchmark. */
    public static final String ALGORITHM_NAME = "Branch-and-Bound";

    /**
     * Thuc thi thuat toan Branch-and-Bound kem theo do dac thoi gian va bo nho su dung.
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

        // Step 2: Goi ham khai thac loi Branch-and-Bound
        List<Itemset> itemsets = mine(transactions, maxSupportRatio, minSupportCount, maxItemsetSize);

        // Step 3: Dung dong ho, lay mau bo nho cuoi cung va dong goi ket qua
        long endNs = System.nanoTime();
        double elapsedMs = Math.round(((endNs - startNs) / 1_000_000.0) * 1000.0) / 1000.0;
        double usedMb = memoryTracker.stopAndGetUsedMb();

        return new MiningResult(ALGORITHM_NAME, itemsets, elapsedMs, usedMb);
    }

    /**
     * Khai thac toan bo tap muc hiem thoa man minSupportCount <= SuppCount(X) <= floor(maxSupportRatio * |D|).
     *
     * @param transactions    Danh sach cac giao dich da tien xu ly
     * @param maxSupportRatio Nguong ty le ho tro toi da de duoc xem la tap hiem
     * @param minSupportCount Nguong tan so xuat hien toi thieu de loai nhieu
     * @param maxItemsetSize  Do dai toi da cua tap muc can tim
     * @return Danh sach cac tap muc hiem da duoc sap xep on dinh
     */
    public static List<Itemset> mine(
        List<Transaction> transactions,
        double maxSupportRatio,
        int minSupportCount,
        int maxItemsetSize
    ) {
        // Step 1: Kiem tra dieu kien bien cua tap giao dich
        int n = transactions.size();
        if (n == 0 || maxItemsetSize < 1) {
            return Collections.emptyList();
        }
        int maxSupportCount = (int) Math.floor(maxSupportRatio * n);

        // Step 2: Dem tan so cua tat ca 1-itemset (cac mat hang don le)
        Map<String, Integer> singleItemCounts = new HashMap<>();
        for (Transaction tx : transactions) {
            for (String item : tx.getItems()) {
                singleItemCounts.put(item, singleItemCounts.getOrDefault(item, 0) + 1);
            }
        }

        // Step 3: Loc cac item hop le (>= minSupportCount) va sap xep theo thu tu tu vung
        List<String> activeItems = new ArrayList<>();
        for (Map.Entry<String, Integer> entry : singleItemCounts.entrySet()) {
            if (entry.getValue() >= minSupportCount) {
                activeItems.add(entry.getKey());
            }
        }
        Collections.sort(activeItems);

        List<Itemset> rareItemsets = new ArrayList<>();
        Set<String> visited = new HashSet<>();

        // Step 4: Thu thap cac 1-itemset nam trong khoang [minSupportCount, maxSupportCount]
        for (String item : activeItems) {
            int count = singleItemCounts.get(item);
            if (count <= maxSupportCount && count >= minSupportCount) {
                visited.add(item);
                rareItemsets.add(new Itemset(Collections.singletonList(item), count, (double) count / n));
            }
        }

        // Step 5: Khoi chay tim kiem Nhanh va Can (Branch-and-Bound) tu tung 1-itemset
        for (int i = 0; i < activeItems.size(); i++) {
            String item = activeItems.get(i);
            int count = singleItemCounts.get(item);
            List<String> current = new ArrayList<>();
            current.add(item);
            exploreBranch(
                current,
                i + 1,
                count,
                activeItems,
                singleItemCounts,
                transactions,
                maxSupportCount,
                minSupportCount,
                maxItemsetSize,
                n,
                rareItemsets,
                visited
            );
        }

        // Step 6: Sap xep ket qua va tra ve
        Collections.sort(rareItemsets);
        return rareItemsets;
    }

    /**
     * Ham de quy duyet cay tim kiem theo chieu sau ket hop cat tia bang Can tren (Upper Bound).
     *
     * @param current          Tap muc hien tai tai nut dang xet
     * @param startIndex       Chi so bat dau mo rong trong activeItems (tranh trung hoan vi)
     * @param parentSupport    Tan so cua tap cha (dong vai tro can tren cho nhanh con)
     * @param activeItems      Danh sach cac mat hang hop le da sap xep
     * @param singleItemCounts Bang tan so cua tung mat hang don le
     * @param transactions     Danh sach giao dich
     * @param maxSupportCount  Nguong tan so hiem toi da
     * @param minSupportCount  Nguong tan so toi thieu
     * @param maxItemsetSize   Do dai tap muc toi da
     * @param n                Tong so giao dich |D|
     * @param rareItemsets     Danh sach tich luy ket qua tap hiem
     * @param visited          Tap hop dinh danh de chong trung lap
     */
    private static void exploreBranch(
        List<String> current,
        int startIndex,
        int parentSupport,
        List<String> activeItems,
        Map<String, Integer> singleItemCounts,
        List<Transaction> transactions,
        int maxSupportCount,
        int minSupportCount,
        int maxItemsetSize,
        int n,
        List<Itemset> rareItemsets,
        Set<String> visited
    ) {
        // Step 1: Dieu kien dung neu da dat chieu dai toi da hoac can tren khong du nguong
        if (current.size() >= maxItemsetSize || parentSupport < minSupportCount) {
            return;
        }

        // Step 2: Duyet cac ung vien mo rong phia sau startIndex
        for (int i = startIndex; i < activeItems.size(); i++) {
            String nextItem = activeItems.get(i);
            int singleCount = singleItemCounts.getOrDefault(nextItem, 0);

            // Step 2a: Cat tia nhanh 1 - mat hang don le duoi nguong minSupportCount
            if (singleCount < minSupportCount) {
                continue;
            }

            // Step 2b: Cat tia nhanh 2 - ap dung UpperBound(X U {e}) = min(Supp(X), Supp({e}))
            int upperBound = Math.min(parentSupport, singleCount);
            if (upperBound < minSupportCount) {
                continue;
            }

            // Step 3: Tao tap ung vien moi va tinh Support thuc te tren DB
            List<String> candidate = new ArrayList<>(current);
            candidate.add(nextItem);
            Set<String> candSet = new HashSet<>(candidate);

            int actualCount = 0;
            for (Transaction tx : transactions) {
                if (tx.containsItemset(candSet)) {
                    actualCount++;
                }
            }

            // Step 4: Cat tia nhanh 3 - neu Support thuc te < minSupportCount thi cat toan bo cay con
            if (actualCount < minSupportCount) {
                continue;
            }

            // Step 5: Ghi nhan neu tap ung vien thuoc vung hiem [minSupportCount, maxSupportCount]
            if (actualCount <= maxSupportCount) {
                Itemset it = new Itemset(candidate, actualCount, (double) actualCount / n);
                if (!visited.contains(it.getSignature())) {
                    visited.add(it.getSignature());
                    rareItemsets.add(it);
                }
            }

            // Step 6: Phan nhanh de quy xuong tang sau hon (Branch)
            if (candidate.size() < maxItemsetSize) {
                exploreBranch(
                    candidate,
                    i + 1,
                    actualCount,
                    activeItems,
                    singleItemCounts,
                    transactions,
                    maxSupportCount,
                    minSupportCount,
                    maxItemsetSize,
                    n,
                    rareItemsets,
                    visited
                );
            }
        }
    }
}
