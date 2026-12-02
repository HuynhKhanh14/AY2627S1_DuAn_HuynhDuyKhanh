package com.pprim.model;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

/**
 * Lop bieu dien mot tap muc (Itemset) kem thong tin tan so ho tro (Support).
 * <p>
 * Cac phan tu trong tap muc luon duoc sap xep theo thu tu tu vung de triet tieu
 * hoan vi trung lap trong qua trinh khai thac.
 * </p>
 */
public class Itemset implements Comparable<Itemset> {

    /** Danh sach cac ma mat hang da sap xep theo thu tu tu vung. */
    private final List<String> items;

    /** Tap hop cac ma mat hang phuc vu kiem tra bao ham nhanh O(1). */
    private final Set<String> itemSet;

    /** So luong giao dich chua tap muc nay (Support Count). */
    private int supportCount;

    /** Ty le ho tro (Support Ratio = supportCount / |D|). */
    private double supportRatio;

    /**
     * Khoi tao mot doi tuong Itemset voi danh sach phan tu va chi so Support.
     *
     * @param items        Tap hop cac ma mat hang tao thanh tap muc
     * @param supportCount So giao dich chua tap muc nay
     * @param supportRatio Ty le giao dich chua tap muc nay trong [0, 1]
     */
    public Itemset(Collection<String> items, int supportCount, double supportRatio) {
        // Step 1: Sao chep va sap xep cac phan tu theo thu tu tu vung chuan
        List<String> sorted = new ArrayList<>(items);
        Collections.sort(sorted);

        // Step 2: Gan cac thuoc tinh bat bien cho cau truc tap muc
        this.items = Collections.unmodifiableList(sorted);
        this.itemSet = Collections.unmodifiableSet(new HashSet<>(sorted));
        this.supportCount = supportCount;
        this.supportRatio = supportRatio;
    }

    /**
     * Lay danh sach cac ma mat hang da sap xep trong tap muc.
     *
     * @return Danh sach ma mat hang chi doc
     */
    public List<String> getItems() {
        return items;
    }

    /**
     * Lay tap hop (Set) cac ma mat hang trong tap muc.
     *
     * @return Tap hop ma mat hang chi doc
     */
    public Set<String> getItemSet() {
        return itemSet;
    }

    /**
     * Lay tan so xuat hien (Support Count) cua tap muc.
     *
     * @return So nguyen bieu dien so giao dich chua tap muc
     */
    public int getSupportCount() {
        return supportCount;
    }

    /**
     * Cap nhat tan so xuat hien (Support Count) cua tap muc.
     *
     * @param count Gia tri Support Count moi
     */
    public void setSupportCount(int count) {
        this.supportCount = count;
    }

    /**
     * Lay ty le ho tro (Support Ratio) cua tap muc.
     *
     * @return So thuc bieu dien ty le ho tro trong [0.0, 1.0]
     */
    public double getSupportRatio() {
        return supportRatio;
    }

    /**
     * Cap nhat ty le ho tro (Support Ratio) cua tap muc.
     *
     * @param ratio Gia tri Support Ratio moi
     */
    public void setSupportRatio(double ratio) {
        this.supportRatio = ratio;
    }

    /**
     * Lay do dai (so luong phan tu) cua tap muc.
     *
     * @return Kich thuoc |X| cua tap muc
     */
    public int size() {
        return items.size();
    }

    /**
     * Tao chuoi dinh danh duy nhat (signature) cua tap muc tu danh sach da sap xep.
     *
     * @return Chuoi cac ma mat hang ngan cach boi dau phay
     */
    public String getSignature() {
        return String.join(",", items);
    }

    /**
     * So sanh tinh bang nhau giua hai tap muc dua tren danh sach phan tu.
     *
     * @param o Doi tuong can so sanh
     * @return true neu hai tap muc chua cung tap phan tu, nguoc lai false
     */
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Itemset)) return false;
        Itemset itemset = (Itemset) o;
        return Objects.equals(items, itemset.items);
    }

    /**
     * Tinh ma bam (hashCode) cua tap muc dua tren danh sach phan tu da sap xep.
     *
     * @return Gia tri hashCode nguyen
     */
    @Override
    public int hashCode() {
        return Objects.hash(items);
    }

    /**
     * So sanh thu tu giua hai tap muc theo kich thuoc tang dan, sau do den Support tang dan.
     *
     * @param other Tap muc dich can so sanh
     * @return Gia tri am, khong hoac duong theo quy uoc Comparable
     */
    @Override
    public int compareTo(Itemset other) {
        // Step 1: Uu tien so sanh theo kich thuoc tap muc
        if (this.size() != other.size()) {
            return Integer.compare(this.size(), other.size());
        }
        // Step 2: Neu cung kich thuoc, uu tien tap co support nho hon len truoc
        if (this.supportCount != other.supportCount) {
            return Integer.compare(this.supportCount, other.supportCount);
        }
        // Step 3: Sap xep theo chuoi dinh danh tu vung de ket qua on dinh (deterministic)
        return this.getSignature().compareTo(other.getSignature());
    }

    /**
     * Chuyen doi thong tin tap muc thanh chuoi hien thi de doc tren dong lenh.
     *
     * @return Chuoi mo ta tap muc va chi so Support
     */
    @Override
    public String toString() {
        return "{" + String.join(", ", items) + "} (count=" + supportCount + ", supp=" + String.format("%.4f", supportRatio) + ")";
    }
}
