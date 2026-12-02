package com.pprim;

import com.pprim.client.Experiment1MiningBenchmarkClient;
import com.pprim.client.Experiment2SanitizationCompareClient;
import com.pprim.client.Experiment3SensitivitySweepClient;

import java.util.Scanner;

/**
 * Chuong trinh dieu phoi dong lenh (CLI Entry Point) cho he thong PPRIM-Explorer (Java SE 25).
 * <p>
 * Ket noi va dieu phoi 3 Client thi nghiem doc lap:
 * - {@link Experiment1MiningBenchmarkClient}: So sanh hieu nang 3 thuat toan khai thac tap hiem.
 * - {@link Experiment2SanitizationCompareClient}: So sanh 4 chinh sach khu man cam bao toan rieng tư.
 * - {@link Experiment3SensitivitySweepClient}: Khao sat do nhay theo so luong tap nhay cam.
 * </p>
 */
public class Main {

    /**
     * Diem vao chinh cua ung dung dong lenh Java SE 25.
     *
     * @param args Tham so dong lenh (--run-all, --exp 1|2|3, --dataset <path>, --max-support <val>, --sensitive <n>)
     */
    public static void main(String[] args) {
        // Step 1: In tieu de he thong va thong tin do an
        printBanner();

        // Step 2: Phan tich tham so dong lenh neu nguoi dung truyen flags
        String expMode = null;
        String customDataset = null;
        double maxSupport = 0.01;
        int sensitiveCount = 10;

        for (int i = 0; i < args.length; i++) {
            if ("--run-all".equals(args[i])) {
                expMode = "all";
            } else if ("--exp".equals(args[i]) && i + 1 < args.length) {
                expMode = args[++i];
            } else if ("--dataset".equals(args[i]) && i + 1 < args.length) {
                customDataset = args[++i];
            } else if ("--max-support".equals(args[i]) && i + 1 < args.length) {
                maxSupport = Double.parseDouble(args[++i]);
            } else if ("--sensitive".equals(args[i]) && i + 1 < args.length) {
                sensitiveCount = Integer.parseInt(args[++i]);
            }
        }

        // Step 3: Neu co co --exp hoac --run-all thi thuc thi thang khong can menu tuong tac
        if (expMode != null) {
            executeExperimentChoice(expMode, customDataset, maxSupport, sensitiveCount);
            return;
        }

        // Step 4: Nguoc lai, mo giao dien menu tuong tac dong lenh bang Scanner
        runInteractiveMenu(customDataset, maxSupport, sensitiveCount);
    }

    /**
     * Hien thi thong tin gioi thieu he thong va kien truc Server/Client thuan Java SE 25.
     */
    private static void printBanner() {
        System.out.println("========================================================================================");
        System.out.println("  PPRIM-Explorer: Nghien cuu & Phat trien Giai phap Khai thac Tap Hiem Bao toan Rieng tu");
        System.out.println("  Sinh vien: Huynh Duy Khanh (DA139) | GVHD: ThS. Nguyen Chi Thien");
        System.out.println("  Java SE 25 Pure CLI Engine (Zero External Libraries - Server/Client Architecture)");
        System.out.println("========================================================================================");
    }

    /**
     * Chay menu tuong tac dong lenh cho phep nguoi dung chon tung thi nghiem.
     *
     * @param defaultDataset  Duong dan tap du lieu tuy chon (neu co)
     * @param defaultMaxSupp  Nguong ho tro toi da mac dinh
     * @param defaultSensCnt  So tap nhay cam mac dinh
     */
    private static void runInteractiveMenu(String defaultDataset, double defaultMaxSupp, int defaultSensCnt) {
        // Step 1: Khoi tao Scanner doc lua chon tu ban phim (System.in)
        Scanner scanner = new Scanner(System.in);
        while (true) {
            System.out.println("\n--- MENU DIEU KHIEN THI NGHIEM (CLI) ---");
            System.out.println("  [1] Chay Thi nghiem 1: So sanh thuat toan khai thac (Branch-and-Bound, Apriori, FP-Growth)");
            System.out.println("  [2] Chay Thi nghiem 2: So sanh 4 bien the khu man cam (Random, Min-Cost, Max-Cov, Hybrid)");
            System.out.println("  [3] Chay Thi nghiem 3: Phan tich do nhay theo so luong tap nhay cam |S|");
            System.out.println("  [4] Chay TOAN BO 3 thi nghiem va xuat day du CSV vao data/output/");
            System.out.println("  [0] Thoat chuong trinh");
            System.out.print("Nhap lua chon cua ban (0-4): ");

            if (!scanner.hasNextLine()) {
                break;
            }
            String input = scanner.nextLine().trim();

            // Step 2: Dieu huong lua chon toi Client thi nghiem tuong ung
            if ("0".equals(input)) {
                System.out.println("Da thoat chuong trinh PPRIM-Explorer CLI.");
                break;
            } else if ("1".equals(input)) {
                executeExperimentChoice("1", defaultDataset, defaultMaxSupp, defaultSensCnt);
            } else if ("2".equals(input)) {
                executeExperimentChoice("2", defaultDataset, defaultMaxSupp, defaultSensCnt);
            } else if ("3".equals(input)) {
                executeExperimentChoice("3", defaultDataset, defaultMaxSupp, defaultSensCnt);
            } else if ("4".equals(input)) {
                executeExperimentChoice("all", defaultDataset, defaultMaxSupp, defaultSensCnt);
            } else {
                System.out.println("Lua chon khong hop le. Vui long nhap so tu 0 den 4.");
            }
        }
    }

    /**
     * Goi thuc thi Client thi nghiem tuong ung theo ma che do.
     *
     * @param mode           Ma thi nghiem ("1", "2", "3", hoac "all")
     * @param customDataset  Duong dan tap du lieu tuy chon (co the null)
     * @param maxSupport     Nguong ho tro toi da
     * @param sensitiveCount So tap nhay cam cho Thi nghiem 2
     */
    private static void executeExperimentChoice(String mode, String customDataset, double maxSupport, int sensitiveCount) {
        // Step 1: Chay Thi nghiem 1 neu duoc chon
        if ("1".equals(mode) || "all".equalsIgnoreCase(mode)) {
            new Experiment1MiningBenchmarkClient().run(customDataset);
        }
        // Step 2: Chay Thi nghiem 2 neu duoc chon
        if ("2".equals(mode) || "all".equalsIgnoreCase(mode)) {
            new Experiment2SanitizationCompareClient(maxSupport, sensitiveCount).run(customDataset);
        }
        // Step 3: Chay Thi nghiem 3 neu duoc chon
        if ("3".equals(mode) || "all".equalsIgnoreCase(mode)) {
            new Experiment3SensitivitySweepClient(maxSupport).run(customDataset);
        }
    }
}
