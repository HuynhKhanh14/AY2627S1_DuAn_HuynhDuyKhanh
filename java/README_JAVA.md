# PPRIM-Explorer: Chương trình Java SE 25 Thuần (Server/Client Architecture)

**Đề tài:** Nghiên cứu và phát triển các giải pháp khai thác tập mục hiếm bảo toàn quyền riêng tư (*Research and Development of Solutions for Privacy-Preserving Rare Itemset Mining*)  
**Sinh viên thực hiện:** Huỳnh Duy Khánh (DA139)  
**Cán bộ hướng dẫn (GVHD):** ThS. Nguyễn Chí Thiện  

---

## 1. Tuân thủ yêu cầu kỹ thuật (Hướng dẫn số 1 - Mục III)
- **Môi trường:** Java SE 25 ([Oracle JDK 25](https://www.oracle.com/java/technologies/javase/jdk25-archive-downloads.html)).
- **Không dùng thư viện ngoài & Không dùng công cụ quản lý build:** 100% sử dụng thư viện chuẩn JDK (`java.util.*`, `java.io.*`, `java.lang.*`). Không Maven, không Gradle, không file `.jar` bên ngoài.
- **Tách biệt Server classes (thuật toán) & Client classes (thí nghiệm):**
  - **Server Classes:** Mỗi thuật toán và dịch vụ dữ liệu là một lớp riêng.
  - **Client Classes:** Mỗi kịch bản thí nghiệm là một lớp Client riêng gọi các Server classes và xuất CSV ra `data/output/`.
- **Chuẩn Documentation:** Toàn bộ thuộc tính (`attribute`) và phương thức (`method`) trong tất cả các lớp đều có Javadoc `/** ... */` đầy đủ mô tả chức năng, `@param`, `@return` và comment đánh dấu từng bước giải thuật (`// Step 1: ...`).

---

## 2. Cấu trúc các lớp Java

```text
java/src/com/pprim/
├── Main.java                                      # Menu CLI tương tác & điều phối thí nghiệm
├── model/
│   ├── Transaction.java                           # Model giao dịch
│   ├── Itemset.java                               # Model tập mục & Support
│   ├── Metrics.java                               # Model bộ chỉ số HF, MC, SE, Ghost, Distortion, Time, Mem
│   └── MiningResult.java                          # Model kết quả khai thác (Itemsets, Runtime, Memory)
├── io/
│   ├── DatasetReader.java                         # Server đọc đa định dạng (SPMF .txt & UCI .csv)
│   ├── ExperimentCsvWriter.java                   # Server ghi kết quả CSV & DB chuẩn SPMF
│   └── MemoryTracker.java                         # Server đo bộ nhớ JVM (MB)
├── mining/
│   ├── BranchAndBoundMiner.java                   # Server thuật toán Branch-and-Bound (Upper Bound + Pruning)
│   ├── AprioriMiner.java                          # Server thuật toán Apriori (Join & Prune)
│   └── FPGrowthMiner.java                         # Server thuật toán FP-Growth (Conditional Pattern Base + Tree)
├── sanitize/
│   └── PPRIMSanitizer.java                        # Server thuật toán ẩn dữ liệu (4 biến thể gồm Hybrid đề xuất)
└── client/
    ├── Experiment1MiningBenchmarkClient.java      # Client TN1: So sánh Runtime, Memory & Tính khớp nghiệm
    ├── Experiment2SanitizationCompareClient.java  # Client TN2: So sánh 4 chính sách ẩn (HF, MC, SE, Ghost, Dist)
    └── Experiment3SensitivitySweepClient.java     # Client TN3: Phân tích độ nhạy theo |S|
```

---

## 3. Hướng dẫn biên dịch và chạy bằng dòng lệnh

### Trên Windows (PowerShell)
```powershell
# Cách 1: Chạy bằng script có sẵn (mở menu tương tác CLI)
.\java\run.ps1

# Hoặc chạy toàn bộ 3 thí nghiệm và xuất CSV tự động:
.\java\run.ps1 --run-all

# Cách 2: Biên dịch và chạy thủ công bằng javac / java (tại thư mục gốc dự án)
New-Item -ItemType Directory -Force -Path java\bin
javac -d java\bin -sourcepath java\src java\src\com\pprim\Main.java java\src\com\pprim\client\*.java

# Mở menu tương tác CLI:
java -cp java\bin com.pprim.Main

# Hoặc chạy từng Client thí nghiệm độc lập:
java -cp java\bin com.pprim.client.Experiment1MiningBenchmarkClient
java -cp java\bin com.pprim.client.Experiment2SanitizationCompareClient
java -cp java\bin com.pprim.client.Experiment3SensitivitySweepClient
```

### Trên Linux / macOS (Bash)
```bash
# Chạy menu tương tác hoặc chạy toàn bộ thí nghiệm:
./java/run.sh
./java/run.sh --run-all

# Hoặc chạy từng thí nghiệm cụ thể bằng tham số:
./java/run.sh --exp 1
./java/run.sh --exp 2 --dataset data/input/retail_spmf_2k.txt --max-support 0.01 --sensitive 10
./java/run.sh --exp 3 --dataset data/input/retail_spmf_2k.txt --max-support 0.01
```

---

## 4. Kết quả xuất ra (`data/output/`)
Sau khi chạy `--run-all` (hoặc chọn mục `[4]` trong menu CLI), hệ thống tự động tạo các file CSV đầu ra:
1. `data/output/exp1_mining_benchmark.csv`
2. `data/output/exp2_sanitization_comparison.csv`
3. `data/output/exp3_sensitivity_sweep.csv`
4. `data/output/sanitized_<dataset>_hybrid_optimal.txt` (DB sau khử mẫn cảm chuẩn SPMF)

Các file CSV này là đầu vào trực tiếp cho bộ script Python trong thư mục `python/` để thống kê và vẽ biểu đồ cho Mục 7 báo cáo.
