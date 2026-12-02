package com.pprim.model;

import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Lop dai dien cho mot giao dich (Transaction) trong co so du lieu giao dich.
 * <p>
 * Thuoc tang Model cua kien truc Server/Client thuan Java SE 25,
 * khong su dung bat ky thu vien ben ngoai nao.
 * </p>
 */
public class Transaction {

    /** Dinh danh duy nhat cua giao dich (vi du: InvoiceNo hoac TID). */
    private final String id;

    /** Tap hop cac ma mat hang duy nhat xuat hien trong giao dich. */
    private final Set<String> items;

    /**
     * Khoi tao mot giao dich tu danh sach (List) cac ma mat hang.
     *
     * @param id        Dinh danh duy nhat cua giao dich
     * @param itemsList Danh sach cac ma mat hang thuoc giao dich
     */
    public Transaction(String id, List<String> itemsList) {
        // Step 1: Gan dinh danh giao dich
        this.id = id;
        // Step 2: Khoi tao tap hop HashSet de dam bao tinh duy nhat va tra cuu O(1)
        this.items = new HashSet<>(itemsList);
    }

    /**
     * Khoi tao mot giao dich tu tap hop (Set) cac ma mat hang.
     *
     * @param id       Dinh danh duy nhat cua giao dich
     * @param itemsSet Tap hop cac ma mat hang thuoc giao dich
     */
    public Transaction(String id, Set<String> itemsSet) {
        // Step 1: Gan dinh danh giao dich
        this.id = id;
        // Step 2: Sao chep tap hop dau vao de tranh tham chieu ngoai
        this.items = new HashSet<>(itemsSet);
    }

    /**
     * Lay dinh danh cua giao dich.
     *
     * @return Chuoi dinh danh giao dich
     */
    public String getId() {
        return id;
    }

    /**
     * Lay tap hop cac mat hang trong giao dich o che do chi doc.
     *
     * @return Tap hop khong the chinh sua chua cac ma mat hang
     */
    public Set<String> getItems() {
        return Collections.unmodifiableSet(items);
    }

    /**
     * Lay so luong mat hang hien co trong giao dich.
     *
     * @return So luong mat hang trong giao dich
     */
    public int size() {
        return items.size();
    }

    /**
     * Kiem tra xem giao dich hien tai co chua toan bo mot tap muc cho truoc hay khong.
     *
     * @param itemset Tap hop cac ma mat hang can kiem tra
     * @return true neu giao dich chua tat ca phan tu cua itemset, nguoc lai false
     */
    public boolean containsItemset(Set<String> itemset) {
        // Step 1: Su dung ham containsAll cua HashSet de kiem tra bao ham tap hop
        return items.containsAll(itemset);
    }

    /**
     * Kiem tra xem giao dich co chua mot mat hang cu the hay khong.
     *
     * @param item Ma mat hang can kiem tra
     * @return true neu mat hang co mat trong giao dich, nguoc lai false
     */
    public boolean containsItem(String item) {
        return items.contains(item);
    }

    /**
     * Loai bo mot mat hang khoi giao dich (phuc vu giai thuat khu man cam).
     *
     * @param item Ma mat hang can loai bo
     * @return true neu mat hang ton tai va da bi xoa, nguoc lai false
     */
    public boolean removeItem(String item) {
        return items.remove(item);
    }

    /**
     * Tao mot ban sao doc lap (deep copy) cua giao dich hien tai.
     *
     * @return Doi tuong Transaction moi co cung du lieu nhung doc lap ve bo nho
     */
    public Transaction copy() {
        // Step 1: Khoi tao giao dich moi voi ban sao tap hop mat hang
        return new Transaction(this.id, new HashSet<>(this.items));
    }
}
