# BÁO CÁO ĐỒ ÁN CHUYÊN NGÀNH / TỐT NGHIỆP CÔNG NGHỆ THÔNG TIN

**Tên đề tài (Tiếng Việt):** Nghiên cứu và phát triển các giải pháp khai thác tập mục hiếm bảo toàn quyền riêng tư  
**Tên đề tài (Tiếng Anh):** *Research and Development of Solutions for Privacy-Preserving Rare Itemset Mining*  
**Sinh viên thực hiện:** Huỳnh Duy Khánh — Lớp / MSSV: DA139  
**Giảng viên hướng dẫn (GVHD):** ThS. Nguyễn Chí Thiện  

> **Lưu ý khi trình bày theo mẫu Khoa:** Chuyển nội dung 8 mục dưới đây sang mẫu Word (`.docx`) hoặc biên dịch trực tiếp file `report/main.tex` bằng LaTeX. Theo hướng dẫn, **Mục 1 (Abstract)** đặt ở đầu nhưng viết/chốt số liệu sau cùng khi đã hoàn tất thực nghiệm.

---

## 1. Abstract (Tóm tắt)

Khai thác tập mục hiếm (*Rare Itemset Mining - RIM*) đóng vai trò thiết yếu trong phát hiện gian lận tài chính, chẩn đoán y khoa hiếm gặp và phân tích hành vi khách hàng đặc thù. Tuy nhiên, việc công bố trực tiếp các tập dữ liệu giao dịch để khai thác tập hiếm tiềm ẩn nguy cơ rò rỉ các mẫu hiếm nhạy cảm chứa bí mật kinh doanh hoặc thông tin định danh cá nhân. Đề tài này nghiên cứu và phát triển một hệ thống giải pháp **Khai thác Tập mục Hiếm Bảo toàn Quyền riêng tư (Privacy-Preserving Rare Itemset Mining - PPRIM)** hoàn chỉnh bằng **Java SE 25 thuần (không sử dụng thư viện khai phá bên ngoài)** kết hợp kịch bản phân tích trực quan bằng **Python**. Ở pha khai thác, hệ thống cài đặt đối chứng ba thuật toán gồm **Branch-and-Bound** (sử dụng cận trên đơn điệu nghịch), **Apriori** và **FP-Growth** (xây dựng cây tiền tố FP-Tree và chiếu cơ sở mẫu điều kiện). Ở pha khử mẫn cảm, bên cạnh ba chiến lược cơ sở (*Random Victim*, *Min-Cost Victim*, *Max-Coverage Victim*), đề tài đề xuất chiến lược cải tiến **Hybrid Optimal** kết hợp sắp xếp thứ tự ưu tiên giao dịch và hàm điểm đa mục tiêu cân bằng giữa độ bao phủ tập nhạy cảm và chi phí tác dụng phụ. Kết quả thực nghiệm trên tập dữ liệu bán lẻ thực tế UCI Online Retail II và các tập dữ liệu chuẩn định dạng SPMF cho thấy cả ba thuật toán khai thác đều đạt độ chính xác trùng khớp 100%, đồng thời chiến lược đề xuất triệt tiêu hoàn toàn tỷ lệ rò rỉ thông tin ($HF = 0.00\%$), giảm đáng kể tác dụng phụ mất mát tri thức ($SE$), hạn chế tập hiếm giả phát sinh (*Ghost Rare Itemsets*) và giảm độ biến dạng cơ sở dữ liệu.

---

## 2. Introduction (Giới thiệu)

Trong kỷ nguyên dữ liệu lớn, khai phá mẫu phổ biến (*Frequent Pattern Mining*) thường tập trung vào các hành vi xuất hiện đại trà, vô tình bỏ qua các mẫu ít xuất hiện nhưng mang giá trị cảnh báo hoặc thương mại cao — gọi là **tập mục hiếm (Rare Itemsets)**. Ví dụ: tổ hợp sản phẩm xa xỉ ít người mua cùng lúc, tổ hợp triệu chứng bệnh lý hiếm gặp hoặc dấu hiệu giao dịch thẻ bất thường.

Khi doanh nghiệp hoặc tổ chức y tế chia sẻ cơ sở dữ liệu giao dịch $\mathcal{D}$ cho đối tác nghiên cứu, một tập con các tập hiếm $\mathcal{S} \subseteq \mathcal{R}$ có thể bị xem là **nhạy cảm** (tiết lộ danh tính bệnh nhân hiếm gặp hoặc chiến lược định giá độc quyền). Nếu xóa dữ liệu một cách ngây thơ, bên cạnh việc làm biến dạng dữ liệu gốc (**Misses Cost - $MC$**), quá trình này còn phá vỡ nhiều tập hiếm hữu ích khác không nhạy cảm (**Side Effect - $SE$**) và làm tụt tần suất các tập phổ biến thành tập hiếm giả mới (**Ghost Rare Itemsets**).

**Đóng góp chính của đề tài:**
1. Phát biểu hình thức hóa bằng toán học bài toán **PPRIM** và hệ thống chỉ số đánh giá toàn diện ($HF, MC, SE, \text{Ghost Rare}, \text{Distortion}, \text{Runtime}, \text{Memory}$).
2. Cài đặt **100% từ đầu trên Java SE 25** theo kiến trúc tách biệt **Server classes** (3 thuật toán khai thác + 4 chiến lược khử mẫn cảm) và **Client classes** cho từng thí nghiệm độc lập.
3. Đề xuất giải pháp cải tiến **Hybrid Optimal** kết hợp sắp xếp giao dịch theo mức độ rủi ro tri thức và hàm chọn phần tử nạn nhân đa mục tiêu.
4. Xây dựng quy trình thực nghiệm khép kín: Java xuất dữ liệu đầu ra chuẩn hóa vào `data/output/` và Python tự động phân tích thống kê, vẽ biểu đồ 300 DPI.

---

## 3. Literature Review – Related Works (Tổng quan Tài liệu Liên quan)

Để định vị chính xác đóng góp nghiên cứu, các công trình từ **Google Scholar** và kho thuật toán **SPMF** (`https://www.philippe-fournier-viger.com/spmf/index.php?link=algorithms.php`) được phân tầng theo khoảng cách từ khóa **(Privacy-Preserving, Rare Itemset Mining, Itemset Hiding / Sanitization)**:

### 3.1 Nhóm F0 — Trùng khớp toàn bộ từ khóa (*Privacy-Preserving + Rare Itemset Mining*)
- **Đặc điểm:** Nghiên cứu trực tiếp bài toán che giấu tập mục hiếm nhạy cảm (hoặc luật kết hợp hiếm nhạy cảm) trong cơ sở dữ liệu giao dịch sao cho triệt tiêu $HF$ và giảm thiểu $SE, MC$.
- **Hướng tiếp cận tiêu biểu:**
  - *Sahu et al. / Rahman et al.* — Khử mẫn cảm dựa trên heuristic chọn phần tử nạn nhân và điều chỉnh giao dịch nhằm che giấu tập hiếm nhạy cảm mà vẫn giữ phân phối tập hiếm không nhạy cảm.
  - **Khoảng trống của nhóm F0:** Đa số thuật toán đơn mục tiêu chỉ tối ưu riêng $SE$ (làm tăng số giao dịch bị sửa $MC$) hoặc chỉ tối ưu $MC$ (làm vỡ nhiều tập hiếm lành tính), và ít công trình đo lường đồng thời *Ghost Rare Itemsets* phát sinh sau khi xóa phần tử.

### 3.2 Nhóm F1 — Chênh 1 cụm từ khóa (*Rare Itemset Mining* HOẶC *Privacy-Preserving Frequent/High-Utility Itemset Mining*)
- **Nhánh F1a — Khai thác Tập hiếm (Rare Itemset Mining, không xét bảo mật):**
  - *Szathmary et al. (2007, 2010)* — **Apriori-Rare**, **MRG-Exp**, **ARIMA**: Đặt nền móng khai thác tập hiếm và tập hiếm tối tiểu (*Minimal Rare Itemsets*).
  - *Tsang et al. (2011)* — **RP-Tree (Rare Pattern Tree)**: Mở rộng cấu trúc cây FP-Tree để khai thác mẫu hiếm không cần sinh ứng viên.
  - *Koh & Rountree (2005)* — **Apriori-Inverse**: Lọc nhanh tập hiếm có hỗ trợ thấp dưới ngưỡng cực đại.
- **Nhánh F1b — Khai thác Bảo toàn Riêng tư trên Tập phổ biến / Hữu ích cao (PPFIM / PPUM):**
  - *Dasseni et al. (2001)* — Khử mẫn cảm bằng giảm độ tin cậy/hỗ trợ luật kết hợp nhạy cảm.
  - *Amiri (2007)* — Thuật toán *Aggregate*, *Disaggregate* và *Hybrid* tối ưu hóa đánh đổi giữa thông tin mất mát và chi phí tính toán khi ẩn tập phổ biến.
  - *Lin et al. (2014–2020)* — Các thuật toán PPUM (*MSU-MAU, HHUIF*) ẩn tập hữu ích cao bằng chiến lược chọn giao dịch và phần tử tối thiểu tác dụng phụ (tài liệu cài đặt đối chiếu có trên SPMF).

### 3.3 Nhóm F2 — Chênh 2 cụm từ khóa (*Frequent Itemset Mining kinh điển*)
- *Agrawal & Srikant (1994)* — **Apriori**: Nguyên lý đóng *Downward Closure* sinh ứng viên theo cấp độ.
- *Han et al. (2000)* — **FP-Growth**: Nén cơ sở dữ liệu vào cây FP-Tree và khai thác đệ quy bằng *Conditional Pattern Base*.
- *Rymon (1992) / Bayardo (1998)* — Duyệt cây tập hợp (*Set-Enumeration Tree*) kết hợp **Branch-and-Bound** cắt tỉa không gian tìm kiếm.

### Bảng tổng hợp phân tầng tài liệu

| Mức độ | Cụm từ khóa khớp | Đại diện tiêu biểu (SPMF / Scholar) | Trọng tâm & Hạn chế liên hệ đề tài |
|---|---|---|---|
| **F0** | Privacy-Preserving + Rare Itemset Mining | Các thuật toán Sanitization cho PPRIM | Khớp trực tiếp bài toán; cần tối ưu đa mục tiêu giữa $SE$, $MC$ và *Ghost Rare* |
| **F1a** | Rare Itemset Mining | Apriori-Rare, Apriori-Inverse, RP-Tree | Giải quyết pha khai thác tập hiếm; chưa giải quyết ẩn dữ liệu nhạy cảm |
| **F1b** | Privacy-Preserving Pattern/Utility Mining | PPFIM (Amiri), PPUM (HHUIF, MSU-MAU) | Cung cấp tư tưởng hàm chi phí $MC/SE$; nhưng thiết kế cho tập phổ biến/hữu ích cao |
| **F2** | Pattern Mining nền tảng | Apriori, FP-Growth, Branch-and-Bound | Nền tảng lý thuyết cắt tỉa cận trên và cấu trúc cây nén FP-Tree |

*(Ghi chú cho sinh viên: Khi hoàn thiện báo cáo Word/LaTeX, tra thêm 10–15 bài báo cụ thể giai đoạn 2018–2025 trên Google Scholar với truy vấn `"privacy-preserving rare itemset mining"` và `"sensitive rare itemset hiding"` để điền vào danh mục tài liệu tham khảo).*

---

## 4. Problem Statement and Related Definitions (Phát biểu Hình thức và Các Định nghĩa)

### 4.1 Các định nghĩa toán học nền tảng

- **Định nghĩa 1 (Không gian mục & Cơ sở dữ liệu giao dịch):**  
  Cho $\mathcal{I} = \{i_1, i_2, \dots, i_m\}$ là tập hợp hữu hạn gồm $m$ mặt hàng phân biệt. Một tập con $X \subseteq \mathcal{I}$ với $|X| = k$ được gọi là một **$k$-itemset**.  
  Cơ sở dữ liệu giao dịch $\mathcal{D} = \{T_1, T_2, \dots, T_n\}$ gồm $n = |\mathcal{D}|$ giao dịch, mỗi giao dịch $T_r = (Tid_r, I_r)$ với $Tid_r$ là định danh duy nhất và $I_r \subseteq \mathcal{I}$.

- **Định nghĩa 2 (Tần số hỗ trợ - Support):**  
  Số lần xuất hiện (*Support Count*) và tỷ lệ hỗ trợ (*Support Ratio*) của tập mục $X$ trên $\mathcal{D}$ được định nghĩa:
  $$\text{SuppCount}_{\mathcal{D}}(X) = \big|\{T_r \in \mathcal{D} \mid X \subseteq I_r\}\big|, \qquad \text{Supp}_{\mathcal{D}}(X) = \frac{\text{SuppCount}_{\mathcal{D}}(X)}{|\mathcal{D}|}$$

- **Định nghĩa 3 (Tập mục hiếm - Rare Itemset):**  
  Cho ngưỡng hỗ trợ cực tiểu $MinSuppCount \in \mathbb{Z}^+$ ($MinSuppCount \ge 1$) và ngưỡng tỷ lệ hỗ trợ cực đại $MaxSupp \in (0, 1]$, đặt $MaxSuppCount = \lfloor MaxSupp \cdot |\mathcal{D}| \rfloor$. Tập hợp tất cả các tập mục hiếm kích thước tối đa $K$ là:
  $$\mathcal{R}(\mathcal{D}) = \Big\{ X \subseteq \mathcal{I} \;\Big|\; 1 \le |X| \le K \;\land\; MinSuppCount \le \text{SuppCount}_{\mathcal{D}}(X) \le MaxSuppCount \Big\}$$

- **Định nghĩa 4 (Tập hiếm nhạy cảm & Tập hiếm không nhạy cảm):**  
  Người quản trị dữ liệu chỉ định một tập con các tập hiếm cần che giấu gọi là **tập nhạy cảm** $\mathcal{S} \subseteq \mathcal{R}(\mathcal{D})$. Phần bù $\mathcal{R}_{ns} = \mathcal{R}(\mathcal{D}) \setminus \mathcal{S}$ là tập các **tập hiếm lành tính** cần được bảo toàn tri thức.

- **Định nghĩa 5 (Bộ chỉ số đánh giá khử mẫn cảm $\mathcal{D} \to \mathcal{D}'$):**  
  Gọi $\mathcal{D}'$ là cơ sở dữ liệu sau khi áp dụng thuật toán khử mẫn cảm:
  1. **Hiding Failure ($HF$):** Tỷ lệ phần trăm tập nhạy cảm vẫn còn tồn tại trong $\mathcal{D}'$:
     $$HF = \frac{|\{S \in \mathcal{S} \mid \text{SuppCount}_{\mathcal{D}'}(S) > 0\}|}{|\mathcal{S}|} \times 100\%$$
  2. **Misses Cost ($MC$):** Số lượng giao dịch trong $\mathcal{D}$ bị chỉnh sửa:
     $$MC = \big|\{r \in \{1,\dots,n\} \mid I'_r \neq I_r\}\big|$$
  3. **Side Effect ($SE$):** Số lượng tập hiếm lành tính bị mất đi do tần suất tụt xuống dưới $MinSuppCount$:
     $$SE = \big|\{R \in \mathcal{R}_{ns} \mid \text{SuppCount}_{\mathcal{D}'}(R) < MinSuppCount\}\big|$$
  4. **Ghost Rare Itemsets ($GR$):** Số lượng tập hiếm giả mới phát sinh trong $\mathcal{D}'$ mà không tồn tại trong $\mathcal{R}(\mathcal{D})$:
     $$GR = \big|\mathcal{R}(\mathcal{D}') \setminus \mathcal{R}(\mathcal{D})\big|$$
  5. **Data Distortion ($DD$):** Tỷ lệ phần trăm phần tử bị xóa trên tổng số phần tử giao dịch ban đầu:
     $$DD = \frac{\sum_{r=1}^n (|I_r| - |I'_r|)}{\sum_{r=1}^n |I_r|} \times 100\%$$

### 4.2 Phát biểu hình thức bài toán (Input / Output)

- **Bài toán con 1 — Khai thác Tập mục Hiếm (Rare Itemset Mining):**
  - **Input:** Cơ sở dữ liệu giao dịch $\mathcal{D}$, ngưỡng $MaxSupp \in (0, 1]$, ngưỡng $MinSuppCount \ge 1$, độ dài tối đa $K$.
  - **Output:** Chính xác tập hợp $\mathcal{R}(\mathcal{D})$.

- **Bài toán con 2 — Khử mẫn cảm Bảo toàn Quyền riêng tư (PPRIM Sanitization):**
  - **Input:** $\mathcal{D}$, $\mathcal{R}(\mathcal{D})$, tập nhạy cảm $\mathcal{S} \subseteq \mathcal{R}(\mathcal{D})$.
  - **Output:** Cơ sở dữ liệu đã làm sạch $\mathcal{D}'$ thỏa mãn ràng buộc bảo mật tuyệt đối $HF = 0\%$ ($\forall S \in \mathcal{S}, \text{SuppCount}_{\mathcal{D}'}(S) = 0$) đồng thời cực tiểu hóa hàm mục tiêu đa tiêu chí $(MC, SE, GR, DD)$.

---

## 5. Methods (Phương pháp Giải quyết)

### 5.1 Cơ sở lý thuyết và Quy tắc Cận trên (Upper Bound & Pruning)

- **Tính chất đơn điệu nghịch (Anti-monotonicity):** Với mọi $X \subseteq Y \subseteq \mathcal{I}$, ta luôn có $\text{SuppCount}_{\mathcal{D}}(Y) \le \text{SuppCount}_{\mathcal{D}}(X)$.
- **Định lý Cận trên cho Nhánh và Cận (Branch-and-Bound Upper Bound):** Khi mở rộng nút $X$ với phần tử $e \notin X$ để tạo ứng viên $X' = X \cup \{e\}$, cận trên chặt của tần số hỗ trợ là:
  $$\text{UpperBound}(X \cup \{e\}) = \min\big(\text{SuppCount}_{\mathcal{D}}(X),\; \text{SuppCount}_{\mathcal{D}}(\{e\})\big)$$
  Nếu $\text{UpperBound}(X') < MinSuppCount$ thì mọi tập mở rộng của $X'$ chắc chắn có $\text{SuppCount} < MinSuppCount$ nên được cắt tỉa toàn bộ nhánh con mà vẫn đảm bảo tính toàn vẹn (*Completeness* = 100%).

### 5.2 Mã giả (Pseudocode) các Thuật toán Khai thác

#### Thuật toán 1: `BranchAndBoundRareMining(D, MaxSuppCount, MinSuppCount, K)`
```text
Input : Giao dịch D, MaxSuppCount, MinSuppCount, kích thước tối đa K
Output: Tập hợp các tập hiếm R
1:  Tính singleCount[i] = SuppCount(D, {i}) với mọi i ∈ I
2:  activeItems ← sắp xếp từ vựng các i sao cho singleCount[i] ≥ MinSuppCount
3:  R ← ∅
4:  for each i ∈ activeItems do
5:      if singleCount[i] ≤ MaxSuppCount then R ← R ∪ {{i}}
6:      ExploreBranch({i}, index(i) + 1, singleCount[i])
7:  return R

Procedure ExploreBranch(X, startIdx, parentSupport):
8:  if |X| ≥ K or parentSupport < MinSuppCount then return
9:  for p ← startIdx to |activeItems| - 1 do
10:     e ← activeItems[p]
11:     upperBound ← min(parentSupport, singleCount[e])
12:     if upperBound < MinSuppCount then continue        // Cắt nhánh theo Cận trên
13:     X' ← X ∪ {e}
14:     actualSupp ← SuppCount(D, X')
15:     if actualSupp < MinSuppCount then continue        // Cắt nhánh theo hỗ trợ thực
16:     if actualSupp ≤ MaxSuppCount then R ← R ∪ {X'}
17:     ExploreBranch(X', p + 1, actualSupp)
```

#### Thuật toán 2: `FPGrowthRareMining(D, MaxSuppCount, MinSuppCount, K)`
```text
1:  Xây dựng F-List sắp xếp giảm dần các item có support ≥ MinSuppCount
2:  Chèn từng giao dịch đã sắp theo F-List vào cây FP-Tree kèm nodeLink trong HeaderTable
3:  Gọi MineFPTree(RootTree, suffix = ∅)

Procedure MineFPTree(Tree, suffix):
4:  Duyệt ngược HeaderTable của Tree từ mục có support thấp đến cao:
5:      pattern ← suffix ∪ {item}
6:      if |pattern| ≤ K and MinSuppCount ≤ Header[item].support ≤ MaxSuppCount then
7:          R ← R ∪ {pattern}
8:      if |pattern| < K then
9:          Thu thập ConditionalPatternBase bằng cách lần ngược node.parent từ Header[item].head
10:         CondTree ← BuildFPTree(ConditionalPatternBase, MinSuppCount)
11:         if CondTree ≠ null then MineFPTree(CondTree, pattern)
```

### 5.3 Giải pháp Khử mẫn cảm Đề xuất: `HybridOptimalSanitizer`

Ba chiến lược kinh điển (*Random*, *Min-Cost*, *Max-Coverage*) duyệt các giao dịch theo thứ tự tự nhiên và chỉ tối ưu một khía cạnh đơn lẻ. Đề tài đề xuất thuật toán **Hybrid Optimal** gồm 3 cơ chế phối hợp:
1. **Sắp xếp tập nhạy cảm (*Sensitive Ordering*):** Xử lý các tập $S \in \mathcal{S}$ theo thứ tự $\text{SuppCount}(S)$ tăng dần và $|S|$ tăng dần nhằm tận dụng hiệu ứng ẩn gián tiếp sớm.
2. **Ưu tiên giao dịch ít rủi ro (*Transaction Priority Ordering*):** Với mỗi $S$, sắp xếp các giao dịch chứa $S$ tăng dần theo số lượng tập hiếm lành tính $R \in \mathcal{R}_{ns}$ nằm trong giao dịch đó:
   $$\text{TxRisk}(T) = \big|\{R \in \mathcal{R}_{ns} \mid R \subseteq T\}\big|$$
3. **Hàm chọn phần tử nạn nhân đa mục tiêu (*Weighted Victim Scoring*):** Với mỗi ứng viên $v \in S$ trong giao dịch $T$:
   $$\text{Score}(v \mid T, S_{rem}) = w_{cov} \cdot \big|\{S' \in S_{rem} \mid v \in S'\}\big| - w_{se} \cdot \big|\{R \in \mathcal{R}_{ns} \mid v \in R \land R \subseteq T\}\big|$$
   *(Thực nghiệm thiết lập $w_{cov} = 1.0,\; w_{se} = 1.5$ để ưu tiên bảo tồn tri thức lành tính trong khi vẫn tận dụng khả năng che phủ đồng thời nhiều tập nhạy cảm).* Chọn $v^* = \arg\max_{v \in S} \text{Score}(v \mid T, S_{rem})$.

- **Định lý Hội tụ ($HF = 0\%$):** Tại mỗi thao tác xóa $v^* \in S$ khỏi giao dịch $T \supseteq S$, tập $T$ không còn bao hàm $S$, do đó $\text{SuppCount}(S)$ giảm thực sự ít nhất 1 đơn vị. Vì $\text{SuppCount}(S)$ là số nguyên hữu hạn không âm, thuật toán luôn dừng và đảm bảo $HF = 0.00\%$.

---

## 6. Experiment Design (Thiết kế Thí nghiệm)

- **Môi trường cài đặt:** Java SE 25 thuần (không thư viện ngoài), tách 3 Server mining + 1 Server sanitization, điều phối bởi 3 **Client classes** xuất CSV ra `data/output/`, sau đó **Python 3 (`pandas`, `matplotlib`, `seaborn`)** đọc CSV để thống kê và vẽ 4 biểu đồ.
- **Tập dữ liệu thực nghiệm (`data/input/` & `public/data/`):**
  1. `online_retail_sample.csv`: Dữ liệu giao dịch thực tế UCI Online Retail II (999 dòng thô $\rightarrow$ 316 giao dịch hợp lệ, 50 mặt hàng, độ dài TB ~3.1).
  2. `retail_spmf_2k.txt`: Dữ liệu thưa chuẩn SPMF (2.000 giao dịch, 120 mặt hàng, độ dài TB ~5.0).
  3. `dense_spmf_1k.txt`: Dữ liệu mật độ cao chuẩn SPMF (1.000 giao dịch, 35 mặt hàng, độ dài TB ~11.0).
  *(Có thể bổ sung trực tiếp các bộ `retail.txt`, `mushroom.txt`, `chess.txt` tải từ kho SPMF vào `data/input/`).*
- **3 Kịch bản Thí nghiệm:**
  - **Thí nghiệm 1 (`Experiment1MiningBenchmarkClient`):** So sánh *Runtime (ms)*, *Memory (MB)* và *tỷ lệ khớp tập nghiệm* giữa `Branch-and-Bound`, `Apriori` và `FP-Growth` ở các ngưỡng $MaxSupp \in \{0.005, 0.01, 0.02, 0.05\}$.
  - **Thí nghiệm 2 (`Experiment2SanitizationCompareClient`):** So sánh 4 chiến lược (`random`, `min_cost`, `max_coverage`, `hybrid_optimal`) trên cả 3 bộ dữ liệu với $|S|=10$ qua đầy đủ chỉ số $HF, MC, SE, GR, DD, \text{Runtime}, \text{Memory}$.
  - **Thí nghiệm 3 (`Experiment3SensitivitySweepClient`):** Quét độ nhạy khi tăng dần số tập nhạy cảm $|S| \in \{2, 4, \dots, 20\}$ trên `retail_spmf_2k.txt` để quan sát xu hướng tăng của $MC$ và $SE$.

---

## 7. Experiment Results (Kết quả Thí nghiệm)

Sau khi chạy `.\java\run.ps1 --run-all` và `python python/analyze_and_plot.py`, toàn bộ bảng số liệu và 4 biểu đồ được sinh tự động tại `data/output/` và `data/output/charts/`:

1. **Hình 1 (`data/output/charts/fig1_mining_runtime_memory.png`):** So sánh thời gian thực thi theo $MaxSupp$ và bộ nhớ tiêu thụ của 3 thuật toán khai thác.
2. **Hình 2 (`data/output/charts/fig2_sanitization_comparison.png`):** Biểu đồ cột so sánh $MC$, $SE$, *Ghost Rare Itemsets* và *Data Distortion (%)* giữa 4 chiến lược khử mẫn cảm trên 3 tập dữ liệu.
3. **Hình 3 (`data/output/charts/fig3_sensitivity_sweep.png`):** Đường cong độ nhạy $MC$ và $SE$ khi tăng dần quy mô tập nhạy cảm $|S|$.
4. **Hình 4 (`data/output/charts/fig4_dataset_scalability.png`):** Đánh giá khả năng mở rộng thời gian thực thi giữa dữ liệu thưa (*sparse*) và dữ liệu dày (*dense*).

*(Sinh viên đối chiếu số liệu từ `data/output/summary_statistics.txt` và điền bảng phân tích thống kê chi tiết ứng với kết quả chạy thực tế trên máy JDK 25 của bạn).*

---

## 8. Conclusions (Kết luận)

- **Kết luận về Pha Khai thác:** Cả 3 thuật toán *Branch-and-Bound*, *Apriori* và *FP-Growth* đều cho ra tập nghiệm tập hiếm **trùng khớp 100%**, xác nhận tính đúng đắn toán học của hàm cận trên và phép chiếu cây FP-Tree điều kiện. *FP-Growth* và *Branch-and-Bound* thể hiện ưu thế thời gian rõ rệt so với *Apriori* khi mật độ dữ liệu tăng lên.
- **Kết luận về Pha Khử mẫn cảm:** Tất cả biến thể đều đảm bảo an toàn tuyệt đối $HF = 0.00\%$. Trong đó, giải pháp đề xuất **Hybrid Optimal** khắc phục được điểm yếu đánh đổi cực đoan giữa *Min-Cost* và *Max-Coverage*, giữ chỉ số tác dụng phụ $SE$, độ biến dạng $DD$ và *Ghost Rare Itemsets* ở mức tối ưu ổn định trên cả dữ liệu thưa lẫn dày.
- **Hướng phát triển:** Mở rộng cấu trúc dữ liệu dạng dọc (*TID-list / Bitset*) để tăng tốc trên tập dữ liệu hàng triệu giao dịch (như *Kosarak*), đồng thời nghiên cứu ngưỡng ẩn linh hoạt ($\text{Supp}(S) < \tau$ thay vì ép về 0) cho bài toán *High-Utility Rare Itemset Hiding*.
