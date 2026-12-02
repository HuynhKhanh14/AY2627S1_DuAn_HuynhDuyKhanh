# ĐỒ ÁN: PPRIM-Explorer — Nghiên cứu & Phát triển Các Giải pháp Khai thác Tập mục Hiếm Bảo toàn Quyền riêng tư

**Tiếng Anh:** *Research and Development of Solutions for Privacy-Preserving Rare Itemset Mining*  
**Sinh viên thực hiện:** Huỳnh Duy Khánh — Lớp / MSSV: DA139  
**Giảng viên hướng dẫn (GVHD):** ThS. Nguyễn Chí Thiện  
**Ngôn ngữ lõi:** Pure Java SE 25 (Server/Client Architecture, 0 thư viện ngoài) & Python 3 (Phân tích, vẽ biểu đồ)  
**Giao diện minh họa bổ sung:** Full-Stack Web App (Express.js + React + Docker)

---

## 1. Cấu trúc Toàn bộ Dự án (Phù hợp Hướng dẫn số 1)

```text
.
├── java/                              # [TRỌNG TÂM] Chương trình Java SE 25 thuần (0 thư viện ngoài)
│   ├── src/com/pprim/
│   │   ├── Main.java                  # Menu CLI tương tác & batch runner (--run-all)
│   │   ├── model/                     # Transaction, Itemset, Metrics, MiningResult
│   │   ├── io/                        # Server đọc SPMF/CSV, ghi CSV output, đo Memory (MB)
│   │   ├── mining/                    # Server thuật toán: BranchAndBound, Apriori, FPGrowth
│   │   ├── sanitize/                  # Server ẩn dữ liệu: Random, Min-Cost, Max-Coverage, Hybrid (đề xuất)
│   │   └── client/                    # 3 Client thí nghiệm độc lập gọi các Server classes
│   ├── run.sh / run.ps1               # Script biên dịch & chạy nhanh (Linux/macOS & Windows)
│   └── README_JAVA.md                 # Hướng dẫn chi tiết biên dịch & sử dụng Java SE 25
│
├── data/
│   ├── input/                         # Tập dữ liệu đầu vào chuẩn SPMF (.txt) & hướng dẫn tải thêm
│   │   ├── retail_spmf_2k.txt         # 2,000 giao dịch thưa chuẩn SPMF
│   │   ├── dense_spmf_1k.txt          # 1,000 giao dịch dày chuẩn SPMF
│   │   └── README_DATA.md
│   └── output/                        # Dữ liệu kết quả thực nghiệm (CSV, DB đã ẩn, biểu đồ)
│       ├── exp1_mining_benchmark.csv
│       ├── exp2_sanitization_comparison.csv
│       ├── exp3_sensitivity_sweep.csv
│       └── charts/                    # Nơi Python xuất 4 biểu đồ PNG 300 DPI cho báo cáo
│
├── python/                            # Code Python phân tích thống kê & vẽ hình cho Mục 7 Báo cáo
│   ├── analyze_and_plot.py
│   ├── requirements.txt
│   └── README_PYTHON.md
│
├── report/                            # Khung Báo cáo chuẩn 8 mục (Markdown & LaTeX)
│   ├── BAO_CAO_CHUAN_8_MUC.md
│   └── main.tex
│
├── public/data/online_retail_sample.csv # Tập dữ liệu mẫu UCI Online Retail II
├── src/ & server/                     # Ứng dụng Web trực quan hóa (tùy chọn bổ sung)
├── scripts/                           # Script kiểm chứng & sinh dữ liệu benchmark
└── docker-compose.yml / Dockerfile    # Cấu hình Docker cho Web App
```

---

## 2. Tuân thủ yêu cầu kỹ thuật của Giảng viên
1. **100% Thuần thuật toán (Zero External Mining Libraries):**
   - Toàn bộ các thuật toán trong `java/` và `src/lib/algorithms.ts` đều tự cài đặt từ đầu:
     - **Khai thác tập hiếm:** `BranchAndBoundMiner` (Upper Bound pruning), `AprioriMiner` (Level-wise Join), `FPGrowthMiner` (FP-Tree + Conditional Pattern Base + Conditional FP-Tree).
     - **Khử mẫn cảm (PPRIM):** `Random Victim`, `Min-Cost Victim`, `Max-Coverage Victim`, và giải pháp đề xuất **Hybrid Optimal** (sắp xếp ưu tiên giao dịch ít rủi ro + hàm điểm đa mục tiêu).
     - **Chỉ số đo đạc:** $HF$ (%), $MC$, $SE$, *Ghost Rare Itemsets*, *Data Distortion* (%), *Runtime* (ms/s), *Memory* (MB).
2. **Kiến trúc Server/Client & Javadoc chuẩn trên Java SE 25:**
   - Tách riêng Server classes (`mining`, `sanitize`, `io`) và Client classes (`client/Experiment1..3`).
   - Đầy đủ Javadoc (`/** ... */`, `@param`, `@return`) trên từng thuộc tính & phương thức kèm comment từng bước giải thuật.
   - Không dùng Maven, Gradle hay file `.jar` ngoài.

---

## 3. Hướng dẫn Chạy Nhanh

### Bước A: Chạy Chương trình Java SE 25 (Sinh dữ liệu thực nghiệm vào `data/output/`)
Trên **Windows (PowerShell)**:
```powershell
.\java\run.ps1 --run-all
```
Hoặc chạy menu tương tác dòng lệnh:
```powershell
.\java\run.ps1
```
Trên **Linux / macOS**:
```bash
./java/run.sh --run-all
```

### Bước B: Chạy Python Phân tích & Vẽ Biểu đồ (Cho Mục 7 Báo cáo)
```bash
pip install -r python/requirements.txt
python python/analyze_and_plot.py
```
Kết quả 4 biểu đồ 300 DPI được lưu tại `data/output/charts/` cùng file `data/output/summary_statistics.txt`.

### Bước C: Chạy Giao diện Web Trực quan (Tùy chọn minh họa)
```bash
npm install
npm run dev
# Truy cập http://localhost:3000
```
Hoặc kiểm chứng nhanh bằng CLI Node:
```bash
npm run benchmark
```
