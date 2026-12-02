# Dữ liệu Đầu vào Thực nghiệm (`data/input/`)

Thư mục này chứa các tập dữ liệu chuẩn phục vụ đánh giá hiệu năng thuật toán Java SE 25 và đối chứng đa đặc trưng (dữ liệu thưa vs dữ liệu dày):

| Tập tin | Định dạng | Số giao dịch (`|D|`) | Số mặt hàng (`|I|`) | Độ dài TB | Đặc trưng |
|---|---|---|---|---|---|
| `public/data/online_retail_sample.csv` | UCI CSV | 316 (từ 999 dòng) | 50 | ~3.1 | Dữ liệu giao dịch bán lẻ thực tế UCI Online Retail II |
| `data/input/retail_spmf_2k.txt` | SPMF `.txt` | 2,000 | 120 | ~5.0 | Dữ liệu thưa mô phỏng phân phối Zipf chuẩn SPMF |
| `data/input/dense_spmf_1k.txt` | SPMF `.txt` | 1,000 | 35 | ~11.0 | Dữ liệu mật độ cao (tương đồng đặc trưng Mushroom/Chess) |

## Cách bổ sung các tập dữ liệu chuẩn cỡ lớn trực tiếp từ SPMF
Để kiểm thử ở quy mô hàng chục nghìn giao dịch theo yêu cầu Mục 6 của báo cáo:
1. Truy cập trang kho dữ liệu chuẩn SPMF: `https://www.philippe-fournier-viger.com/spmf/index.php?link=datasets.php`
2. Tải về các file `.txt` phổ biến như:
   - `retail.txt` (88,162 giao dịch, dữ liệu thưa)
   - `mushroom.txt` (8,124 giao dịch, dữ liệu dày)
   - `chess.txt` (3,196 giao dịch, dữ liệu rất dày)
   - `kosarak.txt` (990,000 giao dịch, quy mô cực lớn)
3. Đặt file vào thư mục `data/input/` và truyền trực tiếp vào CLI Java:
   ```bash
   java -cp java/bin com.pprim.Main --exp 1 --dataset data/input/mushroom.txt
   java -cp java/bin com.pprim.Main --exp 2 --dataset data/input/retail.txt --max-support 0.005 --sensitive 15
   ```
