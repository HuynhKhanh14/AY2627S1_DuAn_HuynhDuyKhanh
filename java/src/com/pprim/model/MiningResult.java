package com.pprim.model;

import java.util.Collections;
import java.util.List;

/**
 * Lop dong goi ket qua cua mot thuat toan khai thac tap muc hiem,
 * bao gom danh sach tap hiem, thoi gian thuc thi va bo nho su dung.
 */
public class MiningResult {

    /** Ten thuat toan da thuc thi (Branch-and-Bound, Apriori, FP-Growth). */
    private final String algorithmName;

    /** Danh sach cac tap muc hiem khai thac duoc. */
    private final List<Itemset> itemsets;

    /** Thoi gian thuc thi tinh bang mili-giay (ms). */
    private final double executionTimeMs;

    /** Luong bo nho uoc tinh da tieu thu tinh bang Megabyte (MB). */
    private final double memoryUsedMb;

    /**
     * Khoi tao ket qua cho mot lan chay khai thac tap hiem.
     *
     * @param algorithmName   Ten thuat toan thuc thi
     * @param itemsets        Danh sach tap hiem tim duoc
     * @param executionTimeMs Thoi gian thuc thi (ms)
     * @param memoryUsedMb    Bo nho tieu thu (MB)
     */
    public MiningResult(String algorithmName, List<Itemset> itemsets, double executionTimeMs, double memoryUsedMb) {
        // Step 1: Gan thong tin dinh danh thuat toan va danh sach ket qua chi doc
        this.algorithmName = algorithmName;
        this.itemsets = Collections.unmodifiableList(itemsets);
        // Step 2: Gan thong so hieu nang thoi gian va bo nho
        this.executionTimeMs = executionTimeMs;
        this.memoryUsedMb = memoryUsedMb;
    }

    /**
     * Lay ten thuat toan da thuc thi.
     *
     * @return Chuoi ten thuat toan
     */
    public String getAlgorithmName() {
        return algorithmName;
    }

    /**
     * Lay danh sach cac tap hiem tim thay.
     *
     * @return Danh sach Itemset khong the chinh sua
     */
    public List<Itemset> getItemsets() {
        return itemsets;
    }

    /**
     * Lay thoi gian thuc thi cua thuat toan tinh bang ms.
     *
     * @return Thoi gian thuc thi (ms)
     */
    public double getExecutionTimeMs() {
        return executionTimeMs;
    }

    /**
     * Lay bo nho su dung cua thuat toan tinh bang MB.
     *
     * @return Bo nho su dung (MB)
     */
    public double getMemoryUsedMb() {
        return memoryUsedMb;
    }
}
