<div align="center">

TỔNG LIÊN ĐOÀN LAO ĐỘNG VIỆT NAM  
**TRƯỜNG ĐẠI HỌC TÔN ĐỨC THẮNG**  
**KHOA CÔNG NGHỆ THÔNG TIN**  

---

**HUỲNH DUY KHÁNH – 52300036**

# NGHIÊN CỨU VÀ PHÁT TRIỂN CÁC GIẢI PHÁP KHAI THÁC TẬP MỤC HIẾM BẢO TOÀN QUYỀN RIÊNG TƯ

*(Research and Development of Solutions for Privacy-Preserving Rare Itemset Mining)*

**BÁO CÁO MÔN HỌC / ĐỒ ÁN CÔNG NGHỆ THÔNG TIN**

**Người hướng dẫn:** TS. Nguyễn Chí Thiện  
**Thành phố Hồ Chí Minh, năm 2026**

</div>

---

## LỜI CẢM ƠN

Em xin chân thành cảm ơn **TS. Nguyễn Chí Thiện** đã hướng dẫn, định hướng và hỗ trợ em trong suốt quá trình nghiên cứu và triển khai đề tài *"Nghiên cứu và phát triển các giải pháp khai thác tập mục hiếm bảo toàn quyền riêng tư"*. Những góp ý quý báu của Thầy đã giúp em hiểu sâu hơn về bài toán bảo vệ quyền riêng tư trong khai phá dữ liệu, cách phân tích đánh đổi giữa mức độ che giấu và tổn thất tri thức, cũng như phương pháp thiết kế thực nghiệm khoa học.

Em cũng xin gửi lời cảm ơn đến quý Thầy, Cô Khoa Công nghệ Thông tin, Trường Đại học Tôn Đức Thắng đã trang bị kiến thức nền tảng vững chắc để em hoàn thành đồ án này. Do kiến thức và thời gian có hạn, báo cáo khó tránh khỏi những thiếu sót; em rất mong nhận được ý kiến đóng góp từ Thầy để sản phẩm ngày càng hoàn thiện hơn.

<div align="right">

*TP. Hồ Chí Minh, ngày 25 tháng 11 năm 2026*  
**Tác giả**  
*(Ký tên và ghi rõ họ tên)*  

**Huỳnh Duy Khánh**

</div>

---

## LỜI CAM ĐOAN

**CÔNG TRÌNH ĐƯỢC HOÀN THÀNH TẠI TRƯỜNG ĐẠI HỌC TÔN ĐỨC THẮNG**

Tôi xin cam đoan đây là báo cáo và sản phẩm phần mềm do tôi thực hiện dưới sự hướng dẫn khoa học của **TS. Nguyễn Chí Thiện**. Các nội dung, số liệu thực nghiệm và kết quả trình bày trong báo cáo được xây dựng trung thực từ quá trình nghiên cứu tài liệu và chạy thực tế bộ mã nguồn của dự án. Những ý tưởng, công thức hoặc kết quả tham khảo từ các tác giả khác đều được trích dẫn đầy đủ theo đúng quy định.

Nếu phát hiện có bất kỳ sự gian lận nào, tôi xin hoàn toàn chịu trách nhiệm trước Nhà trường.

<div align="right">

*TP. Hồ Chí Minh, ngày 25 tháng 11 năm 2026*  
**Tác giả**  

**Huỳnh Duy Khánh**

</div>

---

## TÓM TẮT

Trong bối cảnh dữ liệu giao dịch ngày càng được chia sẻ rộng rãi để phục vụ phân tích kinh doanh và nghiên cứu, việc khai thác các mẫu xuất hiện ít nhưng mang giá trị phát hiện cao — gọi là **tập mục hiếm (Rare Itemsets)** — trở thành một hướng nghiên cứu quan trọng. Khác với tập mục phổ biến, tập mục hiếm có thể phản ánh những giao dịch đặc biệt, hành vi bất thường, nhóm sản phẩm đặc thù hoặc các trường hợp cần phân tích chuyên sâu. Tuy nhiên, quá trình chia sẻ dữ liệu giao dịch có thể vô tình làm lộ các mẫu hiếm nhạy cảm gắn với bí mật thương mại hoặc thông tin định danh cá nhân.

Đề tài **PPRIM-Explorer** được thực hiện nhằm xây dựng một hệ thống giải pháp **Khai thác Tập mục Hiếm Bảo toàn Quyền riêng tư (*Privacy-Preserving Rare Itemset Mining*)** hoàn chỉnh, bao gồm bộ máy thuật toán **Java SE 25 thuần (kiến trúc Server/Client, không sử dụng thư viện khai phá bên ngoài)**, bộ kịch bản **Python** phân tích và vẽ biểu đồ 300 DPI, cùng ứng dụng web **React/TypeScript + Express.js** hỗ trợ quy trình năm giai đoạn: tải dữ liệu, cấu hình và khai thác, chọn tập nhạy cảm, ẩn dữ liệu và xem báo cáo kết quả.

Ở pha khai thác, hệ thống cài đặt đối chứng ba thuật toán gồm **Branch-and-Bound**, **Apriori** và **FP-Growth** (xây dựng cây tiền tố và cơ sở mẫu điều kiện). Ở pha khử mẫn cảm, bên cạnh ba chiến lược cơ sở (*Random Victim*, *Min-Cost Victim*, *Max-Coverage Victim*), đề tài đề xuất biến thể **Hybrid Optimal** kết hợp sắp xếp độ rủi ro giao dịch và hàm điểm đa trọng số nhằm cân bằng giữa độ bao phủ tập nhạy cảm và mức độ bảo toàn tri thức không nhạy cảm. Thực nghiệm trên ba tập dữ liệu gồm **UCI Online Retail II** (316 giao dịch), **retail_spmf_2k** (2.000 giao dịch thưa) và **dense_spmf_1k** (1.000 giao dịch dày) cho thấy: (1) cả ba thuật toán khai thác đạt độ nhất quán nghiệm **100%** ở mọi ngưỡng $MaxSupp$, trong đó *FP-Growth* đạt tốc độ vượt trội (nhanh hơn 45–142 lần trên tập `retail_spmf_2k`); và (2) toàn bộ bốn chiến lược đều đạt tỷ lệ che giấu tuyệt đối $HF = 0.00\%$, riêng **Hybrid Optimal** và *Min-Cost* giảm tác dụng phụ $SE$ trên tập `retail_spmf_2k` từ `27` (của *Random*) xuống còn `14` (giảm **48,15%** tổn thất tri thức) với độ méo dữ liệu chỉ **0,19%**.

**Từ khóa:** khai thác dữ liệu, tập mục hiếm, bảo toàn quyền riêng tư, Branch-and-Bound, Apriori, FP-Growth, Hybrid Optimal, khử mẫn cảm dữ liệu.

---

## ABSTRACT

In the context of transaction data being widely shared for business intelligence and research, discovering infrequent yet high-value patterns—known as **Rare Itemsets**—has become an important data mining task. Unlike frequent itemsets, rare itemsets can reflect special transactions, uncommon behaviors, niche product combinations, or anomalies requiring deeper analysis. However, publishing raw transaction databases exposes sensitive rare patterns that may reveal proprietary strategies or personal identities.

The **PPRIM-Explorer** project develops an end-to-end **Privacy-Preserving Rare Itemset Mining (PPRIM)** framework featuring a **pure Java SE 25 engine (Server/Client architecture with zero external mining libraries)**, **Python** scripts for statistical plotting, and an interactive **React/TypeScript + Express.js** web application covering five stages: data loading, mining configuration, sensitive itemset selection, database sanitization, and reporting.

For rare itemset discovery, the system implements and cross-verifies **Branch-and-Bound**, **Apriori**, and **FP-Growth** (using Conditional Pattern Bases and Conditional FP-Trees). For data sanitization, alongside three baseline victim-selection policies (*Random*, *Min-Cost*, and *Max-Coverage*), this work proposes a **Hybrid Optimal** variant combining transaction-risk priority ordering with a weighted multi-objective scoring function. Experimental evaluation across **UCI Online Retail II** (316 transactions), **retail_spmf_2k** (2,000 sparse transactions), and **dense_spmf_1k** (1,000 dense transactions) confirms **100%** solution-set agreement across all three mining algorithms, with *FP-Growth* outperforming *Branch-and-Bound* and *Apriori* by up to 142× in runtime on `retail_spmf_2k`. All four sanitization variants achieve **0.00% Hiding Failure ($HF$)**, while *Hybrid Optimal* and *Min-Cost* reduce **Side Effect ($SE$)** on `retail_spmf_2k` from `27` (*Random*) to `14` (**48.15% reduction**) with only **0.19% Data Distortion**.

**Keywords:** data mining, rare itemsets, privacy preservation, Branch-and-Bound, Apriori, FP-Growth, Hybrid Optimal, data sanitization.

---

## MỤC LỤC

- **DANH MỤC HÌNH VẼ**
- **DANH MỤC BẢNG BIỂU**
- **DANH MỤC CÁC CHỮ VIẾT TẮT**
- **CHƯƠNG 1. MỞ ĐẦU** (1.1 – 1.7)
- **CHƯƠNG 2. CƠ SỞ LÝ THUYẾT VÀ CÁC CÔNG TRÌNH LIÊN QUAN** (2.1 – 2.13)
- **CHƯƠNG 3. PHƯƠNG PHÁP ĐỀ XUẤT** (3.1 – 3.7)
- **CHƯƠNG 4. PHÂN TÍCH YÊU CẦU VÀ THIẾT KẾ HỆ THỐNG** (4.1 – 4.8)
- **CHƯƠNG 5. XÂY DỰNG VÀ CÀI ĐẶT CHƯƠNG TRÌNH** (5.1 – 5.8)
- **CHƯƠNG 6. THIẾT KẾ THỰC NGHIỆM VÀ ĐÁNH GIÁ KẾT QUẢ** (6.1 – 6.5)
- **CHƯƠNG 7. HƯỚNG DẪN CÀI ĐẶT VÀ SỬ DỤNG ỨNG DỤNG** (7.1 – 7.4)
- **CHƯƠNG 8. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN** (8.1 – 8.3)
- **TÀI LIỆU THAM KHẢO**

---

## DANH MỤC HÌNH VẼ

1. **Hình 1.** Kiến trúc tổng thể hệ thống PPRIM-Explorer *(Mục 4.4)*
2. **Hình 2.** Sơ đồ luồng xử lý quy trình 5 giai đoạn *(Mục 4.5)*
3. **Hình 3.** So sánh thời gian thực thi và bộ nhớ Heap của 3 thuật toán khai thác (`fig1_mining_runtime_memory.png`) *(Mục 6.3)*
4. **Hình 4.** So sánh 4 chiến lược khử mẫn cảm qua chỉ số $MC, SE, GR, DD$ (`fig2_sanitization_comparison.png`) *(Mục 6.4)*
5. **Hình 5.** Phân tích độ nhạy khi tăng dần quy mô tập nhạy cảm $|S|$ (`fig3_sensitivity_sweep.png`) *(Mục 6.5)*
6. **Hình 6.** Đánh giá khả năng mở rộng trên dữ liệu thưa và dữ liệu dày (`fig4_dataset_scalability.png`) *(Mục 6.3)*

## DANH MỤC BẢNG BIỂU

1. **Bảng 1.** So sánh ba thuật toán khai thác tập mục hiếm *(Mục 2.9)*
2. **Bảng 2.** So sánh bốn chiến lược khử mẫn cảm dữ liệu *(Mục 2.11.5)*
3. **Bảng 3.** Tổng hợp công trình nghiên cứu liên quan theo phân tầng F0 / F1 / F2 *(Mục 2.13)*
4. **Bảng 4.** Mối liên hệ giữa nội dung nghiên cứu và thành phần triển khai *(Mục 3.6)*
5. **Bảng 5.** Thiết kế các lớp Java theo kiến trúc Server / Client *(Mục 4.6)*
6. **Bảng 6.** Đặc tả API Backend Express.js (`server/routes/api.routes.ts`) *(Mục 4.7)*
7. **Bảng 7.** Công nghệ chính sử dụng trong hệ thống *(Mục 5.1)*
8. **Bảng 8.** Kết quả kiểm chứng thực tế mã nguồn *(Mục 5.8)*
9. **Bảng 9.** Thông số 3 tập dữ liệu thực nghiệm *(Mục 6.2)*
10. **Bảng 10.** Kết quả đối chứng 3 thuật toán khai thác trong Thí nghiệm 1 *(Mục 6.3)*
11. **Bảng 11.** Kết quả so sánh 4 chiến lược khử mẫn cảm trong Thí nghiệm 2 *(Mục 6.4)*
12. **Bảng 12.** Kết quả khảo sát độ nhạy theo $|S|$ trong Thí nghiệm 3 *(Mục 6.5)*

## DANH MỤC CÁC CHỮ VIẾT TẮT

| Chữ viết tắt | Tên đầy đủ |
|---|---|
| **PPRIM** | Privacy-Preserving Rare Itemset Mining |
| **ARM** | Association Rule Mining |
| **FIM** | Frequent Itemset Mining |
| **RIM** | Rare Itemset Mining |
| **PP** | Privacy Preservation |
| **DB** | Database |
| **TID** | Transaction ID |
| **RT** | Rare Itemset |
| **MIS** | Minimum Item Support |
| **Minsup** | Minimum Support |
| **Sup / Supp** | Support |
| **HF** | Hiding Failure |
| **MC** | Misses Cost |
| **SE** | Side Effect |
| **GR** | Ghost Rare Itemsets |
| **DD** | Data Distortion |
| **SPMF** | Sequential Pattern Mining Framework |
| **CSV** | Comma-Separated Values |
| **CLI** | Command-Line Interface |
| **GUI** | Graphical User Interface |
| **API** | Application Programming Interface |
| **UI / UX** | User Interface / User Experience |
| **JDK / JVM** | Java Development Kit / Java Virtual Machine |
| **OOP** | Object-Oriented Programming |
| **FP-Tree** | Frequent Pattern Tree |
| **FP-Growth** | Frequent Pattern Growth |
| **HTTP / JSON** | Hypertext Transfer Protocol / JavaScript Object Notation |

---

# CHƯƠNG 1. MỞ ĐẦU

## 1.1 Đặt vấn đề

Sự phát triển của công nghệ thông tin khiến dữ liệu giao dịch được tạo ra liên tục từ các hệ thống bán hàng, thương mại điện tử, quản lý kho và các nền tảng cung cấp dịch vụ. Mỗi giao dịch thường bao gồm một tập hợp các mặt hàng hoặc đối tượng được ghi nhận cùng nhau. Từ những dữ liệu này, các thuật toán khai thác dữ liệu có thể tìm ra những nhóm mặt hàng thường xuyên xuất hiện đồng thời, qua đó hỗ trợ phân tích hành vi mua sắm, thiết kế chương trình khuyến mãi và tối ưu hóa hoạt động kinh doanh.

Tuy nhiên, không phải mẫu dữ liệu có giá trị nào cũng xuất hiện thường xuyên. Một số nhóm mặt hàng chỉ xuất hiện trong một số ít giao dịch nhưng vẫn mang ý nghĩa quan trọng, chẳng hạn như các đơn hàng giá trị cao, tổ hợp sản phẩm đặc thù hoặc những hành vi bất thường cần phát hiện. Những mẫu này được gọi là **tập mục hiếm (Rare Itemsets)**. Việc tìm kiếm tập mục hiếm đặt ra thách thức tính toán vì với một tập gồm $m$ mặt hàng phân biệt, số tập con không rỗng về lý thuyết có thể lên tới:

$$2^m - 1$$

Do đó, phương pháp duyệt toàn bộ các tổ hợp sẽ trở nên rất tốn kém khi kích thước dữ liệu lớn. Bên cạnh vấn đề hiệu năng, việc công bố dữ liệu giao dịch hoặc kết quả khai thác cũng có thể gây ra rủi ro về quyền riêng tư. Nếu một tổ hợp được xác định là nhạy cảm vẫn tồn tại trong dữ liệu sau khi chia sẻ, bên nhận dữ liệu có thể suy luận về những giao dịch đặc biệt, bí mật kinh doanh hoặc danh tính cá nhân mà chủ sở hữu dữ liệu không muốn tiết lộ.

Từ thực tiễn đó, đề tài **PPRIM-Explorer** được xây dựng nhằm kết hợp hai nhiệm vụ trọng tâm:
- **Khai thác tập mục hiếm** từ cơ sở dữ liệu giao dịch với độ chính xác và hiệu năng cao.
- **Biến đổi (khử mẫn cảm) dữ liệu** để loại bỏ hoàn toàn sự xuất hiện của các tập mục nhạy cảm, đồng thời hạn chế tối đa ảnh hưởng tiêu cực đến các mẫu dữ liệu không nhạy cảm.

## 1.2 Lý do chọn đề tài

Đề tài được lựa chọn dựa trên ba khía cạnh chính:
1. **Ý nghĩa chuyên môn:** Khai thác tập mục hiếm mở rộng phạm vi phân tích ngoài các mẫu phổ biến. Việc nghiên cứu và cài đặt đối chứng đồng thời *Branch-and-Bound*, *Apriori* và *FP-Growth* giúp làm rõ sự khác biệt giữa các cơ chế tìm kiếm, biểu diễn cây tiền tố và cắt tỉa không gian nghiệm.
2. **Yêu cầu bảo vệ dữ liệu:** Trong nhiều tình huống chia sẻ dữ liệu cho đối tác hoặc nghiên cứu, cơ sở dữ liệu giao dịch không thể công bố nguyên trạng. Khử mẫn cảm dữ liệu cho phép bảo vệ tri thức nhạy cảm trước khi xuất bản.
3. **Tính ứng dụng của sản phẩm:** Một chương trình dòng lệnh phù hợp cho thực nghiệm hàng loạt, nhưng người dùng phổ thông khó theo dõi trực quan từng bước. Do vậy, đề tài kết hợp bộ máy Java SE 25 thuần với giao diện Web tương tác 5 giai đoạn và hệ thống phân tích biểu đồ Python.

## 1.3 Mục tiêu nghiên cứu

### 1.3.1 Mục tiêu tổng quát
Xây dựng hệ thống **PPRIM-Explorer** hỗ trợ khai thác tập mục hiếm và khử mẫn cảm dữ liệu giao dịch, đồng thời cung cấp bộ công cụ thực nghiệm đánh giá và so sánh hiệu quả giữa các thuật toán và chiến lược lựa chọn mục.

### 1.3.2 Mục tiêu cụ thể
- Nghiên cứu mô hình dữ liệu giao dịch, khái niệm tập mục hiếm và các công trình liên quan theo mức độ F0/F1/F2.
- Cài đặt thuần bằng Java SE 25 ba thuật toán khai thác tập mục hiếm: *Branch-and-Bound*, *Apriori* và *FP-Growth*.
- Xây dựng module đọc và tiền xử lý cả dữ liệu bán lẻ UCI `.csv` lẫn định dạng học thuật chuẩn SPMF `.txt`.
- Cho phép cấu hình linh hoạt ngưỡng hỗ trợ ($MinSuppCount$, $MaxSupp$) và giới hạn kích thước tập mục $K$.
- Cài đặt bốn chiến lược lựa chọn mục cần xóa khi khử mẫn cảm (*Random*, *Min-Cost*, *Max-Coverage* và phương pháp đề xuất *Hybrid Optimal*).
- Xây dựng bộ 7 chỉ số đánh giá toàn diện ($HF, MC, SE, \text{Ghost Rare}, \text{Distortion}, \text{Runtime}, \text{Memory}$).
- Phát triển ứng dụng Web phục vụ quy trình 5 giai đoạn và bộ script Python trực quan hóa kết quả thực nghiệm.

## 1.4 Đối tượng và phạm vi nghiên cứu

### 1.4.1 Đối tượng nghiên cứu
- Cơ sở dữ liệu giao dịch dạng bảng bán lẻ (CSV/Excel) và định dạng giao dịch chuẩn SPMF (`.txt`).
- Tập mục hiếm và tập mục hiếm nhạy cảm.
- Các thuật toán khai thác tập mục hiếm và các chiến lược khử mẫn cảm dữ liệu.
- Hệ thống chỉ số đánh giá hiệu quả che giấu, chi phí biến dạng và hiệu năng tính toán.

### 1.4.2 Phạm vi nghiên cứu
Hệ thống tập trung vào dữ liệu giao dịch dạng giỏ hàng (*market-basket*). Các chức năng chính bao gồm:
1. Đọc dữ liệu mẫu UCI, tệp tải lên (CSV/Excel) hoặc tệp chuẩn SPMF `.txt`.
2. Tiền xử lý, loại bỏ đơn hủy/số lượng không hợp lệ và chuyển thành tập hợp giao dịch.
3. Khai thác tập mục hiếm bằng ba thuật toán độc lập.
4. Lựa chọn tập mục hiếm nhạy cảm cần bảo vệ.
5. Thực hiện khử mẫn cảm bằng bốn chiến lược.
6. Tính toán các chỉ số đánh giá, đối chiếu dữ liệu trước/sau và xuất báo cáo đa định dạng.

Đề tài tập trung vào việc che giấu hoàn toàn sự xuất hiện của các tập mục nhạy cảm được chỉ định ($\text{Supp}_{\mathcal{D}'}(S) = 0$) theo mô hình PPRIM, không hướng tới giải quyết bài toán ẩn danh danh tính tổng quát cho mọi loại dữ liệu phi cấu trúc.

## 1.5 Phương pháp nghiên cứu

- **Phương pháp nghiên cứu tài liệu:** Tổng hợp bài báo gốc về PPRIM, tập mục hiếm và khai thác tập phổ biến từ IEEE, Elsevier, Springer và kho SPMF.
- **Phương pháp phân tích thuật toán:** Chứng minh cận trên cắt nhánh, thiết kế cấu trúc cây *FP-Tree* và xây dựng hàm điểm đa mục tiêu cho *Hybrid Optimal*.
- **Phương pháp thiết kế và triển khai:** Thiết kế kiến trúc Server/Client trong Java SE 25 (không dùng thư viện ngoài), phát triển Backend Express.js, Frontend React/TypeScript và script Python vẽ biểu đồ.
- **Phương pháp thực nghiệm và kiểm chứng:** Chạy đối chứng 36 lượt ở Thí nghiệm 1, 12 cấu hình ở Thí nghiệm 2 và 40 cấu hình ở Thí nghiệm 3 trên cùng tập dữ liệu và tham số chuẩn hóa.

## 1.6 Ý nghĩa của đề tài

- **Về mặt học thuật:** Minh họa sự kết hợp chặt chẽ giữa bài toán khai phá mẫu hiếm và bảo toàn quyền riêng tư; kiểm chứng thực nghiệm tính tương đương toán học giữa *Branch-and-Bound*, *Apriori* và *FP-Growth*.
- **Về mặt thực tiễn:** Hỗ trợ người dùng thử nghiệm trực quan tác động của ngưỡng hỗ trợ, lựa chọn mẫu nhạy cảm và đánh giá mức độ đánh đổi giữa bảo mật và bảo toàn tri thức.
- **Về mặt kỹ thuật phần mềm:** Thể hiện quy trình xây dựng hoàn chỉnh từ lõi thuật toán Java thuần đến API, giao diện Web, Docker và phân tích dữ liệu Python.

## 1.7 Bố cục báo cáo

Báo cáo được tổ chức thành tám chương: Chương 1 mở đầu; Chương 2 trình bày cơ sở lý thuyết và tổng quan công trình liên quan; Chương 3 trình bày phương pháp đề xuất và đối chiếu bài báo gốc; Chương 4 phân tích yêu cầu và thiết kế hệ thống; Chương 5 mô tả quá trình xây dựng và cài đặt; Chương 6 thiết kế thực nghiệm và đánh giá kết quả định lượng; Chương 7 hướng dẫn cài đặt và sử dụng; Chương 8 tổng kết và nêu hướng phát triển.

---

# CHƯƠNG 2. CƠ SỞ LÝ THUYẾT VÀ CÁC CÔNG TRÌNH LIÊN QUAN

## 2.1 Tổng quan về khai thác dữ liệu

Khai thác dữ liệu (*Data Mining*) là quá trình sử dụng các phương pháp tính toán và thống kê để phát hiện các cấu trúc, quy luật hoặc mối quan hệ tiềm ẩn có ý nghĩa từ tập dữ liệu lớn. Trong dữ liệu giao dịch, một nhiệm vụ phổ biến là tìm các nhóm mặt hàng thường xuất hiện cùng nhau (như tổ hợp $\{A, B\}$). Tuy nhiên, bên cạnh các mẫu phổ biến, nhiều tổ hợp xuất hiện với tần suất thấp lại phản ánh các phân khúc khách hàng đặc biệt hoặc dấu hiệu bất thường cần phát hiện. Vì vậy, đề tài tập trung vào khai thác tập mục hiếm và bảo vệ các mẫu nhạy cảm trước khi chia sẻ dữ liệu.

## 2.2 Mô hình dữ liệu giao dịch

Gọi tập tất cả các mặt hàng phân biệt là:

$$\mathcal{L} = \{i_1, i_2, \dots, i_m\}$$

trong đó $m$ là tổng số mặt hàng phân biệt. Cơ sở dữ liệu giao dịch được biểu diễn bởi:

$$\mathcal{D} = \{T_1, T_2, \dots, T_n\}$$

trong đó $n = |\mathcal{D}|$ là số giao dịch hợp lệ. Mỗi giao dịch $T_j$ là một tập con của $\mathcal{L}$:

$$T_j \subseteq \mathcal{L}$$

Ví dụ, với năm mặt hàng $A, B, C, D, E$ và bốn giao dịch $T_1 = \{A, B, C\}$, $T_2 = \{A, B\}$, $T_3 = \{A, C\}$, $T_4 = \{B, D\}$, tập mục $\{A, B\}$ xuất hiện trong $T_1, T_2$ và tập mục $\{A, C\}$ xuất hiện trong $T_1, T_3$.

## 2.3 Độ hỗ trợ của tập mục

Độ hỗ trợ (*Support*) đo lường mức độ phổ biến của tập mục $X$ trong $\mathcal{D}$. Số lần xuất hiện tuyệt đối (*Support Count*) và độ hỗ trợ tương đối (*Support Ratio*) được định nghĩa:

$$\text{SuppCount}_{\mathcal{D}}(X) = \big|\{T \in \mathcal{D} : X \subseteq T\}\big|$$

$$\text{Supp}_{\mathcal{D}}(X) = \frac{\text{SuppCount}_{\mathcal{D}}(X)}{|\mathcal{D}|}$$

Trong ví dụ trên, $\text{SuppCount}(\{A, B\}) = 2$ và $\text{Supp}(\{A, B\}) = \frac{2}{4} = 0.5 = 50\%$. Khi cài đặt chương trình, quy đổi ngưỡng tỷ lệ $MaxSupp$ sang số đếm tối đa được chuẩn hóa bằng công thức $MaxSuppCount = \lfloor MaxSupp \cdot |\mathcal{D}| \rfloor$ nhằm đảm bảo nhất quán giữa cả ba thuật toán khai thác.

## 2.4 Khái niệm tập mục hiếm

Tập mục hiếm (*Rare Itemset*) là tập mục có tần suất xuất hiện thấp hơn ngưỡng phổ biến nhưng vẫn đạt mức xuất hiện tối thiểu để loại nhiễu. Sử dụng hai ngưỡng:
- $MinSuppCount$: số giao dịch xuất hiện tối thiểu ($MinSuppCount \ge 1$).
- $MaxSupp$: ngưỡng tỷ lệ hỗ trợ tối đa của tập mục hiếm.

Tập hợp toàn bộ các tập mục hiếm có kích thước tối đa $K$ là:

$$\mathcal{R}(\mathcal{D}) = \big\{X \subseteq \mathcal{L} \;\big|\; 1 \le |X| \le K \;\land\; MinSuppCount \le \text{SuppCount}_{\mathcal{D}}(X) \le MaxSuppCount\big\}$$

Trong mã nguồn Java, cấu hình mặc định khởi tạo `minSupportCount = 1` (hoặc `2` với tập SPMF lớn), `maxSupport = 0.01` (tức $\le 1\%$ tổng giao dịch) và `maxItemsetSize = 3`.

## 2.5 Nguyên lý đơn điệu nghịch của độ hỗ trợ

Theo tính chất đơn điệu nghịch (*Anti-monotonicity*), nếu $X \subseteq Y$ thì mọi giao dịch chứa $Y$ đều phải chứa $X$, do đó:

$$\text{Supp}_{\mathcal{D}}(Y) \le \text{Supp}_{\mathcal{D}}(X)$$

Tuy nhiên, trong khai thác tập hiếm, **một tập mục hiếm có thể chứa các tập con phổ biến** (ví dụ $\{A\}$ và $\{B\}$ xuất hiện $> MaxSupp$ nhưng tổ hợp $\{A, B\}$ lại hiếm). Vì vậy, không thể cắt bỏ các tập mục chỉ vì tập con của chúng vượt quá $MaxSupp$; chỉ được phép cắt nhánh khi độ hỗ trợ đã giảm xuống dưới ngưỡng tối thiểu $MinSuppCount$.

## 2.6 Thuật toán Branch-and-Bound

### 2.6.1 Khái niệm
*Branch-and-Bound* (Nhánh và Cận) dựa trên hai thao tác: **Branch** (chia không gian tìm kiếm bằng cách mở rộng dần tập mục theo thứ tự từ điển) và **Bound** (tính cận trên độ hỗ trợ để cắt tỉa sớm những nhánh chắc chắn không thể đạt ngưỡng $MinSuppCount$).

### 2.6.2 Quy trình thực hiện
1. Đếm tần suất xuất hiện của từng mặt hàng đơn lẻ $\text{SuppCount}(\{i\})$.
2. Lọc ra danh sách `activeItems` gồm các mặt hàng đạt $\ge MinSuppCount$ và sắp xếp nhất quán.
3. Khởi tạo đệ quy từ từng mặt hàng đơn lẻ; nếu bản thân mặt hàng thỏa $\le MaxSuppCount$, ghi nhận vào tập kết quả $\mathcal{R}$.
4. Tại mỗi nút $X$, mở rộng thêm phần tử $e$ đứng sau; tính cận trên $\min(\text{SuppCount}(X), \text{SuppCount}(\{e\}))$.
5. Nếu cận trên $< MinSuppCount$, cắt bỏ nhánh ngay lập tức mà không cần duyệt giao dịch.
6. Nếu vượt qua kiểm tra cận trên, đếm $\text{SuppCount}(X \cup \{e\})$ thực tế; nếu $\ge MinSuppCount$, tiếp tục kiểm tra $\le MaxSuppCount$ để lưu vào $\mathcal{R}$ và đệ quy tiếp khi $|X'| < K$.

### 2.6.3 Ví dụ minh họa
Giả sử $\text{Supp}(\{A\}) = 40\%$ và $\text{Supp}(\{B\}) = 20\%$. Theo nguyên lý đơn điệu nghịch:

$$\text{Supp}(\{A, B\}) \le \min(40\%, 20\%) = 20\%$$

Nếu cận trên này nhỏ hơn ngưỡng $MinSupp$, nhánh $\{A, B\}$ và mọi tập mở rộng của nó bị loại bỏ ngay lập tức.

### 2.6.4 Ưu điểm và hạn chế
*Branch-and-Bound* dễ chứng minh tính đầy đủ và cắt được các nhánh có phần tử tần suất thấp nhờ cận trên. Tuy nhiên, khi không gian ứng viên lớn hoặc cận trên chưa đủ chặt, chi phí quét danh sách giao dịch để đếm độ hỗ trợ thực tế vẫn lớn hơn phương pháp nén cây.

## 2.7 Thuật toán Apriori

### 2.7.1 Nguyên lý hoạt động
Biến thể Apriori cho tập hiếm sinh tập ứng viên $C_k$ ở mức kích thước $k$ từ tập tiền đề $L_{k-1}$ ở mức $k-1$. Khác với Apriori truyền thống chỉ giữ tập phổ biến ở mỗi mức, biến thể tập hiếm giữ toàn bộ các tập ở mức $k-1$ có $\text{SuppCount} \ge MinSuppCount$ (bao gồm cả tập phổ biến và tập hiếm) làm nguồn nối $L_{k-1} \bowtie L_{k-1}$, nhằm không bỏ sót các tập hiếm cỡ lớn sinh ra từ hai tập con phổ biến.

### 2.7.2 Quy trình
1. Tạo tập $L_1$ gồm các 1-itemset có $\text{SuppCount} \ge MinSuppCount$; các phần tử đồng thời $\le MaxSuppCount$ được đưa vào $\mathcal{R}$.
2. Sinh tập ứng viên $C_k$ từ $L_{k-1}$ bằng phép nối tự thân và kiểm tra tất cả $(k-1)$-tập con đều thuộc $L_{k-1}$.
3. Quét cơ sở dữ liệu $\mathcal{D}$ đếm độ hỗ trợ cho từng ứng viên trong $C_k$.
4. Giữ lại vào $L_k$ những ứng viên có $\text{SuppCount} \ge MinSuppCount$, và thêm vào $\mathcal{R}$ những ứng viên nằm trong đoạn $[MinSuppCount, MaxSuppCount]$.
5. Lặp lại cho đến khi $k = K$ hoặc $L_k = \emptyset$.

### 2.7.3 Ưu điểm và hạn chế
Quy trình rõ ràng, minh bạch theo từng bậc kích thước, rất phù hợp làm phương pháp đối chứng kiểm tra chéo. Nhược điểm là phát sinh lượng lớn ứng viên ở mức $k=2, 3$ và phải duyệt lại cơ sở dữ liệu ở mỗi mức.

## 2.8 Thuật toán FP-Growth

### 2.8.1 Khái niệm
*FP-Growth* nén toàn bộ cơ sở dữ liệu giao dịch vào một cây tiền tố (*FP-Tree*) để dùng chung các đường đi tiền tố giống nhau và khai thác đệ quy thông qua *Conditional Pattern Base* mà không cần sinh ứng viên theo kiểu Apriori.

### 2.8.2 Các cấu trúc dữ liệu chính
- **FP-Tree:** Cấu trúc cây tiền tố lưu đường đi giao dịch đã sắp theo thứ tự tần suất giảm dần, mỗi nút ghi nhận tên mặt hàng, bộ đếm `count` và liên kết `nodeLink`.
- **Header Table:** Bảng mục lục chứa danh sách mặt hàng đạt $\ge MinSuppCount$, tổng tần suất và con trỏ đầu tới chuỗi các nút cùng tên trong cây.
- **Conditional Pattern Base:** Tập các đường dẫn tiền tố đi từ gốc đến các nút mang mục đang xét, kèm tần suất tương ứng.
- **Conditional FP-Tree:** Cây FP-Tree thu gọn dựng riêng từ *Conditional Pattern Base* để khai thác tiếp các mẫu có hậu tố chung.

### 2.8.3 Quy trình tổng quát
1. Duyệt $\mathcal{D}$ lần 1 để thống kê tần suất mọi mặt hàng, loại bỏ mặt hàng dưới $MinSuppCount$ và sắp giảm dần thành danh sách $F\text{-List}$.
2. Sắp lại từng giao dịch theo $F\text{-List}$ và chèn vào cây FP-Tree gốc.
3. Duyệt ngược bảng *Header Table* từ cuối lên đầu: nối mục đang xét với hậu tố `suffix` hiện tại; nếu độ dài $\le K$ và tần suất nằm trong $[MinSuppCount, MaxSuppCount]$, ghi nhận vào $\mathcal{R}$.
4. Khi độ dài mẫu $< K$, truy vết ngược con trỏ `parent` từ danh sách `nodeLink` để thu thập *Conditional Pattern Base*, dựng *Conditional FP-Tree* và gọi đệ quy.

### 2.8.4 Ưu điểm và hạn chế
Tận dụng mạnh các tiền tố chung giúp giảm số lần quét dữ liệu xuống chỉ còn 2 lần và đạt tốc độ nhanh vượt trội trên cả dữ liệu thưa lẫn dày. Tuy nhiên, cài đặt biến thể tập hiếm phải dựng cây trên toàn bộ mặt hàng $\ge MinSuppCount$ (không cắt mặt hàng $> MaxSupp$) để đảm bảo không sót tổ hợp hiếm.

## 2.9 So sánh ba thuật toán khai thác

| Tiêu chí | Branch-and-Bound | Apriori | FP-Growth |
|---|---|---|---|
| **Cách tiếp cận** | Tìm kiếm sâu có cắt nhánh theo cận | Sinh và kiểm chứng ứng viên theo mức | Nén cây tiền tố & khai thác điều kiện |
| **Cấu trúc nổi bật** | Không gian cây tập hợp, cận trên | Danh sách ứng viên $C_k, L_k$ | FP-Tree, Header Table, Conditional Tree |
| **Điểm mạnh** | Cắt tỉa nhánh không khả thi sớm | Dễ cài đặt, dễ kiểm chứng từng bậc | Nén dữ liệu, không sinh ứng viên, rất nhanh |
| **Hạn chế** | Quét lại giao dịch khi cận chưa chặt | Sinh nhiều ứng viên khi dữ liệu lớn | Cấu trúc cài đặt phức tạp hơn |
| **Vai trò trong đề tài** | Thuật toán đối chứng nhánh-cận | Phương pháp đối chiếu chuẩn | Thuật toán hiệu năng cao trong triển khai |

*Bảng 1. So sánh ba thuật toán khai thác tập mục hiếm.*

## 2.10 Khử mẫn cảm dữ liệu

### 2.10.1 Khái niệm
Khử mẫn cảm dữ liệu (*Data Sanitization*) là quá trình biến đổi cơ sở dữ liệu gốc $\mathcal{D}$ thành $\mathcal{D}'$ nhằm che giấu tập mẫu nhạy cảm $\mathcal{S} \subseteq \mathcal{R}(\mathcal{D})$. Với mục tiêu che giấu hoàn toàn:

$$\forall S \in \mathcal{S},\quad \text{SuppCount}_{\mathcal{D}'}(S) = 0$$

Để triệt tiêu một tập nhạy cảm $S$ trong giao dịch $T \supseteq S$, thuật toán chỉ cần xóa một mặt hàng nạn nhân (*victim item*) $v \in S$ khỏi $T$. Tuy nhiên, thao tác xóa $v$ có thể vô tình làm giảm độ hỗ trợ của các tập hiếm không nhạy cảm khác cùng chứa $v$.

### 2.10.2 Các yêu cầu
Một giải pháp khử mẫn cảm tốt phải cân bằng đồng thời ba yêu cầu thường xung đột nhau:
- Che giấu triệt để toàn bộ tập nhạy cảm ($\mathcal{S}$).
- Hạn chế số lượng giao dịch bị chỉnh sửa và số phần tử bị xóa.
- Bảo toàn tối đa các tập hiếm không nhạy cảm ($\mathcal{R}_{ns}$) và không phát sinh nhiều tập hiếm giả mới.

## 2.11 Các chiến lược lựa chọn mục cần loại bỏ

### 2.11.1 Random Victim
Chọn ngẫu nhiên một phần tử $v \in S$ để xóa khỏi giao dịch $T$. Phương pháp này đơn giản, đóng vai trò đường cơ sở (*baseline*) để đánh giá mức độ cải thiện của các chiến lược thông minh hơn. Kết quả có thể dao động giữa các lần chạy nếu không cố định seed bộ sinh số ngẫu nhiên (`Random(42L)` trong bộ thực nghiệm Java).

### 2.11.2 Min-Cost Victim
Lựa chọn phần tử $v^* \in S$ sao cho số lượng tập hiếm không nhạy cảm bị mất tại giao dịch $T$ là nhỏ nhất:

$$v^* = \arg\min_{v \in S} \text{Cost}(v)$$

trong đó $\text{Cost}(v)$ đo lượng tập $R \in \mathcal{R}_{ns}$ chứa $v$ đang tồn tại trong giao dịch $T$ (đặc biệt những tập có nguy cơ rớt dưới $MinSuppCount$).

### 2.11.3 Max-Coverage Victim
Lựa chọn phần tử $v^* \in S$ có độ bao phủ lớn nhất trên các tập nhạy cảm còn chưa bị ẩn hết:

$$v^* = \arg\max_{v \in S} \text{Coverage}(v)$$

trong đó $\text{Coverage}(v)$ biểu diễn số lượng tập nhạy cảm còn lại thuộc $\mathcal{S}_{rem}$ có chứa phần tử $v$ ngay trong giao dịch đang xử lý, giúp một lần xóa có thể triệt tiêu đồng thời nhiều tập nhạy cảm.

### 2.11.4 Hybrid Optimal (Phương pháp đề xuất)
Khắc phục điểm yếu đơn mục tiêu của ba chiến lược trên, đề tài đề xuất **Hybrid Optimal** kết hợp sắp xếp thứ tự tập nhạy cảm theo $(\text{SuppCount}(S), |S|)$ tăng dần, ưu tiên chọn giao dịch ít rủi ro $\text{TxRisk}(T)$ nhất, và chọn nạn nhân tối đa hóa hàm điểm đa trọng số:

$$\text{Score}(v \mid T, \mathcal{S}_{rem}) = w_{cov} \cdot \text{Cov}(v, \mathcal{S}_{rem}) - w_{se} \cdot \text{LocalSE}(v, T, \mathcal{R}_{ns})$$

với $w_{cov} = 1.0,\; w_{se} = 1.5$.

### 2.11.5 So sánh các chiến lược khử mẫn cảm

| Tiêu chí | Random Victim | Min-Cost Victim | Max-Coverage Victim | Hybrid Optimal (Đề xuất) |
|---|---|---|---|---|
| **Nguyên tắc chọn mục** | Ngẫu nhiên | Giảm chi phí tác dụng phụ $SE$ | Tối đa số mẫu nhạy cảm được che phủ | Kết hợp thứ tự giao dịch ít rủi ro + điểm đa trọng số |
| **Mục tiêu nổi bật** | Đường cơ sở đối chứng | Bảo toàn tri thức không nhạy cảm | Giảm số lần chỉnh sửa dư thừa | Cân bằng tối ưu giữa $MC$, $SE$ và độ méo $DD$ |
| **Hạn chế tiềm ẩn** | Biến động kết quả, $SE$ cao | Có thể xóa thêm mục ở bước sau | Dễ làm ảnh hưởng tập lành tính | Chi phí tính điểm nhẹ trước khi xóa |

*Bảng 2. So sánh bốn chiến lược khử mẫn cảm dữ liệu.*

## 2.12 Các chỉ số đánh giá

### 2.12.1 Hiding Failure – $HF$
Đo tỷ lệ phần trăm các tập mục nhạy cảm vẫn còn tồn tại sau khi khử mẫn cảm:

$$HF = \frac{\big|\{S \in \mathcal{S} : \text{Supp}_{\mathcal{D}'}(S) > 0\}\big|}{|\mathcal{S}|} \times 100\%$$

Giá trị lý tưởng là $HF = 0.00\%$ (che giấu thành công 100% tập nhạy cảm chỉ định).

### 2.12.2 Misses Cost – $MC$
Đo số lượng giao dịch trong $\mathcal{D}$ bị chỉnh sửa so với ban đầu:

$$MC = \big|\{T \in \mathcal{D} : T \neq T'\}\big|$$

### 2.12.3 Side Effect – $SE$
Đo số lượng tập mục hiếm không nhạy cảm ($\mathcal{R}_{ns} = \mathcal{R}(\mathcal{D}) \setminus \mathcal{S}$) bị mất đi sau quá trình biến đổi:

$$SE = \big|\{R \in \mathcal{R}_{ns} : \text{SuppCount}_{\mathcal{D}'}(R) < MinSuppCount\}\big|$$

### 2.12.4 Ghost Rare Itemsets ($GR$) và Data Distortion ($DD$)
Bên cạnh $HF, MC, SE$, hệ thống đo bổ sung hai chỉ số quan trọng:
- **Ghost Rare Itemsets ($GR$):** Số lượng tập mục hiếm giả mới phát sinh trong $\mathcal{D}'$ (thường do các tập phổ biến bị tụt tần suất rơi vào khoảng $[MinSuppCount, MaxSuppCount]$):

$$GR = \big|\mathcal{R}(\mathcal{D}') \setminus \mathcal{R}(\mathcal{D})\big|$$

- **Data Distortion ($DD\%$):** Tỷ lệ phần trăm phần tử bị xóa trên tổng số phần tử giao dịch ban đầu:

$$DD = \frac{\sum_{r=1}^{n} (|T_r| - |T'_r|)}{\sum_{r=1}^{n} |T_r|} \times 100\%$$

### 2.12.5 Runtime và Memory Usage
- **Runtime:** Đo bằng `System.nanoTime()` tính riêng pha thực thi thuật toán (tách biệt với thao tác đọc/ghi tệp).
- **Memory (MB):** Đo mức chênh lệch bộ nhớ JVM Heap thông qua lớp `MemoryTracker.java` (`totalMemory() - freeMemory()`).

## 2.13 Tổng quan các công trình liên quan theo phân tầng F0 / F1 / F2

Dựa trên kho học thuật **SPMF** và **Google Scholar**, các nghiên cứu liên quan đến ba từ khóa cốt lõi (*Privacy-Preserving*, *Rare Itemset Mining*, *Data Sanitization*) được hệ thống hóa theo ba mức độ F0, F1 và F2 trong Bảng 3:

| Nhóm | Tiêu chí từ khóa | Công trình tiêu biểu | Đóng góp chính & Khoảng trống kế thừa |
|---|---|---|---|
| **F0** | Chứa đủ **Privacy-Preserving** + **Rare Itemset Mining** | Gui, Gan, Wu & Yu (2024) — *Privacy preserving rare itemset mining* (*Information Sciences*, Vol. 662) [1] | Đề xuất **LT-MIN** và **LT-MAX** che giấu tập mục hiếm nhạy cảm trên dữ liệu giao dịch. Tuy nhiên, cần thêm cơ chế cân bằng đa mục tiêu giữa $SE, MC$ và đo lượng tập hiếm giả phát sinh (*Ghost Rare Itemsets*). |
| **F1a** | **Rare Itemset Mining** (thiếu yếu tố riêng tư) | Szathmary et al. (2007) — *Apriori-Rare* [6]; Koh & Rountree (2005) — *Apriori-Inverse* [7]; Tsang et al. (2011) — *RP-Tree* [8] | Đặt nền móng khai thác tập hiếm theo ngưỡng $MaxSupp$ và cấu trúc cây nén không sinh ứng viên; chưa xét bài toán bảo mật dữ liệu trước khi công bố. |
| **F1b** | **Privacy-Preserving Frequent Itemset Hiding** (dùng cho tập phổ biến) | Menon & Sarkar (2007) [2]; Amiri (2007) [9]; Krasadakis et al. (2024) — Survey FIHP [3] | Cung cấp hàm tối ưu chi phí xóa phần tử giảm mất mát tri thức (*Information Loss*); tuy nhiên quy tắc cắt tỉa tập phổ biến không áp dụng trực tiếp được cho tập hiếm. |
| **F2** | **Frequent Pattern Mining** nền tảng | Agrawal & Srikant (1994) — *Apriori* [4]; Han et al. (2000) — *FP-Growth* [5] | Đưa ra nguyên lý đơn điệu nghịch và cấu trúc *FP-Tree / Conditional Pattern Base* làm nền tảng cho các biến thể khai thác tập hiếm trong đề tài. |

*Bảng 3. Tổng hợp công trình nghiên cứu liên quan theo phân tầng F0 / F1 / F2.*

---

# CHƯƠNG 3. PHƯƠNG PHÁP ĐỀ XUẤT

## 3.1 Mục đích phân tích tài liệu nghiên cứu

Phân tích tài liệu giúp xác định chính xác phát biểu bài toán, cơ sở cắt tỉa không làm sót tập hiếm, bộ chỉ số đánh giá và vị trí đóng góp cải tiến của hệ thống **PPRIM-Explorer**. Hai nhiệm vụ khai thác tập hiếm và khử mẫn cảm có mối liên hệ nhân quả trực tiếp: chất lượng pha khai thác quyết định danh sách mẫu đầu vào $\mathcal{R}(\mathcal{D})$, trong khi pha khử mẫn cảm quyết định độ an toàn và tính toàn vẹn của $\mathcal{D}'$ sau công bố.

## 3.2 Vấn đề nghiên cứu

Bài toán tổng thể được phân tách thành ba vấn đề cốt lõi:
1. **Tìm kiếm đầy đủ tập mục hiếm:** Làm sao khai thác toàn bộ $\mathcal{R}(\mathcal{D})$ chính xác 100% mà không tốn chi phí duyệt vét cạn $2^m - 1$.
2. **Xác định mẫu nhạy cảm:** Phân tách rạch ròi tập nhạy cảm $\mathcal{S}$ cần che giấu với tập hiếm lành tính $\mathcal{R}_{ns}$ cần bảo vệ.
3. **Tối ưu hóa đánh đổi khi xóa mục:** Giảm thiểu đồng thời số giao dịch sửa đổi ($MC$), tập lành tính bị mất ($SE$), tập hiếm giả ($GR$) và độ méo dữ liệu ($DD$) trong khi vẫn giữ tuyệt đối $HF = 0.00\%$.

## 3.3 Ý tưởng phương pháp và Công thức Cận trên / Mã giả

### 3.3.1 Giai đoạn 1: Khai thác tập mục hiếm và Chứng minh Cận trên
Với nhánh hiện tại $X$ và phần tử mở rộng $e \notin X$, theo tính chất đơn điệu nghịch, độ hỗ trợ của tập hợp mở rộng $X' = X \cup \{e\}$ không thể vượt quá độ hỗ trợ của $X$ lẫn độ hỗ trợ của phần tử đơn lẻ $\{e\}$. Do đó, cận trên chặt của nhánh con là:

$$\text{UpperBound}(X') = \min\big(\text{SuppCount}_{\mathcal{D}}(X),\; \text{SuppCount}_{\mathcal{D}}(\{e\})\big)$$

Nếu $\text{UpperBound}(X') < MinSuppCount$, thuật toán cắt bỏ toàn bộ nhánh con gốc $X'$ mà không bao giờ bỏ sót nghiệm. Ngược lại, ngay cả khi $\text{SuppCount}_{\mathcal{D}}(X) > MaxSuppCount$, nhánh vẫn được phép mở rộng vì tập cha $X'$ có thể có độ hỗ trợ tụt vào khoảng $[MinSuppCount, MaxSuppCount]$.

**Mã giả thuật toán `BranchAndBoundRareMining`:**

```text
Algorithm 1: BranchAndBoundRareMining(D, MaxSuppCount, MinSuppCount, K)
Input : Tap giao dich D, MaxSuppCount, MinSuppCount, kich thuoc toi da K
Output: Tap hop cac tap muc hiem R
1.  Tinh singleCount[i] = SuppCount(D, {i}) voi moi item i
2.  activeItems <- sap xep tu vung cac item co singleCount[i] >= MinSuppCount
3.  R <- {}
4.  for each i in activeItems do
5.      if singleCount[i] <= MaxSuppCount then R <- R U {{i}}
6.      ExploreBranch({i}, index(i) + 1, singleCount[i])
7.  return R

Procedure ExploreBranch(X, startIdx, parentSupp):
8.  if |X| >= K or parentSupp < MinSuppCount then return
9.  for p <- startIdx to |activeItems| - 1 do
10.     e <- activeItems[p]
11.     if min(parentSupp, singleCount[e]) < MinSuppCount then continue  // Cat nhanh bang Can tren
12.     X' <- X U {e}
13.     actualSupp <- SuppCount(D, X')
14.     if actualSupp < MinSuppCount then continue
15.     if actualSupp <= MaxSuppCount then R <- R U {X'}
16.     ExploreBranch(X', p + 1, actualSupp)
```

**Mã giả biến thể `FPGrowthRareMining`:**

```text
Algorithm 2: FPGrowthRareMining(D, MaxSuppCount, MinSuppCount, K)
1.  Xay dung F-List sap xep giam dan cac item co support >= MinSuppCount
2.  Chen tung giao dich da sap theo F-List vao cay FP-Tree kem nodeLink trong HeaderTable
3.  Goi MineFPTree(RootTree, suffix = {})

Procedure MineFPTree(Tree, suffix):
4.  Duyet nguoc HeaderTable cua Tree tu muc co support thap den cao:
5.      pattern <- suffix U {item}
6.      if |pattern| <= K and MinSuppCount <= Header[item].support <= MaxSuppCount then
7.          R <- R U {pattern}
8.      if |pattern| < K then
9.          Thu thap ConditionalPatternBase bang cach lan nguoc node.parent tu nodeLink
10.         CondTree <- BuildFPTree(ConditionalPatternBase, MinSuppCount)
11.         if CondTree != null then MineFPTree(CondTree, pattern)
```

### 3.3.2 Giai đoạn 2: Khử mẫn cảm dữ liệu và Định lý Hội tụ
Thuật toán **Hybrid Optimal** đề xuất thực hiện qua 3 bước phối hợp:
1. Sắp xếp các tập $S \in \mathcal{S}$ theo $(\text{SuppCount}(S), |S|)$ tăng dần để xử lý các tập ít giao dịch trước, tận dụng hiệu ứng ẩn gián tiếp cho các tập khác.
2. Với mỗi $S$, trong khi $\text{SuppCount}_{\mathcal{D}'}(S) > 0$, sắp xếp các giao dịch chứa $S$ theo mức độ rủi ro $\text{TxRisk}(T) = |\{R \in \mathcal{R}_{ns} \mid R \subseteq T\}|$ tăng dần để ưu tiên chỉnh sửa giao dịch chứa ít mẫu lành tính nhất.
3. Trong giao dịch $T$ được chọn, loại bỏ phần tử $v^* \in S$ đạt điểm cực đại theo công thức $\text{Score}(v \mid T, \mathcal{S}_{rem}) = 1.0 \cdot \text{Cov}(v, \mathcal{S}_{rem}) - 1.5 \cdot \text{LocalSE}(v, T, \mathcal{R}_{ns})$.

*Định lý hội tụ ($HF = 0\%$):* Mỗi thao tác xóa một phần tử $v^* \in S$ khỏi giao dịch $T \supseteq S$ làm $\text{SuppCount}(S)$ giảm đi đúng $1$ đơn vị. Vì $\text{SuppCount}(S)$ là số nguyên dương hữu hạn, vòng lặp luôn kết thúc sau tối đa $\sum_{S \in \mathcal{S}} \text{SuppCount}(S)$ bước và đảm bảo tuyệt đối $HF = 0.00\%$.

## 3.4 Cơ sở lựa chọn ba thuật toán khai thác

Việc đặt *Branch-and-Bound*, *Apriori* và *FP-Growth* trong cùng một khung thử nghiệm cho phép kiểm chứng chéo độ khớp nghiệm 100% theo cùng định nghĩa tập hiếm, đồng thời đánh giá thực nghiệm sự chênh lệch thời gian thực thi và bộ nhớ trên cả dữ liệu thưa lẫn dữ liệu dày.

## 3.5 Cơ sở lựa chọn bốn chiến lược khử mẫn cảm

Việc triển khai song song *Random*, *Min-Cost*, *Max-Coverage* và *Hybrid Optimal* giúp định lượng rõ ràng câu hỏi nghiên cứu: khi cùng bắt buộc $HF = 0.00\%$, cách chọn phần tử nạn nhân khác nhau ảnh hưởng thế nào đến số giao dịch sửa đổi ($MC$), lượng tri thức mất mát ($SE$), tập hiếm giả ($GR$) và độ méo dữ liệu ($DD$).

## 3.6 Mối liên hệ giữa tài liệu nghiên cứu và sản phẩm

| Nội dung nghiên cứu | Thành phần triển khai trong dự án |
|---|---|
| Mô hình giao dịch & Tập mục | `Transaction.java`, `Itemset.java` |
| Đọc/Tiền xử lý SPMF & UCI CSV | `DatasetReader.java`, `src/lib/dataProcessor.ts` |
| Khai thác bằng Branch-and-Bound | `BranchAndBoundMiner.java` |
| Khai thác bằng Apriori | `AprioriMiner.java` |
| Khai thác bằng FP-Growth | `FPGrowthMiner.java` |
| Khử mẫn cảm (4 biến thể) | `PPRIMSanitizer.java` |
| Đo 7 chỉ số & bộ nhớ Heap | `Metrics.java`, `MemoryTracker.java` |
| Điều phối CLI & 3 Client thực nghiệm | `Main.java`, `Experiment1..3*Client.java` |
| Giao diện Web 5 giai đoạn | `Step1Upload.tsx` – `Step5Report.tsx` |

*Bảng 4. Mối liên hệ giữa nội dung nghiên cứu và thành phần triển khai.*

## 3.7 Đối chiếu với bài báo gốc và điểm cải tiến của PPRIM-Explorer

Công trình gốc nhóm **F0** được tham chiếu trực tiếp là bài báo của **Y. Gui, W. Gan, Y. Wu và P. S. Yu (2024)**, *“Privacy preserving rare itemset mining”*, đăng trên tạp chí *Information Sciences* (tập 662, bài 120262, DOI: `10.1016/j.ins.2024.120262`) [1].
- **Nội dung kế thừa từ bài báo gốc:** Định nghĩa không gian tập hiếm nằm trong cận hỗ trợ $[MinSuppCount, MaxSuppCount]$; bài toán biến đổi $\mathcal{D} \to \mathcal{D}'$ nhằm che giấu toàn bộ tập nhạy cảm $\mathcal{S}$ ($HF = 0\%$); và tư tưởng phân biệt các chiến lược chọn phần tử nạn nhân giảm chi phí tác dụng phụ (*Min-Cost* / *Max-Coverage* tương đồng hướng tiếp cận tối thiểu mất mát thông tin của LT-MIN / LT-MAX).
- **Nội dung mở rộng và đóng góp riêng của đồ án PPRIM-Explorer:**
  1. **Kiểm chứng chéo 3 thuật toán khai thác thuần:** Triển khai đồng thời *Branch-and-Bound*, *Apriori* và *FP-Growth* trên cùng giao diện kiểm chứng độ khớp 100% và đo đạc thời gian + bộ nhớ JVM (*Heap Memory*).
  2. **Đề xuất biến thể `Hybrid Optimal` (`PPRIMSanitizer.java`):** Bổ sung cơ chế sắp xếp thứ tự ưu tiên giao dịch theo độ rủi ro $\text{TxRisk}(T)$ và hàm điểm kết hợp trọng số $(1.0, 1.5)$.
  3. **Bổ sung bộ chỉ số đánh giá mở rộng:** Ngoài $HF, MC, SE, \text{Runtime}$, hệ thống tái khai thác $\mathcal{D}'$ bằng `FPGrowthMiner` để đo thêm **Ghost Rare Itemsets ($GR$)**, **Data Distortion ($DD\%$)** và **Memory (MB)**.

---

# CHƯƠNG 4. PHÂN TÍCH YÊU CẦU VÀ THIẾT KẾ HỆ THỐNG

## 4.1 Tổng quan hệ thống

**PPRIM-Explorer** được thiết kế theo mô hình hai lớp song hành: (1) Bộ máy thực nghiệm lõi **Java SE 25 CLI** chuyên chạy đối chứng quy mô lớn trên tập SPMF/CSV và xuất CSV thống kê cho Python; và (2) Ứng dụng **Web Full-Stack (React + Express.js)** trực quan hóa quy trình 5 giai đoạn liên tiếp: Tải dữ liệu → Cấu hình & Khai thác → Chọn tập nhạy cảm → Ẩn dữ liệu → Báo cáo & Xuất kết quả.

## 4.2 Yêu cầu chức năng

1. **Chức năng tải dữ liệu:** Hỗ trợ 3 nguồn: tập mẫu chuẩn UCI Online Retail II (`online_retail_sample.csv`), tải tệp CSV/Excel của người dùng (hoặc SPMF `.txt` ở Java CLI), và trình sinh dữ liệu giao dịch mô phỏng (*Synthetic Retail Generator*). Hệ thống tự động loại bỏ đơn hủy (`InvoiceNo` bắt đầu bằng `C`), dòng thiếu mã và số lượng $\le 0$.
2. **Chức năng cấu hình và khai thác:** Cho phép thiết lập `MaxSupport`, `MinSupportCount`, `MaxItemsetSize`, chọn chạy đơn lẻ hoặc chạy so sánh đồng thời 3 thuật toán.
3. **Chức năng lựa chọn tập mục nhạy cảm:** Cung cấp bộ lọc tìm kiếm, chọn thủ công từng tập hoặc chọn nhanh theo số lượng/mẫu ngẫu nhiên, đánh dấu tách biệt rõ với tập hiếm lành tính.
4. **Chức năng khử mẫn cảm:** Chọn 1 trong 4 chiến lược (*Random*, *Min-Cost*, *Max-Coverage*, *Hybrid Optimal*) hoặc chạy Benchmark đối chiếu cả 4 chiến lược kèm biểu đồ khảo sát độ nhạy khi tăng $|S|$.
5. **Chức năng báo cáo và xuất kết quả:** Tổng hợp chỉ số, đối chiếu chi tiết từng giao dịch trước/sau khi chỉnh sửa (đánh dấu phần tử bị xóa) và xuất tệp CSV dữ liệu sạch, Excel, JSON, PDF hoặc gói mã nguồn ZIP.

## 4.3 Yêu cầu phi chức năng

- **Tính đúng đắn & nhất quán:** Cả 3 thuật toán khai thác phải cho kết quả trùng khớp 100% khi cùng tham số.
- **Tính độc lập thuật toán:** Bộ máy Java SE 25 không phụ thuộc bất kỳ thư viện bên ngoài hay Maven/Gradle nào.
- **Tính dễ sử dụng & trực quan:** Quy trình phân tách rõ ràng theo từng giai đoạn, có hướng dẫn sử dụng tích hợp và cảnh báo lỗi đầu vào rõ ràng.
- **Khả năng mở rộng & triển khai:** Tổ chức mô-đun theo lớp Server/Client (Java) và Controller/Service (Node.js), đóng gói sẵn sàng bằng Docker Compose.

## 4.4 Kiến trúc tổng thể

```mermaid
flowchart TB
    U["Người dùng / Giảng viên"] --> WEB["Tầng Giao diện Web\n(React + TypeScript + Tailwind + Recharts)"]
    U --> CLI["Java SE 25 CLI\n(Main.java + 3 Experiment Clients)"]
    WEB <-->|"REST API JSON"| API["Tầng Máy chủ Express.js\n(routes + controllers + services)"]
    CLI --> CORE["Tầng Thuật toán Lõi Java SE 25\n(BranchAndBound, Apriori, FPGrowth, PPRIMSanitizer)"]
    API --> DATA["Tầng Dữ liệu & Báo cáo\n(public/data/*.csv, data/input/*.txt, data/output/*.csv)"]
    CORE --> DATA
    DATA --> PY["Python Analytics\n(analyze_and_plot.py -> 4 Biểu đồ 300 DPI)"]
```

*Hình 1. Kiến trúc tổng thể hệ thống PPRIM-Explorer.*

- **Tầng giao diện (`src/`):** `App.tsx` quản lý trạng thái quy trình qua 5 màn hình `Step1Upload.tsx`, `Step2Mining.tsx`, `Step3Sensitive.tsx`, `Step4Sanitize.tsx`, `Step5Report.tsx`.
- **Tầng máy chủ (`server/`):** Sử dụng Express.js tổ chức theo `routes/` → `controllers/` → `services/`.
- **Tầng thuật toán lõi (`java/src/com/pprim/`):** Chứa các Server classes (`mining/`, `sanitize/`, `io/`, `model/`) và 3 Client thực nghiệm (`client/`).
- **Tầng dữ liệu & phân tích (`data/`, `python/`):** Lưu trữ dữ liệu đầu vào (`retail_spmf_2k.txt`, `dense_spmf_1k.txt`, `online_retail_sample.csv`), file kết quả CSV và biểu đồ sinh từ Python.

## 4.5 Thiết kế luồng xử lý

```mermaid
flowchart LR
    S1["1. Tải dữ liệu\n(CSV/Excel/SPMF)"] --> S2["2. Tiền xử lý\n& Lọc đơn hủy"]
    S2 --> S3["3. Khai thác tập hiếm\n(B&B / Apriori / FP-Growth)"]
    S3 --> S4["4. Chọn tập nhạy cảm S"]
    S4 --> S5["5. Khử mẫn cảm\n(Random/MinCost/MaxCov/Hybrid)"]
    S5 --> S6["6. Tính HF, MC, SE,\nGR, DD, Runtime, Mem"]
    S6 --> S7["7. Trực quan hóa &\nXuất báo cáo / DB sạch"]
```

*Hình 2. Sơ đồ luồng xử lý quy trình 5 giai đoạn.*

## 4.6 Thiết kế các lớp Java theo kiến trúc Server / Client

| Tầng / Gói (`com.pprim.*`) | Lớp Java | Vai trò trong kiến trúc Server / Client |
|---|---|---|
| **Entry CLI** | `Main.java` | Điểm vào chương trình; cung cấp menu CLI tương tác (`[0]–[4]`) và parser tham số dòng lệnh (`--run-all`, `--exp`, `--dataset`, `--max-support`, `--sensitive`). |
| **Model** (`model/`) | `Transaction.java`, `Itemset.java`, `Metrics.java`, `MiningResult.java` | Đóng gói giao dịch, tập mục, bộ 7 chỉ số đánh giá ($HF, MC, SE, GR, DD, \text{Time}, \text{Mem}$) và kết quả benchmark khai thác. |
| **Server I/O** (`io/`) | `DatasetReader.java`, `ExperimentCsvWriter.java`, `MemoryTracker.java` | Đọc tự động SPMF `.txt` & UCI `.csv`; xuất báo cáo CSV & DB sau ẩn; đo bộ nhớ Heap JVM bằng `Runtime`. |
| **Server Mining** (`mining/`) | `BranchAndBoundMiner.java`, `AprioriMiner.java`, `FPGrowthMiner.java` | 3 lớp thuật toán khai thác thuần độc lập, cung cấp `mine(...)` và `mineWithBenchmark(...)`. |
| **Server Sanitize** (`sanitize/`) | `PPRIMSanitizer.java` | Cài đặt 4 biến thể khử mẫn cảm (`random`, `min_cost`, `max_coverage`, `hybrid_optimal`) và tái kiểm tra *Ghost Rare Itemsets*. |
| **Client Thực nghiệm** (`client/`) | `Experiment1MiningBenchmarkClient.java`, `Experiment2SanitizationCompareClient.java`, `Experiment3SensitivitySweepClient.java` | 3 lớp Client thực nghiệm độc lập gọi các Server classes, xuất trực tiếp `exp1..3_*.csv` vào `data/output/`. |

*Bảng 5. Thiết kế các lớp Java theo kiến trúc Server / Client.*

## 4.7 Thiết kế API Backend Express.js

| Phương thức & Đường dẫn | Controller xử lý | Dữ liệu đầu vào | Đầu ra phản hồi |
|---|---|---|---|
| `GET /api/health` | Inline Health Route | Không | Trạng thái container Docker, phiên bản hệ thống |
| `GET /api/dataset/sample` | `DatasetController.getSampleDataset` | Không | Danh sách giao dịch đã tiền xử lý từ `online_retail_sample.csv` + thống kê |
| `POST /api/dataset/preprocess` | `DatasetController.preprocessUploadedData` | Mảng dòng thô CSV/Excel | Danh sách giao dịch hợp lệ, số dòng lọc bỏ, metadata mặt hàng |
| `POST /api/mine` | `MiningController.runMining` | `transactions`, `algorithm`, `maxSupport`, `minSupportCount`, `maxItemsetSize` | Danh sách `itemsets` hiếm và `executionTime` (ms) |
| `POST /api/mine/compare` | `MiningController.compareAlgorithms` | `transactions`, `maxSupport`, `minSupportCount`, `maxItemsetSize` | Bảng so sánh tốc độ và tính khớp 3 thuật toán |
| `POST /api/sanitize` | `SanitizeController.runSanitize` | `transactions`, `sensitiveItemsets`, `allRareItemsets`, `variant`, `maxSupportRatio` | `sanitizedTransactions`, `metrics` (`hf, mc, se, ghostRareCount, distortionPercent, runtime`), `modifiedIds` |
| `POST /api/benchmark` | `SanitizeController.runBenchmark` | `transactions`, `sensitiveItemsets`, `allRareItemsets`, `maxSupportRatio` | Kết quả so sánh 4 biến thể (`random`, `min_cost`, `max_coverage`, `hybrid_optimal`) |
| `POST /api/sanitize/sweep` | `SanitizeController.runSensitivitySweep` | `transactions`, `allRareItemsets`, `maxSupportRatio`, `stepCount` | Chuỗi điểm khảo sát độ nhạy khi tăng $|S|$ |
| `GET /api/project/export-zip` | `ProjectController.exportSourceZip` | Không | Tệp nén `AY2627S1_DoAn_HuynhDuyKhanh.zip` toàn bộ mã nguồn |

*Bảng 6. Đặc tả API Backend Express.js (`server/routes/api.routes.ts`).*

## 4.8 Thiết kế báo cáo đầu ra

Hệ thống hỗ trợ hai luồng xuất báo cáo:
1. **Xuất thực nghiệm Java → Python:** Sinh các file CSV chuẩn (`exp1_mining_benchmark.csv`, `exp2_sanitization_comparison.csv`, `exp3_sensitivity_sweep.csv`), file giao dịch sau làm sạch dạng SPMF (`sanitized_*.txt`), bảng tóm tắt `summary_statistics.txt` và 4 biểu đồ PNG 300 DPI.
2. **Xuất trực tiếp trên Web:** Tải về file CSV cơ sở dữ liệu sau khử mẫn cảm, file Excel đa sheet, JSON cấu hình/kết quả và báo cáo PDF tổng hợp.

---

# CHƯƠNG 5. XÂY DỰNG VÀ CÀI ĐẶT CHƯƠNG TRÌNH

## 5.1 Môi trường phát triển và Công nghệ chính

Bộ mã nguồn Java SE 25 (`java/src/`) chỉ sử dụng thư viện chuẩn của JDK (`java.util.*`, `java.io.*`, `java.lang.*`), không sử dụng Maven, Gradle hay file `.jar` bên ngoài. Các thư viện đọc tệp và vẽ biểu đồ ở tầng Web/Python được tách biệt hoàn toàn với lõi thuật toán.

| Thành phần / Công nghệ | Vai trò trong hệ thống |
|---|---|
| **Java SE 25 (`javac`, `java`)** | Cài đặt 100% từ đầu bộ máy khai thác và khử mẫn cảm độc lập (không thư viện ngoài) |
| **Python 3 (`pandas`, `matplotlib`, `seaborn`)** | Xử lý thống kê các file CSV kết quả và sinh 4 biểu đồ 300 DPI phục vụ báo cáo |
| **React + TypeScript + Tailwind CSS** | Xây dựng giao diện Web tương tác 5 giai đoạn và trình tạo dữ liệu mô phỏng |
| **Express.js (`tsx`)** | Máy chủ REST API điều phối xử lý dữ liệu, khai thác và xuất gói dự án |
| **PapaParse & SheetJS (`xlsx`)** | Phân tích tệp CSV/Excel ở tầng giao diện Web và xuất bảng tính Excel |
| **Recharts & jsPDF** | Vẽ biểu đồ tương tác trực tiếp trên Web và xuất báo cáo PDF |
| **Docker & Docker Compose** | Đóng gói đồng bộ môi trường triển khai |

*Bảng 7. Công nghệ chính sử dụng trong hệ thống.*

## 5.2 Tiền xử lý dữ liệu

### 5.2.1 Mục đích
Loại bỏ các dòng nhiễu, giao dịch hủy và dòng thiếu thông tin trước khi xây dựng danh sách giao dịch chuẩn hóa cho thuật toán.

### 5.2.2 Quy trình trong chương trình Java (`DatasetReader.java`)
Lớp dịch vụ `DatasetReader.java` tự động nhận diện định dạng qua phần mở rộng hoặc cấu trúc tệp để gọi phương thức tương ứng:
1. **`loadUciCsv(path)`:** Đọc dòng tiêu đề bằng `BufferedReader`, ánh xạ tự động vị trí cột `InvoiceNo`, `StockCode`, `Quantity`; bỏ qua dòng rỗng, dòng thiếu mã sản phẩm, dòng có `InvoiceNo` bắt đầu bằng `C`/`c` (đơn hủy) và dòng có `Quantity <= 0`; sau đó gom nhóm các `StockCode` duy nhất theo `InvoiceNo` thành các đối tượng `Transaction`.
2. **`loadSpmfText(path)`:** Bỏ qua các dòng bình luận/metadata (`#`, `@`, `%`), tách các mã số nguyên cách nhau bằng khoảng trắng trên từng dòng thành một giao dịch chuẩn SPMF.

## 5.3 Cài đặt thuật toán khai thác

1. **`BranchAndBoundMiner.java`:** Sắp xếp `activeItems` theo từ điển, đệ quy khám phá nhánh theo chiều sâu kèm cắt nhánh bằng cận trên $\min(\text{parentSupp}, \text{singleCount}[e]) < MinSuppCount$.
2. **`AprioriMiner.java`:** Sinh ứng viên theo từng bậc kích thước $k=1..K$; giữ lại toàn bộ tập đạt $\ge MinSuppCount$ để nối ở bậc kế tiếp và lọc tập hiếm nằm trong $[MinSuppCount, MaxSuppCount]$.
3. **`FPGrowthMiner.java`:** Xây dựng cấu trúc `FPNode` và `HeaderTable` với liên kết `nodeLink`; đệ quy thu thập *Conditional Pattern Base* và dựng *Conditional FP-Tree* cho từng hậu tố đạt điều kiện.

## 5.4 Cài đặt khử mẫn cảm (`PPRIMSanitizer.java`)

Lớp `PPRIMSanitizer.java` nhận đầu vào gồm cơ sở dữ liệu $\mathcal{D}$, danh sách tập nhạy cảm $\mathcal{S}$, danh sách toàn bộ tập hiếm $\mathcal{R}(\mathcal{D})$, tên chiến lược và ngưỡng hỗ trợ; sau đó thực thi một trong bốn chiến lược:
1. **Random Victim (`random`):** Chọn ngẫu nhiên một phần tử $v \in S$ trong giao dịch chứa $S$ (dùng seed cố định `42L` khi chạy benchmark để đảm bảo tính tái lập).
2. **Min-Cost Victim (`min_cost`):** Đánh giá tác động lên các tập $R \in \mathcal{R}_{ns}$ cùng nằm trong giao dịch và chọn mục làm hỏng ít mẫu lành tính nhất.
3. **Max-Coverage Victim (`max_coverage`):** Chọn mục xuất hiện nhiều nhất trong các tập nhạy cảm $\mathcal{S}_{rem}$ chưa ẩn hết ngay tại giao dịch đó.
4. **Hybrid Optimal (`hybrid_optimal`):** Kết hợp sắp xếp tập nhạy cảm, ưu tiên giao dịch có $\text{TxRisk}(T)$ thấp nhất và tối đa hóa hàm điểm $1.0 \cdot \text{Cov} - 1.5 \cdot \text{LocalSE}$.

## 5.5 Bộ đo lường Metrics

Lớp `Metrics.java` đóng gói đầy đủ 7 thông số đánh giá cho mỗi lần khử mẫn cảm: $HF (\%)$, $MC$, $SE$, $GR$ (*Ghost Rare* tính bằng cách gọi lại `FPGrowthMiner` trên $\mathcal{D}'$), $DD (\%)$, `deletedItemsCount`, `runtimeSeconds` và `memoryMb`.

## 5.6 Cài đặt giao diện Web 5 giai đoạn

Giao diện Web điều hướng qua 5 thẻ tương ứng 5 giai đoạn:
- **Tải dữ liệu (`Step1Upload.tsx`):** Chọn dữ liệu mẫu UCI, tải tệp CSV/Excel từ máy hoặc mở trình tạo dữ liệu giao dịch mô phỏng.
- **Cấu hình & Khai thác (`Step2Mining.tsx`):** Thiết lập ngưỡng $MaxSupport$, $MinSupportCount$, kích thước tối đa và chạy đối chứng 3 thuật toán.
- **Chọn tập nhạy cảm (`Step3Sensitive.tsx`):** Tìm kiếm, lọc và đánh dấu các tập hiếm cần bảo vệ.
- **Ẩn dữ liệu (`Step4Sanitize.tsx`):** Chọn 1 trong 4 chiến lược (bao gồm *Hybrid Optimal*), chạy Benchmark so sánh hoặc chạy Sweep khảo sát độ nhạy theo $|S|$.
- **Báo cáo & Xuất kết quả (`Step5Report.tsx`):** Hiển thị biểu đồ, bảng đối chiếu chi tiết từng giao dịch trước/sau khi xóa mục và hỗ trợ xuất CSV sạch, Excel, JSON, PDF.

## 5.7 Cơ chế xuất báo cáo

Mọi bảng biểu và tệp xuất đều đọc trực tiếp từ kết quả tính toán thực tế của lần chạy hiện tại (không dùng số liệu tĩnh minh họa), ghi kèm siêu dữ liệu về tên tệp, ngưỡng cấu hình, số lượng tập hiếm và danh sách tập nhạy cảm.

## 5.8 Kết quả kiểm chứng thực tế mã nguồn

| STT | Hạng mục kiểm thử | Phương pháp kiểm chứng | Kết quả xác nhận |
|---|---|---|---|
| 1 | Đọc và làm sạch dữ liệu UCI CSV (`DatasetReader.loadUciCsv`) | Kiểm tra trên 999 dòng của `online_retail_sample.csv` | Đọc chính xác cột `InvoiceNo`, `StockCode`, `Quantity`; lọc đơn hủy `C...` và số lượng $\le 0$, thu được **316 giao dịch** hợp lệ, **50 mặt hàng**. |
| 2 | Đọc định dạng chuẩn SPMF (`DatasetReader.loadSpmfText`) | Kiểm tra trên `retail_spmf_2k.txt` và `dense_spmf_1k.txt` | Bỏ qua metadata `#/@/%`, phân tích đúng `2.000` giao dịch thưa (60 items) và `1.000` giao dịch dày (28 items). |
| 3 | Tính nhất quán nghiệm của 3 thuật toán khai thác | Chạy `Experiment1MiningBenchmarkClient` qua 12 tổ hợp *(3 dataset $\times$ 4 ngưỡng)* = **36 lượt chạy** | **36/36 lượt** đạt `matches_baseline = true` (`1.747` tập hiếm trên UCI ở $0.01$; `4.011` trên `retail_spmf_2k`; `3.143` trên `dense_spmf_1k` ở $0.05$). |
| 4 | Hiệu lực che giấu tập nhạy cảm ($HF$) | Tái kiểm tra $\text{SuppCount}_{\mathcal{D}'}(S)$ với mọi $S \in \mathcal{S}$ | **12/12 cấu hình** trong Thí nghiệm 2 và **40/40 cấu hình** trong Thí nghiệm 3 đều đạt **$HF = 0.00\%$**. |
| 5 | Tính chuẩn xác các chỉ số $MC, SE, GR, DD$ | Đối chiếu hàm đo trong `PPRIMSanitizer.java` và `src/lib/algorithms.ts` | $MC$ đếm đúng số giao dịch thay đổi; $SE$ kiểm tra theo ngưỡng $MinSuppCount$; $GR$ khai thác lại $\mathcal{D}'$ bằng `FPGrowthMiner`. |

*Bảng 8. Kết quả kiểm chứng thực tế mã nguồn.*

---

# CHƯƠNG 6. THIẾT KẾ THỰC NGHIỆM VÀ ĐÁNH GIÁ KẾT QUẢ

## 6.1 Môi trường và Công cụ Thực nghiệm

- **Chương trình thực thi thuật toán:** Bộ máy Java SE 25 thuần (`java/src/com/pprim/`), biên dịch bằng `javac` và chạy qua 3 Client độc lập không sử dụng thư viện khai phá bên ngoài.
- **Phương pháp đo đạc:**
  - *Thời gian thực thi (Runtime):* Đo bằng `System.nanoTime()` tính riêng pha thực thi thuật toán (tách biệt với thời gian đọc/ghi đĩa của `DatasetReader` và `ExperimentCsvWriter`).
  - *Bộ nhớ sử dụng (Memory - MB):* Đo qua lớp `MemoryTracker.java` dựa trên mức biến thiên JVM Heap (`totalMemory() - freeMemory()` quy đổi ra Megabyte).
- **Trực quan hóa kết quả:** Toàn bộ file CSV kết quả trong `data/output/` được xử lý thống kê và vẽ biểu đồ độ phân giải 300 DPI bằng script `python/analyze_and_plot.py` (`pandas`, `matplotlib`, `seaborn`).

## 6.2 Thiết kế Bộ Dữ liệu Kiểm thử

| Tập dữ liệu | Định dạng | Số giao dịch ($\|\mathcal{D}\|$) | Số mặt hàng ($\|\mathcal{I}\|$) | Độ dài TB giao dịch | Đặc trưng phân bố |
|---|---|---|---|---|---|
| `online_retail_sample.csv` | UCI CSV | 316 *(từ 999 dòng)* | 50 | 3,12 | Giao dịch bán lẻ thực tế UCI Online Retail II |
| `retail_spmf_2k.txt` | SPMF `.txt` | 2.000 | 60 | 4,22 | Dữ liệu thưa (*sparse*), giỏ hàng ngắn, độ phủ thấp |
| `dense_spmf_1k.txt` | SPMF `.txt` | 1.000 | 28 | 8,11 | Dữ liệu dày (*dense*), giao dịch dài, lặp nhiều mục |

*Bảng 9. Thông số 3 tập dữ liệu thực nghiệm (cấu hình: `maxItemsetSize = 3`; `minSupportCount = 1` cho UCI và `2` cho hai tập SPMF).*

## 6.3 Thí nghiệm 1: So sánh Hiệu năng 3 Thuật toán Khai thác Tập hiếm

### 6.3.1 Kịch bản thí nghiệm
Lớp `Experiment1MiningBenchmarkClient` thực thi lần lượt 3 thuật toán (**Branch-and-Bound**, **Apriori**, **FP-Growth**) trên cả 3 tập dữ liệu với 4 mức ngưỡng $MaxSupp \in \{0.005,\; 0.01,\; 0.02,\; 0.05\}$. Tổng cộng **36 lượt chạy**, lưu tại `data/output/exp1_mining_benchmark.csv`.

### 6.3.2 Kết quả định lượng thu được

| Tập dữ liệu | $MaxSupp$ | Số tập hiếm ($\|\mathcal{R}\|$) | B&B Time (ms) | Apriori Time (ms) | FP-Growth Time (ms) | Khớp nghiệm (`matches_baseline`) |
|---|---|---|---|---|---|---|
| `online_retail_sample.csv` | 0,005 | 1.383 | 111,91 | 170,50 | **25,44** | `true` (100%) |
| `online_retail_sample.csv` | 0,010 | 1.747 | 125,39 | 136,40 | **8,60** | `true` (100%) |
| `online_retail_sample.csv` | 0,020 | 1.780 | 109,60 | 98,62 | **5,64** | `true` (100%) |
| `online_retail_sample.csv` | 0,050 | 1.789 | 104,44 | 104,07 | **5,84** | `true` (100%) |
| `retail_spmf_2k.txt` | 0,005 | 3.760 | 1.782,01 | 1.982,89 | **23,94** | `true` (100%) |
| `retail_spmf_2k.txt` | 0,010 | 4.011 | 1.739,44 | 2.132,37 | **25,98** | `true` (100%) |
| `retail_spmf_2k.txt` | 0,020 | 4.123 | 3.802,48 | 2.990,39 | **26,76** | `true` (100%) |
| `retail_spmf_2k.txt` | 0,050 | 4.206 | 2.062,44 | 1.947,63 | **44,98** | `true` (100%) |
| `dense_spmf_1k.txt` | 0,005 | 604 | 146,23 | 187,96 | **49,81** | `true` (100%) |
| `dense_spmf_1k.txt` | 0,010 | 1.416 | 129,31 | 189,58 | **27,86** | `true` (100%) |
| `dense_spmf_1k.txt` | 0,020 | 2.260 | 165,54 | 192,91 | **41,55** | `true` (100%) |
| `dense_spmf_1k.txt` | 0,050 | 3.143 | 198,06 | 209,75 | **50,77** | `true` (100%) |

*Bảng 10. Kết quả đối chứng 3 thuật toán khai thác trong Thí nghiệm 1.*

> *(Sau khi chạy `python python/analyze_and_plot.py`, chèn hình `data/output/charts/fig1_mining_runtime_memory.png` và `data/output/charts/fig4_dataset_scalability.png` vào vị trí này).*

### 6.3.3 Phân tích kết quả Thí nghiệm 1
1. **Tính đúng đắn tuyệt đối:** Trên toàn bộ 12 cấu hình đo kiểm, cả 3 thuật toán đều tìm ra chính xác cùng một số lượng tập hiếm (`1.747` trên UCI tại `0.01`; `4.011` trên `retail_spmf_2k` tại `0.01`; `3.143` trên `dense_spmf_1k` tại `0.05`), khẳng định công thức cận trên của *Branch-and-Bound*, điều kiện lọc ứng viên của *Apriori* và phép chiếu cây điều kiện của *FP-Growth* hoàn toàn tương đương về mặt toán học.
2. **Hiệu năng vượt trội của FP-Growth:** Khi kích thước cơ sở dữ liệu tăng lên 2.000 giao dịch (`retail_spmf_2k.txt`), *Branch-and-Bound* và *Apriori* mất từ `1.739 ms` đến `3.802 ms` do chi phí quét danh sách giao dịch đếm hỗ trợ cho từng ứng viên mới. Trong khi đó, **FP-Growth** nhờ cấu trúc cây tiền tố nén và *Conditional Pattern Base* chỉ mất **`23,94 ms – 44,98 ms`** (**nhanh hơn 45 đến 142 lần**) và tiêu thụ bộ nhớ Heap rất thấp trên tập thưa (`0,20 MB – 0,95 MB`).
3. **Ảnh hưởng của mật độ dữ liệu:** Trên `dense_spmf_1k.txt`, khi tăng $MaxSupp$ từ `0,005` lên `0,05`, số tập hiếm tăng gấp 5,2 lần (từ `604` lên `3.143`) kéo theo thời gian chạy của cả 3 thuật toán đều tăng nhẹ, nhưng *FP-Growth* vẫn giữ ổn định quanh mức ~50 ms.

## 6.4 Thí nghiệm 2: So sánh 4 Chiến lược Khử mẫn cảm Dữ liệu

### 6.4.1 Kịch bản thí nghiệm
Lớp `Experiment2SanitizationCompareClient` chọn cố định $|S| = 10$ tập mục hiếm nhạy cảm (`MaxSupport = 0.01` cho `online_retail_sample.csv` và `retail_spmf_2k.txt`; `MaxSupport = 0.05` cho `dense_spmf_1k.txt`) để chạy đối chứng 4 biến thể: **Random Victim**, **Min-Cost Victim**, **Max-Coverage Victim**, và **Hybrid Optimal (đề xuất)**. Kết quả lưu tại `data/output/exp2_sanitization_comparison.csv`.

### 6.4.2 Bảng kết quả so sánh 4 biến thể

| Tập dữ liệu | Biến thể | $HF$ (%) | $MC$ (GD sửa) | $SE$ (Mẫu mất) | Ghost Rare | Distortion (%) | Deleted Items | Runtime (s) |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| `online_retail_sample.csv` | `random` | 0,00 | **6** | **13** | **2** | 0,71 | 7 | 0,062 |
| `online_retail_sample.csv` | `min_cost` | 0,00 | **6** | 17 | 3 | **0,61** | **6** | 0,028 |
| `online_retail_sample.csv` | `max_coverage` | 0,00 | **6** | 17 | 3 | **0,61** | **6** | 0,024 |
| `online_retail_sample.csv` | **`hybrid_optimal`** | **0,00** | **6** | 17 | 3 | **0,61** | **6** | 0,057 |
| `retail_spmf_2k.txt` | `random` | 0,00 | 16 | 27 | 1 | 0,21 | 18 | 0,435 |
| `retail_spmf_2k.txt` | `min_cost` | 0,00 | **16** | **14** | 1 | **0,19** | **16** | 0,509 |
| `retail_spmf_2k.txt` | `max_coverage` | 0,00 | **16** | 16 | **0** | **0,19** | **16** | 0,389 |
| `retail_spmf_2k.txt` | **`hybrid_optimal`** | **0,00** | **16** | **14** | 1 | **0,19** | **16** | 0,481 |
| `dense_spmf_1k.txt` | `random` | 0,00 | 17 | 2 | 2 | 0,22 | 18 | 0,215 |
| `dense_spmf_1k.txt` | `min_cost` | 0,00 | **17** | **0** | 2 | **0,21** | **17** | 0,190 |
| `dense_spmf_1k.txt` | `max_coverage` | 0,00 | **17** | **0** | **1** | **0,21** | **17** | 0,184 |
| `dense_spmf_1k.txt` | **`hybrid_optimal`** | **0,00** | **17** | **0** | 2 | **0,21** | **17** | 0,204 |

*Bảng 11. Kết quả so sánh 4 chiến lược khử mẫn cảm trong Thí nghiệm 2.*

> *(Sau khi chạy `python python/analyze_and_plot.py`, chèn hình `data/output/charts/fig2_sanitization_comparison.png` vào vị trí này).*

### 6.4.3 Phân tích kết quả Thí nghiệm 2
1. **Bảo mật tuyệt đối ($HF = 0.00\%$):** Toàn bộ 12 lượt thử nghiệm đều che giấu thành công 100% các tập nhạy cảm $\mathcal{S}$.
2. **Giảm mạnh tác dụng phụ ($SE$) và độ méo dữ liệu ($DD$):** Trên tập `retail_spmf_2k.txt` (4.011 tập hiếm), phương pháp cơ sở *Random* làm xóa dư thừa (`18` item), gây mất tới **`27`** tập hiếm không nhạy cảm. Trong khi đó, **Hybrid Optimal** và *Min-Cost* chỉ xóa đúng **`16`** item (`Distortion = 0,19%`) và giảm $SE$ xuống còn **`14`** (giảm **48,15%** tổn thất tri thức so với *Random*).
3. **Trên dữ liệu dày (`dense_spmf_1k.txt`):** Nhờ có nhiều giao dịch chứa ngưỡng hỗ trợ dư trên `MinSupportCount = 2`, cả *Min-Cost*, *Max-Coverage* và **Hybrid Optimal** đều đạt kết quả lý tưởng **$SE = 0$** (bảo toàn 100% tập hiếm lành tính), trong khi *Random* vẫn làm mất 2 mẫu lành tính và xóa dư 1 item.

## 6.5 Thí nghiệm 3: Phân tích Độ nhạy theo Số lượng Tập Nhạy cảm ($|S|$)

### 6.5.1 Kịch bản thí nghiệm
Lớp `Experiment3SensitivitySweepClient` chạy trên tập `retail_spmf_2k.txt` ($MaxSupp = 0.01$) và tăng dần số lượng tập nhạy cảm $|S|$ từ `2` đến `20` (bước nhảy `2`), lưu tại `data/output/exp3_sensitivity_sweep.csv`.

### 6.5.2 Kết quả khảo sát tại các mốc tiêu biểu

| $\|S\|$ | Biến thể | $HF$ (%) | $MC$ | $SE$ | Ghost Rare | Distortion (%) |
|---:|---|---:|---:|---:|---:|---:|
| **4** | `random` | 0,00 | 6 | 23 | 0 | 0,09 |
| **4** | `min_cost` / `hybrid_optimal` | 0,00 | 6 | **11** | 0 | **0,07** |
| **8** | `random` | 0,00 | 13 | 14 | 1 | 0,17 |
| **8** | `min_cost` / `hybrid_optimal` | 0,00 | 13 | **13** | **0** | **0,15** |
| **12** | `random` | 0,00 | 19 | 14 | 1 | 0,23 |
| **12** | `min_cost` / `hybrid_optimal` | 0,00 | 19 | **13** | 1 | 0,23 |
| **16** | `random` | 0,00 | 26 | 35 | 0 | 0,31 |
| **16** | `hybrid_optimal` | 0,00 | 26 | **24** | 0 | 0,31 |
| **18** | `random` | 0,00 | 29 | 35 | 0 | 0,37 |
| **18** | `hybrid_optimal` | 0,00 | 29 | **23** | 0 | **0,34** |
| **20** | `random` | 0,00 | 33 | 34 | 1 | 0,41 |
| **20** | `max_coverage` | 0,00 | 33 | **25** | **0** | **0,39** |
| **20** | `hybrid_optimal` | 0,00 | 33 | **28** | **0** | **0,39** |

*Bảng 12. Kết quả khảo sát độ nhạy theo $|S|$ trong Thí nghiệm 3.*

> *(Sau khi chạy `python python/analyze_and_plot.py`, chèn hình `data/output/charts/fig3_sensitivity_sweep.png` vào vị trí này).*

### 6.5.3 Nhận xét xu hướng độ nhạy
- Khi $|S|$ tăng gấp 10 lần (từ 2 lên 20 tập nhạy cảm), số giao dịch cần sửa ($MC$) tăng gần như tuyến tính từ `3` lên `33` giao dịch (chỉ chiếm **1,65%** trên 2.000 giao dịch), và độ méo dữ liệu luôn giữ ở mức cực thấp dưới **0,40%** đối với các chiến lược thông minh.
- Ở các ngưỡng $|S|$ lớn (`16, 18, 20`), thuật toán **Random** gây tổn thất tri thức nghiêm trọng ($SE = 34\text{–}35$), trong khi **Hybrid Optimal** giảm ổn định $SE$ xuống còn `23–28` (tại $|S|=18$, `hybrid_optimal` đạt $SE=23$, thấp nhất trong cả 4 biến thể, đồng thời giữ *Ghost Rare* = 0).

---

# CHƯƠNG 7. HƯỚNG DẪN CÀI ĐẶT VÀ SỬ DỤNG ỨNG DỤNG

## 7.1 Yêu cầu Môi trường và Cấu trúc Dự án

- **Chạy bộ máy thuật toán lõi (bắt buộc):** Oracle **JDK 25** (`java`, `javac`). Không yêu cầu Maven, Gradle hay thư viện `.jar` ngoài.
- **Chạy phân tích & vẽ biểu đồ báo cáo:** **Python 3.10+** cùng `pandas`, `matplotlib`, `seaborn` (`python/requirements.txt`).
- **Chạy giao diện Web minh họa (tùy chọn):** **Node.js 20+** hoặc **Docker Desktop**.
- **Cấu trúc thư mục chính:**
  - `java/src/com/pprim/`: Mã nguồn Java SE 25 (Server classes + 3 Client thí nghiệm + `Main.java`).
  - `data/input/`: Dữ liệu đầu vào chuẩn SPMF (`.txt`) và hướng dẫn tải bộ lớn (`README_DATA.md`).
  - `data/output/`: Lưu các bảng CSV kết quả thực nghiệm, DB sau làm sạch và thư mục `charts/`.
  - `python/`: Script phân tích thống kê và sinh 4 biểu đồ 300 DPI (`analyze_and_plot.py`).
  - `src/` & `server/`: Giao diện Web React + TypeScript và API Express.js.

## 7.2 Hướng dẫn Biên dịch và Chạy Chương trình Java SE 25 CLI

### Trên Windows (PowerShell / VS Code Terminal)
1. **Cách 1 — Dùng script PowerShell có sẵn:**
   ```powershell
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   .\java\run.ps1
   ```
   *(Hoặc chạy tự động toàn bộ 3 thí nghiệm để xuất CSV: `.\java\run.ps1 --run-all`)*
2. **Cách 2 — Biên dịch và chạy trực tiếp bằng lệnh `javac` / `java`:**
   ```powershell
   New-Item -ItemType Directory -Force -Path java\bin
   javac -d java\bin -sourcepath java\src java\src\com\pprim\Main.java java\src\com\pprim\client\*.java
   java -cp java\bin com.pprim.Main
   ```

### Trên Linux / macOS (Bash)
```bash
./java/run.sh --run-all
```

### Menu tương tác và Tham số Dòng lệnh
- Khi mở ở chế độ tương tác, chương trình hiển thị menu `[1]` (Thí nghiệm 1), `[2]` (Thí nghiệm 2), `[3]` (Thí nghiệm 3), `[4]` (Chạy toàn bộ và xuất CSV), `[0]` (Thoát).
- Truyền tham số tùy biến trực tiếp bộ dữ liệu và ngưỡng:
  ```powershell
  java -cp java\bin com.pprim.Main --exp 2 --dataset data/input/dense_spmf_1k.txt --max-support 0.05 --sensitive 12
  ```

## 7.3 Hướng dẫn Chạy Python Phân tích và Vẽ Biểu đồ

Sau khi đã có các file CSV trong `data/output/`:
```powershell
python -m pip install -r python/requirements.txt
python python/analyze_and_plot.py
```
Kết quả sinh ra gồm `data/output/summary_statistics.txt` và 4 ảnh biểu đồ 300 DPI trong `data/output/charts/`.

## 7.4 Hướng dẫn Chạy Giao diện Web Minh họa

- **Khởi chạy trực tiếp qua Node.js:**
  ```powershell
  npm install
  npm run dev
  ```
  Sau đó mở trình duyệt tại `http://localhost:3000`.
- **Hoặc khởi chạy qua Docker Compose:**
  ```powershell
  docker compose up -d --build
  ```
- **Quy trình thao tác 5 giai đoạn trên Web:** *(1) Tải dữ liệu* (chọn mẫu UCI, tải file CSV/Excel hoặc sinh dữ liệu giả lập) → *(2) Cấu hình & Khai thác* (chọn ngưỡng, chạy hoặc so sánh 3 thuật toán) → *(3) Chọn tập nhạy cảm* → *(4) Ẩn dữ liệu* (chọn 1 trong 4 biến thể gồm *Hybrid Optimal*) → *(5) Báo cáo & Xuất kết quả* (xem biểu đồ, đối chiếu giao dịch trước/sau và tải CSV sạch/Excel/JSON/PDF).

---

# CHƯƠNG 8. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

## 8.1 Kết luận Đạt được

Đề tài **PPRIM-Explorer** đã hoàn thành đầy đủ các mục tiêu nghiên cứu và triển khai đề ra:
1. **Về mặt lý thuyết:** Hệ thống hóa bài toán khai thác tập mục hiếm bảo toàn quyền riêng tư (PPRIM), phân tầng rõ tài liệu liên quan theo mức độ **F0/F1/F2**, phát biểu hình thức toán học Input/Output, chứng minh điều kiện cắt tỉa cận trên cho *Branch-and-Bound* và thiết lập hệ thống 7 chỉ số đánh giá toàn diện ($HF, MC, SE, GR, DD, \text{Runtime}, \text{Memory}$).
2. **Về mặt giải thuật & lập trình Java SE 25:** Cài đặt **100% từ đầu** không dùng thư viện ngoài theo kiến trúc tách biệt **Server classes** và **Client classes**, có đầy đủ Javadoc tiêu chuẩn. Ba thuật toán *Branch-and-Bound*, *Apriori*, *FP-Growth* đạt tỷ lệ khớp nghiệm **100%**, trong đó *FP-Growth* cho tốc độ vượt trội hàng chục đến hơn 100 lần. Chiến lược cải tiến đề xuất **Hybrid Optimal** đạt $HF = 0.00\%$ tuyệt đối, giảm tới **48,15%** tác dụng phụ $SE$ trên dữ liệu thưa `retail_spmf_2k` và đạt $SE = 0$ trên dữ liệu dày `dense_spmf_1k` với độ méo dữ liệu dưới **0,22%**.
3. **Về mặt công cụ & khả năng kiểm chứng:** Hoàn thiện quy trình tự động hóa khép kín từ bộ máy Java xuất CSV/DB sạch → Python phân tích vẽ hình 300 DPI → Giao diện Web trực quan hóa kết quả.

## 8.2 Hạn chế của Hệ thống Hiện tại

- Phương pháp *Random Victim* chịu ảnh hưởng của yếu tố ngẫu nhiên nếu không cố định seed giữa các lần chạy đơn lẻ.
- Các bộ khai thác hiện tại biểu diễn giao dịch theo cấu trúc hàng ngang (`List<Transaction>`), do đó trên dữ liệu cực lớn hàng trăm nghìn giao dịch với ngưỡng $MaxSupp$ lớn, tốc độ đếm hỗ trợ của *Apriori* và *Branch-and-Bound* sẽ chậm hơn đáng kể so với cấu trúc dọc.
- Cơ chế khử mẫn cảm hiện tại đặt mục tiêu che giấu tuyệt đối ($\text{Supp}(S) = 0$) thay vì ngưỡng giảm hỗ trợ mềm ($\text{Supp}(S) < \tau$).

## 8.3 Hướng Phát triển Tiếp theo

1. **Tối ưu cấu trúc dữ liệu dạng dọc:** Áp dụng *TID-list / BitSet* cho `BranchAndBoundMiner` và bảng băm giao dịch cho `PPRIMSanitizer` để mở rộng thực nghiệm trên các bộ dữ liệu hàng trăm nghìn đến hàng triệu giao dịch của SPMF (*retail.txt*, *kosarak.txt*).
2. **Hỗ trợ ngưỡng che giấu linh hoạt ($\tau$-hiding) và trọng số lợi ích (*High-Utility Rare Itemset Hiding*):** Kết hợp giá trị lợi nhuận của mặt hàng (`UnitPrice × Quantity`) vào hàm chi phí nạn nhân để giảm thiểu tổn thất doanh thu/giá trị tri thức thực tế.
3. **Mở rộng bộ đọc Web UI:** Bổ sung khả năng tải lên trực tiếp file định dạng SPMF `.txt` ngay trên giao diện Web (hiện đã hỗ trợ trên Java CLI).

---

# TÀI LIỆU THAM KHẢO

### Nhóm F0 — Khai thác tập mục hiếm bảo toàn quyền riêng tư (PPRIM)
[1] Y. Gui, W. Gan, Y. Wu, and P. S. Yu, “Privacy preserving rare itemset mining,” *Information Sciences*, vol. 662, article 120262, Feb. 2024. DOI: `10.1016/j.ins.2024.120262`.

### Nhóm F1 — Khai thác tập hiếm (F1a) & Che giấu tri thức / Khử mẫn cảm dữ liệu (F1b)
[2] S. Menon and S. Sarkar, “Minimizing Information Loss and Preserving Privacy,” *Management Science*, vol. 53, no. 1, pp. 101–116, 2007. DOI: `10.1287/mnsc.1060.0603`.

[3] P. Krasadakis, V. S. Verykios, and E. Sakkopoulos, “A Survey on Algorithms and Software for the Frequent Itemset Hiding Problem,” in *Proceedings of the 15th International Conference on Information, Intelligence, Systems & Applications (IISA)*, Jul. 2024. DOI: `10.1109/IISA62523.2024.10786657`.

[6] L. Szathmary, A. Napoli, and P. Valtchev, “Towards Rare Itemset Mining,” in *Proceedings of the 19th IEEE International Conference on Tools with Artificial Intelligence (ICTAI)*, 2007, pp. 305–312. DOI: `10.1109/ICTAI.2007.30`.

[7] Y. S. Koh and N. Rountree, “Finding Sporadic Rules Using Apriori-Inverse,” in *Advances in Knowledge Discovery and Data Mining (PAKDD 2005)*, Lecture Notes in Computer Science, vol. 3518, Springer, 2005, pp. 97–106.

[8] S. Tsang, Y. S. Koh, and G. Dobbie, “RP-Tree: Rare Pattern Tree Mining,” in *Data Warehousing and Knowledge Discovery (DaWaK 2011)*, Lecture Notes in Computer Science, vol. 6862, Springer, 2011, pp. 277–288. DOI: `10.1007/978-3-642-23544-3_21`.

[9] A. Amiri, “Dare to share: Protecting sensitive knowledge with data sanitization,” *Decision Support Systems*, vol. 43, no. 1, pp. 181–191, Feb. 2007.

### Nhóm F2 — Khai thác tập mục kinh điển & Kho dữ liệu chuẩn
[4] R. Agrawal and R. Srikant, “Fast Algorithms for Mining Association Rules in Large Databases,” in *Proceedings of the 20th International Conference on Very Large Data Bases (VLDB)*, 1994, pp. 487–499.

[5] J. Han, J. Pei, and Y. Yin, “Mining Frequent Patterns without Candidate Generation,” in *Proceedings of the 2000 ACM SIGMOD International Conference on Management of Data*, 2000, pp. 1–12. DOI: `10.1145/342009.335372`.

[10] P. Fournier-Viger et al., “The SPMF Open-Source Data Mining Library Version 2,” in *Machine Learning and Knowledge Discovery in Databases (ECML PKDD 2016)*, Lecture Notes in Computer Science, vol. 9853, Springer, 2016, pp. 36–40. (Kho thuật toán & dữ liệu benchmark: `https://www.philippe-fournier-viger.com/spmf/`).
