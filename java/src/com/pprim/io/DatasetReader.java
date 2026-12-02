package com.pprim.io;

import com.pprim.model.Transaction;

import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Lop dich vu (Server Class) doc va tien xu ly du lieu giao dich tu nhieu dinh dang.
 * <p>
 * Ho tro hai dinh dang chuan cho nghien cuu khai pha du lieu:
 * 1. Dinh dang SPMF (.txt): Moi dong la mot giao dich gom cac ma ID item cach nhau boi khoang trang.
 * 2. Dinh dang UCI Online Retail (.csv): Gom InvoiceNo, StockCode, Quantity... va tu dong loc don huy.
 * </p>
 */
public class DatasetReader {

    /**
     * Lop con dong goi du lieu giao dich va cac chi so thong ke mo ta cua tap du lieu.
     */
    public static class DatasetLoadResult {

        /** Ten tap tin hoac dinh danh bo du lieu. */
        private final String datasetName;

        /** Dinh dang du lieu da nhan dien (SPMF hoac CSV). */
        private final String format;

        /** Danh sach cac giao dich hop le sau tien xu ly. */
        private final List<Transaction> transactions;

        /** Tong so dong tho trong tap tin goc. */
        private final int rawLinesCount;

        /** So dong bi loai bo do khong hop le hoac don huy. */
        private final int filteredLinesCount;

        /** Tong so mat hang duy nhat (|I|). */
        private final int uniqueItemsCount;

        /** Do dai trung binh moi giao dich (Average Transaction Length). */
        private final double avgTransactionLength;

        /**
         * Khoi tao ket qua nap du lieu kem thong ke mo ta.
         *
         * @param datasetName          Ten tap du lieu
         * @param format               Dinh dang tap du lieu ("SPMF" hoac "CSV")
         * @param transactions         Danh sach giao dich hop le
         * @param rawLinesCount        Tong so dong doc duoc tu file
         * @param filteredLinesCount   So dong da loc bo
         * @param uniqueItemsCount     So luong mat hang phan biet
         * @param avgTransactionLength Do dai trung binh moi giao dich
         */
        public DatasetLoadResult(
            String datasetName,
            String format,
            List<Transaction> transactions,
            int rawLinesCount,
            int filteredLinesCount,
            int uniqueItemsCount,
            double avgTransactionLength
        ) {
            this.datasetName = datasetName;
            this.format = format;
            this.transactions = Collections.unmodifiableList(transactions);
            this.rawLinesCount = rawLinesCount;
            this.filteredLinesCount = filteredLinesCount;
            this.uniqueItemsCount = uniqueItemsCount;
            this.avgTransactionLength = avgTransactionLength;
        }

        /**
         * Lay ten tap du lieu.
         *
         * @return Ten tap du lieu
         */
        public String getDatasetName() {
            return datasetName;
        }

        /**
         * Lay dinh dang file da phat hien.
         *
         * @return "SPMF" hoac "CSV"
         */
        public String getFormat() {
            return format;
        }

        /**
         * Lay danh sach giao dich da tien xu ly.
         *
         * @return Danh sach Transaction chi doc
         */
        public List<Transaction> getTransactions() {
            return transactions;
        }

        /**
         * Lay tong so dong tho ban dau.
         *
         * @return So dong trong file goc
         */
        public int getRawLinesCount() {
            return rawLinesCount;
        }

        /**
         * Lay so dong bi loai bo khi tien xu ly.
         *
         * @return So dong bi loc bo
         */
        public int getFilteredLinesCount() {
            return filteredLinesCount;
        }

        /**
         * Lay tong so mat hang phan biet trong tap du lieu.
         *
         * @return Kich thuoc tap muc |I|
         */
        public int getUniqueItemsCount() {
            return uniqueItemsCount;
        }

        /**
         * Lay do dai trung binh cua moi giao dich.
         *
         * @return So mat hang trung binh tren moi giao dich
         */
        public double getAvgTransactionLength() {
            return avgTransactionLength;
        }
    }

    /**
     * Tu dong nhan dien dinh dang (SPMF .txt hoac UCI .csv) va nap du lieu giao dich.
     *
     * @param filePath Duong dan toi tap tin du lieu dau vao
     * @return Doi tuong DatasetLoadResult chua giao dich va thong ke mo ta
     * @throws IOException Neu khong the doc tap tin tai duong dan chi dinh
     */
    public static DatasetLoadResult loadAuto(String filePath) throws IOException {
        // Step 1: Trich xuat ten tap tin ngan gon de gan nhan cho bao cao
        String normalizedPath = filePath.replace("\\", "/");
        int lastSlash = normalizedPath.lastIndexOf('/');
        String datasetName = lastSlash >= 0 ? normalizedPath.substring(lastSlash + 1) : normalizedPath;

        // Step 2: Phan nhanh bo doc dua tren duoi mo rong .csv hay .txt/.spmf
        if (normalizedPath.toLowerCase().endsWith(".csv")) {
            return loadUciCsv(filePath, datasetName);
        }
        return loadSpmfText(filePath, datasetName);
    }

    /**
     * Doc tap tin benchmark chuan dinh dang SPMF (.txt).
     * <p>
     * Quy uoc SPMF: Moi dong dai dien cho 1 giao dich, cac item ID phan cach boi khoang trang.
     * Cac dong bat dau bang '#', '%', '@' (metadata SPMF) duoc bo qua.
     * </p>
     *
     * @param filePath    Duong dan toi tap tin SPMF
     * @param datasetName Ten dinh danh cua bo du lieu
     * @return Doi tuong DatasetLoadResult sau khi nap thanh cong
     * @throws IOException Neu xay ra loi doc file
     */
    public static DatasetLoadResult loadSpmfText(String filePath, String datasetName) throws IOException {
        // Step 1: Khoi tao danh sach giao dich va bien thong ke
        List<Transaction> transactions = new ArrayList<>();
        Set<String> uniqueItems = new HashSet<>();
        int rawLines = 0;
        int filteredLines = 0;
        int totalItemsInstances = 0;

        // Step 2: Doc tung dong tu file van ban bang BufferedReader
        try (BufferedReader br = new BufferedReader(new FileReader(filePath))) {
            String line;
            int txCounter = 1;
            while ((line = br.readLine()) != null) {
                rawLines++;
                String trimmed = line.trim();

                // Bo qua dong rong hoac dong metadata/comment cua SPMF
                if (trimmed.isEmpty() || trimmed.startsWith("#") || trimmed.startsWith("%") || trimmed.startsWith("@")) {
                    filteredLines++;
                    continue;
                }

                // Step 3: Tach cac ma item bang khoang trang (hoac dau ':') neu co utility suffix
                String mainPart = trimmed.contains(":") ? trimmed.split(":")[0].trim() : trimmed;
                String[] tokens = mainPart.split("\\s+");

                Set<String> itemSet = new HashSet<>();
                for (String token : tokens) {
                    if (token.isEmpty() || "-1".equals(token) || "-2".equals(token)) {
                        continue;
                    }
                    itemSet.add(token);
                    uniqueItems.add(token);
                }

                // Step 4: Chi them giao dich neu tap item khong rong
                if (!itemSet.isEmpty()) {
                    transactions.add(new Transaction("T" + txCounter, itemSet));
                    totalItemsInstances += itemSet.size();
                    txCounter++;
                } else {
                    filteredLines++;
                }
            }
        }

        // Step 5: Tinh do dai trung binh giao dich va tra ve ket qua tong hop
        double avgLen = transactions.isEmpty() ? 0.0 : Math.round(((double) totalItemsInstances / transactions.size()) * 100.0) / 100.0;
        return new DatasetLoadResult(datasetName, "SPMF", transactions, rawLines, filteredLines, uniqueItems.size(), avgLen);
    }

    /**
     * Doc va tien xu ly tap tin giao dich dang bang UCI Online Retail (.csv).
     * <p>
     * Quy tac lam sach:
     * - Loai bo don huy (InvoiceNo bat dau bang 'C' hoac 'c').
     * - Loai bo dong co Quantity <= 0.
     * - Loai bo dong thieu ma hang StockCode.
     * - Gom nhom cac mat hang theo tung InvoiceNo.
     * </p>
     *
     * @param filePath    Duong dan toi tap tin CSV
     * @param datasetName Ten dinh danh cua bo du lieu
     * @return Doi tuong DatasetLoadResult sau khi lam sach va gom nhom
     * @throws IOException Neu xay ra loi doc file
     */
    public static DatasetLoadResult loadUciCsv(String filePath, String datasetName) throws IOException {
        // Step 1: Khoi tao bang anh xa InvoiceNo -> Tap hop StockCode
        Map<String, Set<String>> txMap = new LinkedHashMap<>();
        Set<String> uniqueItems = new HashSet<>();
        int rawLines = 0;
        int filteredLines = 0;

        try (BufferedReader br = new BufferedReader(new FileReader(filePath))) {
            // Step 2: Doc dong tieu de (header) de xac dinh vi tri cot
            String headerLine = br.readLine();
            if (headerLine == null) {
                return new DatasetLoadResult(datasetName, "CSV", Collections.emptyList(), 0, 0, 0, 0.0);
            }

            String[] headers = headerLine.split(",");
            int invIdx = -1;
            int stockIdx = -1;
            int qtyIdx = -1;
            for (int i = 0; i < headers.length; i++) {
                String h = headers[i].trim().toLowerCase();
                if (h.contains("invoiceno") || "invoice".equals(h)) {
                    invIdx = i;
                } else if (h.contains("stockcode") || "itemcode".equals(h)) {
                    stockIdx = i;
                } else if (h.contains("quantity") || "qty".equals(h)) {
                    qtyIdx = i;
                }
            }

            // Du phong chi so cot mac dinh theo UCI Online Retail II
            if (invIdx == -1 || stockIdx == -1) {
                invIdx = 0;
                stockIdx = 1;
                qtyIdx = 3;
            }

            // Step 3: Duyet tung dong du lieu va ap dung quy tac lam sach
            String line;
            while ((line = br.readLine()) != null) {
                rawLines++;
                if (line.trim().isEmpty()) {
                    filteredLines++;
                    continue;
                }

                String[] tokens = line.split(",(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)");
                if (tokens.length <= Math.max(invIdx, stockIdx)) {
                    filteredLines++;
                    continue;
                }

                String invoice = tokens[invIdx].replace("\"", "").trim();
                String stock = tokens[stockIdx].replace("\"", "").trim();

                if (invoice.isEmpty() || stock.isEmpty() || "null".equalsIgnoreCase(stock) || "undefined".equalsIgnoreCase(stock)) {
                    filteredLines++;
                    continue;
                }
                if (invoice.startsWith("C") || invoice.startsWith("c")) {
                    filteredLines++;
                    continue;
                }

                if (qtyIdx != -1 && tokens.length > qtyIdx) {
                    try {
                        int qty = Integer.parseInt(tokens[qtyIdx].replace("\"", "").trim());
                        if (qty <= 0) {
                            filteredLines++;
                            continue;
                        }
                    } catch (NumberFormatException ignored) {
                        // Bo qua neu cot so luong khong phai so nguyen hop le
                    }
                }

                // Step 4: Gom mat hang vao giao dich theo ma hoa don
                txMap.computeIfAbsent(invoice, k -> new HashSet<>()).add(stock);
                uniqueItems.add(stock);
            }
        }

        // Step 5: Chuyen doi Map thanh danh sach Transaction va tinh do dai trung binh
        List<Transaction> transactions = new ArrayList<>();
        int totalItemsInstances = 0;
        for (Map.Entry<String, Set<String>> entry : txMap.entrySet()) {
            if (!entry.getValue().isEmpty()) {
                transactions.add(new Transaction(entry.getKey(), entry.getValue()));
                totalItemsInstances += entry.getValue().size();
            }
        }

        double avgLen = transactions.isEmpty() ? 0.0 : Math.round(((double) totalItemsInstances / transactions.size()) * 100.0) / 100.0;
        return new DatasetLoadResult(datasetName, "CSV", transactions, rawLines, filteredLines, uniqueItems.size(), avgLen);
    }
}
