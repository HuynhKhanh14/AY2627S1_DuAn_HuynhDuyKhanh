# Python Phân tích & Vẽ biểu đồ Kết quả Thực nghiệm (`python/`)

Script `analyze_and_plot.py` đọc trực tiếp 3 tập tin CSV do chương trình Java SE 25 xuất ra tại `data/output/` để:
1. Thống kê các chỉ số trung bình (Runtime, Memory, HF, MC, SE, Ghost Rare, Distortion).
2. Xuất báo cáo tóm tắt số liệu vào `data/output/summary_statistics.txt`.
3. Tự động vẽ và lưu 4 biểu đồ độ phân giải 300 DPI vào `data/output/charts/` để chèn trực tiếp vào **Mục 7 (Experiment Results)** của báo cáo:
   - `fig1_mining_runtime_memory.png`
   - `fig2_sanitization_comparison.png`
   - `fig3_sensitivity_sweep.png`
   - `fig4_dataset_scalability.png`

## Cách chạy (PowerShell hoặc Terminal)

```powershell
# 1. Cài đặt các thư viện vẽ biểu đồ (chỉ dùng cho Python phân tích)
pip install -r python/requirements.txt

# 2. Chạy Java trước để sinh dữ liệu thực nghiệm mới nhất (nếu muốn đo trực tiếp trên máy bạn)
.\java\run.ps1 --run-all

# 3. Chạy Python phân tích và xuất 4 biểu đồ
python python/analyze_and_plot.py
```
