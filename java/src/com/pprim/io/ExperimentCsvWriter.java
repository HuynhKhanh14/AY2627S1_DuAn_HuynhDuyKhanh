package com.pprim.io;

import com.pprim.model.Transaction;

import java.io.BufferedWriter;
import java.io.File;
import java.io.FileWriter;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Lop dich vu (Server Class) ghi du lieu ket qua thuc nghiem ra tep tin CSV va SPMF.
 * <p>
 * Cac file CSV xuat ra duoc dung lam dau vao cho bo script Python phan tich va ve bieu do.
 * </p>
 */
public class ExperimentCsvWriter {

    /**
     * Dam bao thu muc dich ton tai truoc khi ghi tap tin ket qua.
     *
     * @param filePath Duong dan tap tin dau ra
     */
    private static void ensureParentDirectory(String filePath) {
        // Step 1: Lay thu muc cha cua file dau ra
        File file = new File(filePath);
        File parent = file.getParentFile();

        // Step 2: Tao thu muc neu chua ton tai
        if (parent != null && !parent.exists()) {
            parent.mkdirs();
        }
    }

    /**
     * Ghi danh sach cac dong CSV (gom header va cac ban ghi) ra tap tin.
     *
     * @param filePath Duong dan tap tin CSV dau ra
     * @param header   Dong tieu de cac cot CSV
     * @param rows     Danh sach cac dong du lieu CSV
     * @throws IOException Neu xay ra loi ghi tep
     */
    public static void writeCsv(String filePath, String header, List<String> rows) throws IOException {
        // Step 1: Tao thu muc cha neu can
        ensureParentDirectory(filePath);

        // Step 2: Mo luong ghi BufferedWriter va xuat tieu de + tung dong du lieu
        try (BufferedWriter bw = new BufferedWriter(new FileWriter(filePath))) {
            bw.write(header);
            bw.newLine();
            for (String row : rows) {
                bw.write(row);
                bw.newLine();
            }
        }
    }

    /**
     * Xuat co so du lieu giao dich da khu man cam ra dinh dang chuan SPMF (.txt).
     *
     * @param filePath     Duong dan tap tin .txt dau ra
     * @param transactions Danh sach giao dich sau khi khu man cam
     * @throws IOException Neu xay ra loi ghi tep
     */
    public static void writeSanitizedSpmf(String filePath, List<Transaction> transactions) throws IOException {
        // Step 1: Tao thu muc cha neu can
        ensureParentDirectory(filePath);

        // Step 2: Ghi tung giao dich thanh mot dong voi cac item cach nhau boi khoang trang
        try (BufferedWriter bw = new BufferedWriter(new FileWriter(filePath))) {
            for (Transaction tx : transactions) {
                if (tx.getItems().isEmpty()) {
                    continue;
                }
                List<String> sortedItems = new ArrayList<>(tx.getItems());
                Collections.sort(sortedItems);
                bw.write(String.join(" ", sortedItems));
                bw.newLine();
            }
        }
    }
}
