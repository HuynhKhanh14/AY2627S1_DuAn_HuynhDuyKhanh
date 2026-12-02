package com.pprim.model;

/**
 * Lop luu tru day du bo chi so danh gia hieu nang cua giai thuat khu man cam PPRIM.
 * <p>
 * Bao gom cac chi so: Hiding Failure (HF), Misses Cost (MC), Side Effect (SE),
 * Ghost Rare Itemsets (tap hiem gia phat sinh), Data Distortion (%),
 * Thoi gian thuc thi (Runtime) va Bo nho su dung (Peak Memory MB).
 * </p>
 */
public class Metrics {

    /** Ten bien the chinh sach khu man cam (random, min_cost, max_coverage, hybrid_optimal). */
    private final String variant;

    /** Nguong ho tro toi da MaxSupport da ap dung trong thi nghiem. */
    private final double maxSupport;

    /** Chi so Hiding Failure (%): Ty le tap nhay cam chua an duoc thanh cong. */
    private final double hf;

    /** Chi so Misses Cost (MC): So luong giao dich trong DB bi sua doi. */
    private final int mc;

    /** Chi so Side Effect (SE): So luong tap hiem khong nhay cam bi mat di sau khu man cam. */
    private final int se;

    /** So luong tap hiem gia (Ghost Rare Itemsets) moi sinh ra do tap pho bien bi tut support. */
    private final int ghostRareCount;

    /** Ty le bien dang du lieu (%): (So item bi xoa / Tong so item ban dau) * 100. */
    private final double distortionPercent;

    /** Tong so mat hang da bi xoa khoi co so du lieu. */
    private final int deletedItemsCount;

    /** Thoi gian thuc thi giai thuat khu man cam tinh bang giay (s). */
    private final double runtimeSeconds;

    /** Luong bo nho RAM uoc tinh su dung trong qua trinh thuc thi (MB). */
    private final double memoryUsedMb;

    /** Tong so tap nhay cam can che giau ban dau. */
    private final int totalSensitive;

    /** So tap nhay cam da duoc che giau thanh cong. */
    private final int hiddenSensitive;

    /**
     * Khoi tao day du doi tuong Metrics cho mot lan chay khu man cam.
     *
     * @param variant           Ten bien the khu man cam
     * @param maxSupport        Nguong ho tro toi da MaxSupport
     * @param hf                Ty le Hiding Failure (%)
     * @param mc                So giao dich bi sua doi (Misses Cost)
     * @param se                So tap hiem lanh tinh bi mat (Side Effect)
     * @param ghostRareCount    So tap hiem gia moi phat sinh
     * @param distortionPercent Ty le bien dang du lieu (%)
     * @param deletedItemsCount Tong so item da xoa
     * @param runtimeSeconds    Thoi gian thuc thi (giay)
     * @param memoryUsedMb      Bo nho su dung (MB)
     * @param totalSensitive    Tong so tap nhay cam dau vao
     * @param hiddenSensitive   So tap nhay cam da an thanh cong
     */
    public Metrics(
        String variant,
        double maxSupport,
        double hf,
        int mc,
        int se,
        int ghostRareCount,
        double distortionPercent,
        int deletedItemsCount,
        double runtimeSeconds,
        double memoryUsedMb,
        int totalSensitive,
        int hiddenSensitive
    ) {
        // Step 1: Gan cac thong so cau hinh va chi so bao mat
        this.variant = variant;
        this.maxSupport = maxSupport;
        this.hf = hf;
        this.mc = mc;
        this.se = se;
        this.ghostRareCount = ghostRareCount;
        this.distortionPercent = distortionPercent;
        this.deletedItemsCount = deletedItemsCount;

        // Step 2: Gan cac thong so hieu nang he thong va thong ke tap nhay cam
        this.runtimeSeconds = runtimeSeconds;
        this.memoryUsedMb = memoryUsedMb;
        this.totalSensitive = totalSensitive;
        this.hiddenSensitive = hiddenSensitive;
    }

    /**
     * Lay ten bien the thuat toan khu man cam.
     *
     * @return Chuoi dinh danh bien the
     */
    public String getVariant() {
        return variant;
    }

    /**
     * Lay nguong ho tro toi da MaxSupport.
     *
     * @return Gia tri MaxSupport trong (0, 1]
     */
    public double getMaxSupport() {
        return maxSupport;
    }

    /**
     * Lay chi so Hiding Failure (%).
     *
     * @return Ty le phan tram tap nhay cam con sot lai
     */
    public double getHf() {
        return hf;
    }

    /**
     * Lay chi so Misses Cost (so giao dich bi sua doi).
     *
     * @return So luong giao dich da bi chinh sua
     */
    public int getMc() {
        return mc;
    }

    /**
     * Lay chi so Side Effect (so tap hiem lanh tinh bi mat).
     *
     * @return So luong tap hiem khong nhay cam bi mat
     */
    public int getSe() {
        return se;
    }

    /**
     * Lay so luong tap hiem gia (Ghost Rare Itemsets) phat sinh sau khu man cam.
     *
     * @return So luong tap hiem gia moi xuat hien
     */
    public int getGhostRareCount() {
        return ghostRareCount;
    }

    /**
     * Lay ty le bien dang du lieu (% item bi xoa tren tong so item ban dau).
     *
     * @return Ty le phan tram bien dang du lieu
     */
    public double getDistortionPercent() {
        return distortionPercent;
    }

    /**
     * Lay tong so item da bi xoa khoi DB.
     *
     * @return So luong item da xoa
     */
    public int getDeletedItemsCount() {
        return deletedItemsCount;
    }

    /**
     * Lay thoi gian thuc thi tinh bang giay.
     *
     * @return Thoi gian thuc thi (giay)
     */
    public double getRuntimeSeconds() {
        return runtimeSeconds;
    }

    /**
     * Lay luong bo nho su dung tinh bang Megabyte (MB).
     *
     * @return Bo nho su dung (MB)
     */
    public double getMemoryUsedMb() {
        return memoryUsedMb;
    }

    /**
     * Lay tong so tap nhay cam ban dau.
     *
     * @return Tong so tap nhay cam
     */
    public int getTotalSensitive() {
        return totalSensitive;
    }

    /**
     * Lay so tap nhay cam da che giau thanh cong.
     *
     * @return So tap nhay cam da an
     */
    public int getHiddenSensitive() {
        return hiddenSensitive;
    }

    /**
     * Dinh dang chuoi tom tat cac chi so danh gia cho giao dien dong lenh.
     *
     * @return Chuoi thong ke chi so HF, MC, SE, Ghost, Distortion, Runtime va Memory
     */
    @Override
    public String toString() {
        return String.format(
            "[%s] HF=%.2f%%, MC=%d, SE=%d, Ghost=%d, Dist=%.2f%%, Time=%.4fs, Mem=%.2fMB (Hidden: %d/%d)",
            variant, hf, mc, se, ghostRareCount, distortionPercent, runtimeSeconds, memoryUsedMb, hiddenSensitive, totalSensitive
        );
    }
}
