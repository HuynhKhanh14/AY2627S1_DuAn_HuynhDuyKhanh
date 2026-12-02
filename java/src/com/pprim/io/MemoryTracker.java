package com.pprim.io;

/**
 * Lop tien ich (Server Utility) do luong luong bo nho RAM su dung cua JVM.
 * <p>
 * Su dung lop chuan {@code java.lang.Runtime} trong Java SE 25,
 * khong phu thuoc bat ky thu vien profiler ben ngoai nao.
 * </p>
 */
public class MemoryTracker {

    /** Hang so quy doi tu Byte sang Megabyte (1024 * 1024). */
    private static final double BYTES_PER_MB = 1024.0 * 1024.0;

    /** Luong bo nho Heap da cap phat truoc khi bat dau thuat toan (Byte). */
    private long baselineBytes;

    /** Dinh muc bo nho Heap cao nhat ghi nhan duoc sau khi ket thuc (Byte). */
    private long peakBytes;

    /**
     * Khoi tao MemoryTracker va ghi nhan moc bo nho ban dau.
     */
    public MemoryTracker() {
        this.baselineBytes = 0L;
        this.peakBytes = 0L;
    }

    /**
     * Bat dau phien do bo nho bang cach on dinh Heap va ghi nhan muc nen.
     */
    public void start() {
        // Step 1: Lay doi tuong Runtime cua JVM hien hanh
        Runtime runtime = Runtime.getRuntime();

        // Step 2: Goi gc nhe de giam nhieu tu rac bo nho cua phien chay truoc
        runtime.gc();

        // Step 3: Tinh va luu moc bo nho dang su dung (totalMemory - freeMemory)
        this.baselineBytes = runtime.totalMemory() - runtime.freeMemory();
        this.peakBytes = this.baselineBytes;
    }

    /**
     * Lay mau bo nho hien tai va cap nhat nguong dinh neu vuot muc truoc do.
     */
    public void sample() {
        // Step 1: Lay dung luong bo nho dang su dung tai thoi diem kiem tra
        Runtime runtime = Runtime.getRuntime();
        long currentUsed = runtime.totalMemory() - runtime.freeMemory();

        // Step 2: Cap nhat muc dinh bo nho neu gia tri hien tai lon hon
        if (currentUsed > this.peakBytes) {
            this.peakBytes = currentUsed;
        }
    }

    /**
     * Ket thuc phien do va tra ve luong bo nho da su dung tinh bang Megabyte (MB).
     *
     * @return Luong bo nho su dung tinh bang MB (toi thieu 0.01 MB de tranh gia tri am)
     */
    public double stopAndGetUsedMb() {
        // Step 1: Cap nhat lan lay mau cuoi cung ngay khi thuat toan ket thuc
        sample();

        // Step 2: Tinh phan bo nho tang them hoac tong bo nho hien hanh theo MB
        long deltaBytes = Math.max(0L, this.peakBytes - this.baselineBytes);
        double deltaMb = deltaBytes / BYTES_PER_MB;

        // Step 3: Neu GC giai phong giua chung khien delta qua nho, dung tong heap dang su dung
        if (deltaMb < 0.01) {
            double totalUsedMb = this.peakBytes / BYTES_PER_MB;
            return Math.round(totalUsedMb * 100.0) / 100.0;
        }
        return Math.round(deltaMb * 100.0) / 100.0;
    }
}
