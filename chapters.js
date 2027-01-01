// Each chapter has an introduction, numbered sections and optional practice blocks.
const chapters = {
5: `Một cửa hàng có lịch sử mua máy tính của 10 khách. Khi gặp khách mới, nên hỏi về tuổi hay thu nhập trước? Ta sẽ tự tính để chọn câu hỏi đầu tiên, dựng cây dự đoán rồi xem vì sao nhiều cây có thể dự đoán ổn định hơn một cây.
# Đọc một cây quyết định
Mỗi dòng dữ liệu là một **mẫu**, ở đây là một khách hàng. Tuổi và thu nhập là **đặc trưng** dùng để dự đoán. Kết quả mua hoặc không mua là **nhãn** mà ta đã biết ở tập học. Học từ các cặp đầu vào và nhãn như vậy gọi là học có giám sát.
Hãy hình dung nhân viên bán hàng dùng một sơ đồ câu hỏi. Câu đầu nằm ở **nút gốc**. Mỗi câu trả lời dẫn theo một **nhánh** đến câu hỏi tiếp theo hoặc đến **lá**, nơi ghi dự đoán cuối cùng.
@tree
Một khách lớn tuổi có thu nhập cao đi thẳng tới lá “Mua”. Tuổi của họ không ảnh hưởng đến đường đi này. Với khách trẻ thu nhập thấp, ta đi qua hai câu hỏi và kết luận “Không mua”.
**Khi học**, thuật toán xem nhiều mẫu để chọn câu hỏi. **Khi dự đoán**, một mẫu đầy đủ chỉ đi theo một đường từ gốc đến lá trên cây có quy tắc rẽ nhánh xác định.
# Entropy đo điều gì?
Ta muốn mỗi nhánh tập hợp những người có kết quả giống nhau. Nếu cả 10 khách đều mua, chỉ cần đoán “Mua” là đúng hết. Nếu 5 người mua và 5 người không mua, việc đoán nhãn cho một người bất kỳ trong nhóm khó hơn.
**Entropy** H đo mức độ bất định của nhãn. Với mỗi lớp i, pᵢ là tỷ lệ mẫu mang nhãn đó tại nút đang xét. Σ nghĩa là cộng qua tất cả các lớp. Dùng logarit cơ số 2 thì đơn vị là bit.
=H(S) = −Σ pᵢ log₂(pᵢ)
Cách tính bằng máy tính cầm tay là dùng log₂(p) = log(p) / log(2). Nếu p = 0, bỏ qua hạng tử đó theo quy ước 0 log₂ 0 = 0.
|Mua / Không mua|Phép tính|H
|10 / 0|−1 × log₂(1)|0 bit
|5 / 5|−2 × 0,5 × log₂(0,5)|1 bit
|6 / 4|−0,6 × log₂(0,6) − 0,4 × log₂(0,4)|≈ 0,971 bit
@entropy
!Mức lớn nhất là 1 bit khi có hai lớp cân bằng. Với c lớp, entropy lớn nhất là log₂(c), đạt được khi các lớp đều nhau.
# Chọn gốc bằng Information Gain
Bảng dưới gộp dữ liệu từ trang 16 đề 20221. Cùng 10 khách được đếm theo hai cách. Mỗi cách đều có tổng 6 người mua và 4 người không mua.
|Thuộc tính|Nhóm|Mua|Không|H nhóm
|Tuổi|Trẻ|2|2|1
|Tuổi|Trung niên|2|0|0
|Tuổi|Già|2|2|1
|Thu nhập|Thấp|1|4|0,722
|Thu nhập|Cao|5|0|0
Giả sử ta hỏi về tuổi. Một khách ngẫu nhiên có xác suất 4/10 rơi vào nhóm trẻ, 2/10 vào nhóm trung niên và 4/10 vào nhóm già. Vì vậy phải tính **trung bình có trọng số** của entropy các nhánh.
=H sau khi hỏi tuổi = 4/10 × 1 + 2/10 × 0 + 4/10 × 1 = 0,8
=H sau khi hỏi thu nhập = 5/10 × 0,722 + 5/10 × 0 ≈ 0,361
Lượng bất định giảm đi chính là **Information Gain**. Gọi S là tập mẫu tại nút, A là thuộc tính cần thử và Sᵥ là nhóm có giá trị A bằng v. Ký hiệu |S| là số mẫu của S.
=Gain(S, A) = H(S) − Σᵥ (|Sᵥ| / |S|) × H(Sᵥ)
Từ 0,971 bit ban đầu, hỏi tuổi giảm được 0,171 bit. Hỏi thu nhập giảm được 0,610 bit. **ID3 chọn thu nhập** vì độ lợi lớn hơn. Một nửa số khách đã được phân loại hoàn toàn chỉ sau một câu hỏi.
?Nếu một phép chia tạo hai nhánh bằng nhau, mỗi nhánh vẫn có tỷ lệ mua 60%, Gain bằng bao nhiêu?~So sánh entropy từng nhánh với entropy nút cha có 60% người mua.~Gain bằng 0. Hai nhánh đều có entropy 0,971 nên trung bình có trọng số vẫn là 0,971. Câu hỏi không giúp giảm bất định.
# Từ nút gốc đến cây ID3
1. Bắt đầu với toàn bộ mẫu học. Nếu nhãn giống nhau, tạo lá mang nhãn đó.
2. Tính Gain cho từng thuộc tính còn dùng được. Chọn thuộc tính có Gain lớn nhất và tạo nhánh theo từng giá trị.
3. Chuyển các dòng tương ứng xuống từng nhánh rồi lặp lại trên **riêng các dòng của nhánh đó**. ID3 nguyên bản bỏ thuộc tính phân loại vừa dùng khỏi danh sách của nhánh con.
4. Nếu hết thuộc tính mà nhãn còn lẫn lộn, dùng lớp đa số. Nếu một nhánh không có mẫu học, có thể dùng lớp đa số ở nút cha. Khi hòa cần quy tắc phá hòa nhất quán.
Trong ví dụ, nhóm thu nhập cao gồm 5 người đều mua nên thành lá. Nhóm thu nhập thấp có 5 khách. Khi tra lại các dòng gốc, người trung niên duy nhất trong nhóm mua máy, còn 2 khách trẻ và 2 khách già đều không mua. Hỏi tuổi lúc này tạo các lá thuần.
**Suy ra luật.** Mỗi đường từ gốc đến lá là một luật. Chẳng hạn, nếu thu nhập thấp **và** tuổi trung niên thì dự đoán mua. Nhiều đường dẫn đến cùng một nhãn có thể nối bằng “hoặc”.
!ID3 chọn tham lam ở từng nút. Câu hỏi tốt nhất ngay lúc này chưa chắc tạo ra cây nhỏ nhất hoặc tốt nhất trên dữ liệu mới.
# Thuộc tính khó xử lý
**Quá nhiều giá trị.** Mã khách hàng có thể chia 10 người thành 10 lá thuần. Gain khi đó bằng toàn bộ 0,971 bit nhưng cây khó xử lý mã mới. Gain Ratio điều chỉnh mức ưu tiên cho phép chia nhiều nhánh.
=SplitInfo = −Σᵥ qᵥ log₂(qᵥ)     với qᵥ = |Sᵥ| / |S|
=Gain Ratio = Gain / SplitInfo
Ở đây SplitInfo đo mức phân tán **số mẫu giữa các nhánh**, còn H ở trên đo mức lẫn lộn **nhãn trong một nút**. Mã khách có SplitInfo = log₂(10) ≈ 3,322 nên tỷ số ≈ 0,292. Thu nhập chia đều hai nhóm nên tỷ số ≈ 0,610. Bỏ qua phép chia có mẫu số 0.
**Biến liên tục.** Với tuổi 18, 20, 30, 34, thử các ngưỡng giữa hai giá trị liên tiếp là 19, 25, 32. Mỗi ngưỡng tạo hai nhóm ≤ ngưỡng và > ngưỡng. Tính Gain như cũ rồi chọn ngưỡng tốt nhất.
**Thiếu giá trị.** Có thể điền giá trị phổ biến tại nút từ mẫu huấn luyện đã biết, hoặc phân bổ trọng số của mẫu thiếu cho các nhánh theo tỷ lệ quan sát. Không dùng nhãn thật của khách mới để chọn đường đi.
# Quá khớp và cắt tỉa
Cây càng sâu càng dễ có lá chỉ chứa một người. Nếu nhãn người đó bị nhập sai, cây có thể học thuộc lỗi. Dấu hiệu quá khớp là lỗi học tiếp tục giảm nhưng lỗi trên tập xác thực lại tăng.
|Cách xử lý|Thao tác|Điều cần cân nhắc
|Dừng sớm|Giới hạn độ sâu hoặc số mẫu tối thiểu ở lá|Dừng quá sớm có thể bỏ lỡ một nhánh tốt
|Tỉa sau|Thử thay cây con bằng một lá dự đoán đa số|So sánh trước và sau trên tập xác thực
|Tỉa luật|Đổi đường đi thành luật rồi thử bỏ từng điều kiện|Kiểm tra lại độ chính xác và độ bao phủ
Ví dụ, một cây con dự đoán đúng 17/20 mẫu xác thực. Thay cả nhánh bằng lá đa số vẫn đúng 17/20. Với cách tỉa dựa trên lỗi xác thực, ta có thể giữ lá đơn giản hơn. Tập test cuối được dành riêng để đánh giá sau khi chọn cây.
# Cây hồi quy và Random Forest
Nếu cửa hàng muốn dự đoán **số tiền** thay vì nhãn mua, ta dùng cây hồi quy. Với mục tiêu sai số bình phương, mỗi lá trả về trung bình của các giá trị đích. Thử phép chia và chọn cách làm giảm tổng bình phương sai lệch trong các lá nhiều nhất.
Ví dụ bốn mức chi là 2, 4, 8, 10 triệu. Trước chia, trung bình là 6 và tổng bình phương sai lệch bằng 16 + 4 + 4 + 16 = 40. Chia được hai nhóm {2, 4} và {8, 10} thì dự đoán lần lượt 3 và 9. Tổng sai lệch bình phương còn 1 + 1 + 1 + 1 = 4.
**Random Forest** kết hợp nhiều cây. Một cây có thể đổi mạnh khi thay vài mẫu. Nếu các cây ít mắc cùng một lỗi, kết quả tổng hợp thường ổn định hơn.
1. Với mỗi cây, rút N lần có hoàn lại từ N dòng. Ví dụ từ A, B, C, D có thể rút A, A, C, D. B vắng mặt và có thể dùng để đánh giá cây đó.
2. Tại mỗi nút, bốc ngẫu nhiên một nhóm đặc trưng rồi tìm phép chia tốt nhất trong nhóm. Việc này giúp các cây bớt giống nhau, kể cả khi một biến rất mạnh.
3. Theo cách trình bày trong slide, cho từng cây phát triển sâu, không tỉa. Khi dự đoán, tổng hợp phiếu lớp hoặc lấy trung bình các dự đoán số.
?Năm cây cho nhãn Mua, Không, Mua, Mua, Không. Nếu đây là rừng hồi quy với các dự đoán 2, 4, 4, 5, 10 triệu thì sao?~Với nhãn hãy đếm phiếu. Với số hãy cộng rồi chia cho số cây.~Phân lớp chọn Mua vì có 3/5 phiếu. Hồi quy cho (2 + 4 + 4 + 5 + 10)/5 = 5 triệu. Chọn giá trị xuất hiện nhiều nhất là 4 sẽ dùng sai quy tắc hồi quy.
!Khi làm bài ID3, ghi số mẫu từng lớp, tính H cha, tính H từng con, nhân tỷ lệ mẫu rồi mới lấy hiệu. Khi đề hỏi Random Forest, nhớ cả hai nguồn ngẫu nhiên ở dòng dữ liệu và ở đặc trưng tại từng nút.`,
6: `Một bộ lọc thấy từ “quà” trong email. Biết 80% thư rác có từ này, ta có thể kết luận email đó có 80% khả năng là thư rác không? Hãy bắt đầu bằng cách đếm thư rồi mới viết công thức Bayes.
# Biến ngẫu nhiên và cách đếm
Chọn ngẫu nhiên một trong 1.000 email. Gọi S là sự kiện “thư rác”, T là “có từ quà”. Dấu ¬S nghĩa là thư thường. **Biến ngẫu nhiên** gán một giá trị cho mỗi kết quả có thể xảy ra. Chẳng hạn biến chỉ báo thư rác nhận 1 nếu là spam và 0 nếu là thư thường.
|Loại thư|Có từ quà|Không có|Tổng
|Thư rác S|80|20|100
|Thư thường ¬S|90|810|900
|Tổng|170|830|1.000
**Xác suất biên** chỉ quan tâm một sự kiện. Đọc tổng hàng, P(S) = 100/1.000 = 0,1. Đọc tổng cột, P(T) = 170/1.000 = 0,17.
**Xác suất đồng thời** hỏi cả hai sự kiện cùng xảy ra. Có 80 email vừa là spam vừa chứa từ “quà”, nên P(S,T) = 80/1.000 = 0,08.
**Xác suất có điều kiện** thu hẹp nhóm đang xét. Trong số 100 thư rác có 80 thư chứa từ “quà”, nên P(T | S) = 80/100 = 0,8. Dấu | đọc là “khi đã biết”.
= P(A | B) = P(A,B) / P(B)     khi P(B) > 0
?Lấy một email từ riêng cột có từ “quà”. Xác suất nó là spam bằng bao nhiêu?~Mẫu số bây giờ là tổng số thư ở cột này.~Có 80 thư rác trong 170 thư có từ “quà”. P(S | T) = 80/170 ≈ 47,06%. Hai câu hỏi đảo chiều điều kiện có hai mẫu số khác nhau.
# Bayes đảo chiều điều kiện
Từ định nghĩa trên, ta tính được xác suất đồng thời theo hai hướng. Đặt hai cách tính bằng nhau rồi chia cho P(T) sẽ thu được định lý Bayes.
=P(S,T) = P(T | S) P(S) = P(S | T) P(T)
=P(S | T) = P(T | S) P(S) / P(T)
1. **Prior · tiên nghiệm.** Trước khi đọc thư, tỷ lệ spam là P(S) = 0,1.
2. **Likelihood · khả năng quan sát bằng chứng theo giả thuyết.** Nếu là spam, xác suất thấy từ “quà” là 0,8. Nếu là thư thường, xác suất này là 90/900 = 0,1.
3. **Evidence · xác suất bằng chứng.** Từ “quà” có thể xuất hiện qua hai nhóm loại trừ nhau. Theo quy tắc xác suất toàn phần, P(T) = 0,8 × 0,1 + 0,1 × 0,9 = 0,17.
4. **Posterior · hậu nghiệm.** Sau khi thấy từ “quà”, P(S | T) = 0,08 / 0,17 ≈ 47,06%. Từ này làm nguy cơ tăng từ 10% lên khoảng 47%, nhưng thư thường vẫn chiếm đa số trong nhóm có từ “quà”.
@bayes
!Nếu chỉ chọn lớp có hậu nghiệm lớn nhất và chi phí hai loại sai như nhau, ta có thể bỏ mẫu số chung P(T). Nếu đề hỏi xác suất, phải chia cho tổng để các xác suất cộng lại bằng 1.
# Độc lập và Naïve Bayes
Hai sự kiện A và B độc lập khi biết B không làm thay đổi xác suất của A. Khi đó P(A,B) = P(A)P(B). Trong bảng trên S và T phụ thuộc vì P(T | S) = 0,8 khác P(T) = 0,17.
**Độc lập có điều kiện** nghĩa là sau khi biết lớp c, ta có thể tách P(A,B | c) thành P(A | c)P(B | c). Hai từ có thể cùng xuất hiện nhiều trong toàn bộ hộp thư chỉ vì chúng đều hay xuất hiện ở thư rác.
Naïve Bayes giả sử các đặc trưng độc lập với nhau khi đã biết lớp. Nhờ vậy, thay vì phải đếm mọi tổ hợp từ, ta ước lượng từng thành phần rồi nhân lại.
=Điểm(c) = P(c) × P(x₁ | c) × … × P(x_d | c)
Ví dụ thêm dấu hiệu U là “có đường dẫn lạ”. Giả sử P(U | S) = 0,6 và P(U | ¬S) = 0,05. Một thư có cả T và U cho các điểm sau.
|Lớp|Phép tính|Điểm chưa chuẩn hóa
|Spam|0,1 × 0,8 × 0,6|0,048
|Thường|0,9 × 0,1 × 0,05|0,0045
Chọn spam vì 0,048 lớn hơn 0,0045. Nếu cần hậu nghiệm, lấy 0,048/(0,048 + 0,0045) ≈ 91,43%. Đây là kết quả theo giả định của mô hình. Hai dấu hiệu trùng thông tin có thể làm mô hình quá tự tin.
# Học tham số, MLE và MAP
**Học** là dùng dữ liệu đã biết để tìm tham số, chẳng hạn tỷ lệ spam. **Suy diễn** là dùng mô hình để tính điều chưa biết, chẳng hạn nhãn một email mới. Trong mô hình đồ thị, các nút biểu diễn biến, các cạnh mô tả cấu trúc phụ thuộc. Một biến có thể quan sát được khi học và cần suy ra khi dự đoán.
Gọi D là dữ liệu, θ là tham số. Tung đồng xu 10 lần độc lập được 7 ngửa, 3 sấp. Nếu θ là xác suất ngửa, khả năng tạo ra chuỗi đã thấy là θ⁷(1−θ)³. Ta dùng dữ liệu này để chọn θ.
=MLE chọn θ làm P(D | θ) lớn nhất
Với đồng xu, MLE là tỷ lệ ngửa 7/10 = 0,7. Ký hiệu arg max hỏi **giá trị θ tạo ra cực đại**, còn max hỏi **giá trị cực đại của hàm**.
=MAP chọn θ làm P(D | θ) × P(θ) lớn nhất
MAP dùng thêm phân phối tiên nghiệm. Để tính tay, giả sử cửa hàng chỉ có hai loại xu, một loại có θ = 0,5 và một loại có θ = 0,7. So sánh trên đúng hai khả năng này.
|θ|Likelihood của chuỗi|Prior|Tích
|0,5|0,5¹⁰ ≈ 0,000977|0,9|≈ 0,000879
|0,7|0,7⁷ × 0,3³ ≈ 0,002224|0,1|≈ 0,000222
MLE chọn 0,7. MAP chọn 0,5 vì loại xu cân bằng phổ biến hơn nhiều từ trước. Cả hai đều trả về **một ước lượng điểm**. Với prior đều trên cùng miền tham số, tập nghiệm MAP và MLE trùng nhau.
# Gaussian và mô hình hỗn hợp
**Gaussian** hay phân phối chuẩn thường dùng cho đại lượng liên tục tập trung quanh một giá trị. μ là vị trí trung tâm, σ là độ lệch chuẩn và σ² là phương sai. σ lớn làm đường cong trải rộng. Diện tích dưới đường cong trên một khoảng cho xác suất rơi vào khoảng đó.
=p(x) = exp(−(x − μ)² / (2σ²)) / (σ√(2π))
exp(a) nghĩa là e mũ a. Khi x càng xa μ, số mũ càng âm nên mật độ càng nhỏ. Với dữ liệu độc lập 2, 4, 6, ước lượng hợp lý cực đại của μ là 4 và của σ² là (4 + 0 + 4)/3 = 8/3. Mẫu số ở đây là n. Ước lượng phương sai mẫu không chệch thường chia n − 1.
Nếu thời gian giao hàng có hai đỉnh, chẳng hạn giao nội thành và ngoại thành, một đường chuông có thể mô tả kém. **GMM** ghép nhiều thành phần Gaussian có trọng số. Biến ẩn z cho biết thành phần nào sinh ra từng mẫu.
=p(x) = Σₖ πₖ p(x | z = k)     với πₖ ≥ 0 và Σₖ πₖ = 1
Ví dụ 70% chuyến nội thành và 30% ngoại thành cho hai trọng số 0,7 và 0,3. Nếu chưa biết loại chuyến, ta cộng đóng góp của cả hai. Đây là phép lấy tổng để loại biến ẩn.
# Chọn biến thể Naïve Bayes
|Dữ liệu đầu vào|Mô hình|Thứ cần ước lượng theo lớp
|Có hoặc không có từng từ|Bernoulli NB|Xác suất xuất hiện và không xuất hiện
|Số lần mỗi từ xuất hiện|Multinomial NB|Xác suất từng từ trong vốn từ
|Các số đo liên tục|Gaussian NB|Trung bình và phương sai mỗi đặc trưng
Với **Gaussian NB**, lấy mật độ của từng giá trị theo từng lớp, nhân chúng với prior lớp rồi so sánh. Với **Multinomial NB**, nếu một từ xuất hiện ba lần, xác suất của nó được nhân ba lần. Tích nhiều số rất nhỏ dễ bị máy tính làm tròn về 0. Dùng log biến tích thành tổng và vẫn giữ thứ tự so sánh.
=Điểm log(c) = log P(c) + Σⱼ xⱼ log θⱼ꜀
Ở đây xⱼ là số lần từ j xuất hiện, θⱼ꜀ là xác suất từ j trong lớp c. Nếu chưa từng thấy từ j trong lớp, ước lượng tần suất thô bằng 0 sẽ làm cả tích bằng 0. **Làm trơn Laplace** cộng 1 cho mỗi từ trong vốn từ trước khi chia.
?Trong lớp spam có 20 lượt từ, vốn từ gồm 5 từ. Một từ thuộc vốn từ chưa xuất hiện ở lớp này. Sau khi cộng 1, xác suất của nó là bao nhiêu?~Cả 5 từ đều được cộng 1 vào số đếm.~(0 + 1)/(20 + 5) = 1/25 = 0,04. Chỉ cộng vào tử sẽ khiến tổng các xác suất sai.
!Trước khi tính, hãy đọc phần bên phải dấu | để xác định nhóm điều kiện. Khi chọn giữa MLE và MAP, tìm xem đề có yêu cầu dùng thông tin tiên nghiệm về tham số hay không.`,
7: `Hai nhóm điểm nằm ở hai phía của một đường thẳng. Có thể có hàng trăm đường phân loại đúng toàn bộ mẫu học. Máy vectơ hỗ trợ (SVM) chọn đường nào, và điều gì xảy ra nếu có một điểm nằm nhầm phía?
# Đọc dấu của hàm dự đoán
Giả sử mỗi hồ sơ có hai đặc trưng đã chuẩn hóa x₁ và x₂. Mỗi hồ sơ mang một trong hai nhãn +1 hoặc −1. Ta muốn vẽ một đường thẳng ngăn cách hai nhóm. Trong ba chiều ta dùng một mặt phẳng, trong nhiều chiều gọi chung là **siêu phẳng**.
=f(x) = wᵀx + b = w₁x₁ + w₂x₂ + b
**w** là vectơ trọng số, vuông góc với đường phân cách. **b** là hệ số chặn giúp dịch đường. Ký hiệu wᵀx là tích vô hướng, tính bằng cách nhân từng cặp tọa độ rồi cộng. Biên quyết định gồm các điểm mà f(x) = 0.
Ví dụ chọn w = (2, −1) và b = −2. Khi đó f(x) = 2x₁ − x₂ − 2.
|Điểm|Thay vào hàm|Kết luận
|(3, 1)|6 − 1 − 2 = 3|Lớp +1
|(1, 2)|2 − 2 − 2 = −2|Lớp −1
|(2, 2)|4 − 2 − 2 = 0|Đúng biên, cần quy tắc phá hòa
Điểm số f(x) có thể vượt 1 hoặc âm. Không đọc f(x) = 3 thành một xác suất. Dấu dùng để dự đoán, còn muốn biết khoảng cách hình học phải tính thêm độ dài w.
# Vì sao phải chia cho độ dài w?
Xét hai cách viết cùng một đường là x₁ − 3 = 0 và 10x₁ − 30 = 0. Tại x₁ = 5, cách thứ nhất cho điểm 2, cách thứ hai cho 20. Đường không hề di chuyển. Chia cho độ dài của w loại ảnh hưởng của việc nhân đồng thời các hệ số với một số dương.
=‖w‖ = √(w₁² + w₂² + …)
=Khoảng cách đến biên = |wᵀx + b| / ‖w‖
SVM chuẩn hóa cách viết để hai **mặt lề** có phương trình f(x) = +1 và f(x) = −1. Từ biên giữa tới một mặt lề là 1/‖w‖, nên toàn bộ khoảng trống rộng 2/‖w‖.
Ví dụ w = (3, 4) có độ dài 5. Khoảng từ biên giữa tới một mặt lề là 1/5 = 0,2. Khoảng từ mặt lề âm tới mặt lề dương là 2/5 = 0,4.
?Cho f(x) = 3x₁ + 4x₂ − 1. Điểm (1, 2) cách biên quyết định bao xa?~Tính điểm số rồi chia cho √(3² + 4²).~f(1, 2) = 3 + 8 − 1 = 10, nên khoảng cách là |10|/5 = 2. Đây là khoảng cách của một điểm cụ thể, khác với độ rộng hai lề 0,4.
# Hard-margin và vectơ hỗ trợ
Một ví dụ một chiều có điểm âm ở 0 và 2, điểm dương ở 4 và 7. Đặt biên ở 2,1 hay ở 3 đều phân loại đúng. Biên 2,1 chỉ cách mẫu âm gần nhất 0,1. Biên 3 cách hai mẫu gần nhất mỗi bên 1 đơn vị nên chịu được thay đổi nhỏ tốt hơn.
Với f(x) = x − 3, hai điểm 2 và 4 thỏa f = −1 và +1. Chúng chạm hai lề và quyết định vị trí biên trong ví dụ này. Đó là trực giác về **vectơ hỗ trợ**. Dịch điểm 7 ra xa hơn không đổi biên tối ưu ở đây.
Viết yᵢ là nhãn thật. Nếu yᵢ = +1, cần f(xᵢ) ≥ 1. Nếu yᵢ = −1, cần f(xᵢ) ≤ −1. Nhân điểm số với nhãn gộp được cả hai điều kiện.
=Tối thiểu ½‖w‖² sao cho yᵢ f(xᵢ) ≥ 1 với mọi i
Tăng độ rộng 2/‖w‖ tương đương giảm ‖w‖. Bình phương và nhân ½ giúp đạo hàm gọn hơn. Nếu hai mẫu giống hệt x nhưng mang nhãn đối nhau, các ràng buộc trên mâu thuẫn. Ta cần cho phép vi phạm lề.
# Soft-margin và biến trượt ξ
Đặt m = yf(x) là điểm số có xét nhãn thật. Khi m dương, dấu dự đoán khớp nhãn. Khi m âm, hai dấu trái nhau. Khi m = 0, mẫu nằm trên biên quyết định.
**Biến trượt** ξᵢ đo phần còn thiếu để đạt m ≥ 1. Với C > 0 và nghiệm tối ưu, ta luôn dùng mức vi phạm nhỏ nhất có thể. Đại lượng này cũng chính là mất mát hinge của mẫu.
=ξᵢ = max(0, 1 − yᵢf(xᵢ))
|m = yf(x)|Vị trí|ξ
|1,4|Đúng lớp, vượt lề|0
|1|Trên mặt lề của lớp mình|0
|0,6|Đúng lớp nhưng thiếu lề|0,4
|0|Trên biên quyết định|1
|−0,3|Sai lớp|1,3
@svm
!Với y = −1 và f(x) = −0,6, phải nhân hai dấu âm trước. m = 0,6 nên ξ = 0,4. Mẫu này dự đoán đúng nhưng vẫn bị phạt.
# C cân bằng độ rộng và vi phạm
=J = ½‖w‖² + C Σᵢ ξᵢ
Phần đầu ưu tiên lề rộng. Phần sau tính chi phí vi phạm. Xét hai phương án khả thi trên cùng dữ liệu. A có ½‖w‖² = 1 và tổng ξ bằng 3. B có ½‖w‖² = 4 và tổng ξ bằng 0.
|C|J của A|J của B|Giữa A và B
|0,5|1 + 0,5 × 3 = 2,5|4|Chọn A
|1|1 + 1 × 3 = 4|4|Bằng nhau
|2|1 + 2 × 3 = 7|4|Chọn B
**C nhỏ** cho phép chấp nhận nhiều vi phạm hơn để đổi lấy lề rộng, có thể giảm nhạy cảm với điểm nhiễu. C quá nhỏ dễ thiếu khớp. **C lớn** phạt vi phạm mạnh hơn, có thể khiến biên nhạy với ngoại lai. Chọn C bằng dữ liệu xác thực sau khi chuẩn hóa đặc trưng.
!Trong Ridge, λ nhân với phần phạt trọng số. Ở công thức SVM trên, C nhân với phần lỗi. Vì vậy tăng λ của Ridge và tăng C của SVM tác động theo hai hướng khác nhau.
# Đọc đối ngẫu và điều kiện KKT
Bài toán gốc tìm w, b và ξ. Bài toán đối ngẫu gắn cho mỗi mẫu học một hệ số Lagrange αᵢ. Hệ số này cho biết mẫu có đóng góp vào cách biểu diễn biên hay không. Với SVM tuyến tính lề mềm, các điều kiện tối ưu cho ta
=w = Σᵢ αᵢyᵢxᵢ     và     Σᵢ αᵢyᵢ = 0     với 0 ≤ αᵢ ≤ C
Chỉ những mẫu có αᵢ > 0 xuất hiện trong tổng tạo w. Đây là cách xác định vectơ hỗ trợ theo nghiệm đối ngẫu. Để đọc các câu về KKT, dùng hai điều kiện bù dưới đây. Tích bằng 0 nghĩa là khi một thừa số khác 0, thừa số kia phải bằng 0.
=αᵢ (yᵢf(xᵢ) − 1 + ξᵢ) = 0     và     (C − αᵢ) ξᵢ = 0
|Hệ số|Điều suy ra
|αᵢ = 0|ξᵢ = 0 và m ≥ 1. Mẫu không góp vào tổng tạo w.
|0 < αᵢ < C|ξᵢ = 0 và m = 1. Mẫu nằm đúng trên lề.
|αᵢ = C|m = 1 − ξᵢ ≤ 1. Có thể trên lề, trong lề hoặc sai lớp.
Với một mẫu có 0 < αᵢ < C, từ yᵢf(xᵢ) = 1 ta suy ra b = yᵢ − wᵀxᵢ. Lưu ý chiều ngược lại có ngoại lệ khi nhiều điểm cùng chạm lề. Chỉ biết ξ = 0 chưa đủ để suy ra α = 0.
# Kernel giúp tạo biên cong
Trên trục số, giả sử −2 và 2 thuộc lớp dương còn −1 và 1 thuộc lớp âm. Một ngưỡng duy nhất không tách được hai đầu khỏi phần giữa. Biến đổi z = x² đưa lớp dương tới 4, lớp âm tới 1. Ngưỡng z = 2,5 lúc này tách được hai lớp.
Để thấy vì sao tích vô hướng quan trọng, hãy nhìn hàm mục tiêu đối ngẫu. Ký hiệu Σᵢ,ⱼ là cộng qua mọi cặp mẫu i, j, kể cả khi hai chỉ số giống nhau.
=Cực đại hóa Σᵢ αᵢ − ½ Σᵢ,ⱼ αᵢαⱼ yᵢyⱼ ⟨xᵢ, xⱼ⟩
Ta tìm các α thỏa ràng buộc của phần trước. Ở lề cứng, chỉ cần αᵢ ≥ 0 và Σᵢ αᵢyᵢ = 0. Ở lề mềm có thêm chặn trên αᵢ ≤ C. Hàm mục tiêu bậc hai theo α vì chứa tích αᵢαⱼ, còn các ràng buộc này đều tuyến tính.
Trong đối ngẫu, dữ liệu đầu vào đi vào qua tích vô hướng giữa các cặp mẫu. **Kernel trick** thay tích đó bằng K(x,z) = ⟨φ(x), φ(z)⟩, tính trực tiếp mức tương đồng mà không phải dựng toàn bộ tọa độ sau biến đổi.
=Điểm dự đoán = Σᵢ αᵢ yᵢ K(xᵢ, x) + b
|Kernel|Công thức|Cách hiểu
|Tuyến tính|xᵀz|Dùng trực tiếp các đặc trưng gốc
|Đa thức|(xᵀz + 1)ᵈ|Biểu diễn thêm tương tác giữa các đặc trưng
|RBF|exp(−γ‖x − z‖²)|Hai điểm càng xa, độ tương đồng càng nhỏ
Với RBF, γ lớn làm ảnh hưởng của mỗi điểm thu hẹp. C và γ cần được chọn cùng nhau. Một hàm tương đồng muốn dùng làm kernel tích vô hướng phải cho ma trận K(xᵢ,xⱼ) đối xứng, nửa xác định dương trên mọi tập điểm hữu hạn.
?Với RBF, hai điểm có khoảng cách Euclid 2, γ = 0,5. Giá trị kernel là bao nhiêu?~Bình phương khoảng cách trước khi nhân −γ.~K = exp(−0,5 × 2²) = e⁻² ≈ 0,1353. Nếu hai điểm trùng nhau thì K = 1. Dấu của tổng có trọng số cộng b mới quyết định nhãn.`,
8: `Một bộ lọc luôn đoán “thư thường” có thể đạt 99% chính xác nhưng bỏ sót mọi thư rác. Bài này trả lời hai câu hỏi riêng biệt. Ta đánh giá trên dữ liệu nào và con số nào phản ánh đúng điều ta quan tâm?
# Học, chọn và đánh giá
Giả sử có 1.000 email đã gắn nhãn và bạn muốn chọn k trong k-NN. Mục tiêu cuối là dự đoán thư đến ngày mai. Nếu dùng lại thư đã học để chấm điểm, 1-NN có thể tìm thấy chính email đó ở khoảng cách 0 và đạt điểm rất cao.
|Phần dữ liệu|Ví dụ|Dùng vào việc gì?
|Train · huấn luyện|600 thư|Học quy luật, tính thống kê tiền xử lý
|Validation · xác thực|200 thư|So sánh k = 1, 5, 15 và chọn cấu hình
|Test · kiểm thử|200 thư|Ước lượng kết quả cuối trên dữ liệu chưa dùng để chọn
**Tham số** như trọng số hồi quy được tìm trong khi học. **Siêu tham số** như k của k-NN, λ của Ridge hoặc C của SVM do ta chọn cho quy trình học. Cả ba tỷ lệ trên chỉ là ví dụ.
Giả sử accuracy xác thực của ba cấu hình lần lượt là 84%, 91%, 88%. Ta chọn k = 5 nếu accuracy phù hợp mục tiêu. Có thể học lại toàn bộ quy trình với k này trên 800 thư train và validation rồi mới đánh giá trên 200 thư test.
!Nếu thử đi thử lại đến khi điểm test đẹp, chính tập test đã tham gia chọn cấu hình. Cần dữ liệu độc lập khác để có một đánh giá cuối đáng tin.
# Nhận ra thiếu khớp và quá khớp
So sánh cùng một loại lỗi trên train và validation. Giả sử dữ liệu hai tập đại diện cho cùng bài toán, tỷ lệ lỗi càng thấp càng tốt.
|Độ sâu cây|Lỗi train|Lỗi validation|Cách đọc
|1|28%|30%|Cả hai cao, có thể thiếu khớp
|4|8%|11%|Tốt nhất trên validation trong ba phương án
|20|0%|23%|Học rất sát train nhưng dự đoán mới kém đi
**Thiếu khớp** thường xảy ra khi mô hình chưa biểu diễn được quy luật. Thử thêm đặc trưng hữu ích hoặc tăng khả năng biểu diễn. **Quá khớp** xảy ra khi mô hình bám cả nhiễu riêng của tập học. Có thể thêm dữ liệu, điều chuẩn hoặc tỉa cây.
Chênh lệch lớn còn có thể do hai tập được thu thập khác nhau. Trước khi đổi mô hình, kiểm tra cách chia, nhãn và tiền xử lý.
# Hold-out và phân tầng
**Hold-out** giữ riêng một phần để đánh giá. Cách này nhanh nhưng điểm có thể thay đổi nhiều theo lần chia, nhất là với tập nhỏ. **Repeated hold-out** chia lại nhiều lần, huấn luyện lại và tổng hợp điểm. Một mẫu có thể vào phần đánh giá nhiều lần hoặc không lần nào.
Nếu 1.000 thư chỉ có 10 spam, chia ngẫu nhiên 200 thư có thể lấy quá ít spam. **Stratified sampling** cố giữ tỷ lệ lớp gần với ban đầu. Với cách chia 60/20/20, ta cố phân 6, 2 và 2 thư spam vào ba phần.
Phân tầng vẫn giữ tỷ lệ spam khoảng 1%. Khi chỉ có hai spam ở test, bỏ sót thêm một thư đã làm recall đổi 50 điểm phần trăm. Cần thận trọng khi báo cáo kết quả từ quá ít mẫu.
**Chọn cách chia theo tình huống.** Dự đoán tương lai thì học bằng quá khứ và đánh giá ở giai đoạn sau. Nếu cần tổng quát sang người dùng mới, tránh để các bản ghi của cùng một người xuất hiện ở cả train và test.
# K-fold và rò rỉ dữ liệu
Giữ test cuối sang một bên. Chia phần dữ liệu còn lại thành k phần gần bằng nhau, gọi là **fold**. Mỗi lượt giữ một fold để xác thực và dùng k − 1 fold khác để học. Sau k lượt, mỗi mẫu đã được xác thực đúng một lần cho mỗi cấu hình.
|Lượt|Huấn luyện|Xác thực|Điểm minh họa
|1|B, C, D|A|80%
|2|A, C, D|B|90%
|3|A, B, D|C|85%
|4|A, B, C|D|85%
Với bốn fold bằng nhau, điểm trung bình là (80 + 90 + 85 + 85)/4 = 85%. Lặp quy trình cho từng cấu hình. **Leave-one-out** là trường hợp k = N, mỗi lần giữ đúng một mẫu. Chi phí có thể cao vì phải học N lần cho mỗi cấu hình.
**Ví dụ điền tuổi bị thiếu.** Trong một lượt, phần học có tuổi 18, 20, 22 và phần xác thực có 60, 70 cùng một ô trống. Trung vị trên train là 20. Dùng 20 để điền ô trống của validation. Nếu gộp cả hai trước khi tính, trung vị thành 22 vì đã nhìn thấy tuổi ở phần xác thực.
Ở lượt sau phải tính lại trung vị. Điều tương tự áp dụng cho chuẩn hóa, chọn đặc trưng và giảm chiều có học tham số. Với scikit-learn, đặt các bước này cùng mô hình trong Pipeline giúp mỗi lượt học lại đúng phần cần học.
?Thử 6 bộ siêu tham số bằng 5-fold rồi huấn luyện lại bộ tốt nhất một lần. Tổng cộng bao nhiêu lần học?~Mỗi cấu hình được học trên cả 5 cách chia.~6 × 5 + 1 = 31. Dùng mô hình cuối để dự đoán trên test không phát sinh một lần huấn luyện mới.
# Bootstrap và mẫu ngoài túi
Khi lấy mẫu **có hoàn lại**, rút xong một dòng ta vẫn cho phép rút nó lần sau. Từ A, B, C, D, E có thể thu được B, D, B, A, A. Đã rút 5 lượt nhưng chỉ có 3 dòng khác nhau. C và E là các mẫu ngoài túi (out-of-bag).
Xét một dòng cố định trong N dòng. Mỗi lượt xác suất không rút trúng nó là 1 − 1/N. Các lượt rút độc lập nên sau N lượt ta nhân N xác suất đó với nhau.
=P(không được chọn) = (1 − 1/N)ᴺ ≈ e⁻¹ ≈ 36,8% khi N lớn
Vậy trung bình khoảng 63,2% dòng gốc khác nhau có mặt trong mẫu bootstrap lớn. Trong Random Forest, có thể đánh giá một dòng bằng những cây chưa rút dòng ấy. Tỷ lệ 63,2% là tỷ lệ dòng khác nhau, số lượt rút vẫn là N.
# Đọc ma trận nhầm lẫn
Chọn **spam là lớp dương**. Hàng ghi sự thật, cột ghi dự đoán. Trước khi làm bài hãy đọc tiêu đề bảng vì đề khác có thể đổi chiều hàng và cột.
|Thực tế ↓ / Dự đoán →|Spam (+)|Thường (−)|Tổng
|Spam (+)|30 TP|20 FN|50
|Thường (−)|10 FP|140 TN|150
|Tổng|40|160|200
TP là bắt đúng spam, TN là nhận đúng thư thường. **FP** là báo động giả, đưa 10 thư thường vào mục rác. **FN** là bỏ sót, để 20 spam lọt vào hộp thư. Chữ P hoặc N ở cuối tên ô nói về lớp mà máy dự đoán.
**Accuracy** hỏi trong tất cả các thư, máy đúng bao nhiêu. **Precision** hỏi trong những thư bị máy gắn cờ, bao nhiêu thư thật sự là spam. **Recall** hỏi trong toàn bộ spam thật, máy tìm được bao nhiêu.
=Accuracy = (TP + TN)/N = 170/200 = 85%
=Precision = TP/(TP + FP) = 30/40 = 75%
=Recall = TP/(TP + FN) = 30/50 = 60%
**F1** lấy trung bình điều hòa của precision và recall. Chỉ số này bị kéo xuống khi một trong hai thấp. Có thể dùng trực tiếp các số đếm để tránh làm tròn sớm.
=F1 = 2PR/(P + R) = 2TP/(2TP + FP + FN) = 60/90 ≈ 66,67%
@metrics
# Chọn chỉ số theo hậu quả
Nếu máy tự động xóa thư bị gắn cờ, xóa nhầm thư quan trọng rất tốn kém. Hãy quan tâm precision của lớp spam. Nếu máy chỉ lọc thư đáng ngờ cho người kiểm tra tiếp và ưu tiên bắt được nhiều spam, hãy quan tâm recall.
Khi mô hình xuất điểm nghi ngờ, hạ ngưỡng đánh dấu sẽ chọn nhiều thư hơn. Trên cùng dữ liệu, số TP và FP đều có thể tăng. Recall không giảm khi hạ ngưỡng, precision có thể giảm nếu nhận thêm nhiều báo động giả.
**Macro-F1** tính F1 riêng cho từng lớp rồi lấy trung bình đều. Trong bảng trên, F1 của spam là 60/90. Đổi vai để xem thư thường là dương, F1 của thư thường là 280/(280 + 20 + 10) ≈ 90,32%. Macro-F1 ≈ 78,49%. Cách này cho lớp hiếm và lớp đông trọng số bằng nhau.
?Trong 1.000 thư có 10 spam, mô hình luôn đoán “thường”. Accuracy và recall spam bằng bao nhiêu?~Có bao nhiêu thư thường được đoán đúng? Có spam nào được phát hiện không?~Accuracy = 990/1.000 = 99%. Recall spam = 0/10 = 0%. Precision spam có mẫu số 0 vì không có dự đoán spam, nên cần nói rõ quy ước nếu phần mềm trả về 0.
!Gặp câu hỏi precision hay recall, hãy xác định mẫu số trước. “Trong số máy chọn” dùng cột dự đoán dương. “Trong số thật sự dương” dùng hàng thực tế dương ở bảng trên.`,
9: `Một ứng dụng chỉ biết số buổi học mỗi tháng của từng người. Không ai gắn sẵn nhãn “ít học” hay “học thường xuyên”. Làm thế nào để tự tìm các nhóm có hành vi giống nhau? Ta sẽ theo dõi từng lần K-means chuyển điểm và cập nhật tâm.
# Phân cụm khác phân lớp ở đâu?
Trong phân lớp, mỗi ví dụ học có nhãn để kiểm tra dự đoán đúng hay sai. Trong **phân cụm** (clustering), ta chỉ có đặc trưng x và muốn tìm các nhóm sao cho các điểm cùng nhóm giống nhau hơn theo một thước đo đã chọn.
Với số buổi học 0, 2, 3, 9, 10, hai nhóm {0, 2, 3} và {9, 10} có vẻ hợp lý. Nếu đổi đặc trưng sang thời lượng mỗi buổi, cách nhóm có thể thay đổi. Tên “cụm 1” và “cụm 2” chỉ là mã, có thể đổi chỗ mà kết quả phân nhóm vẫn tương đương.
|So sánh|k-NN ở L4|K-means
|Dữ liệu học|Có nhãn hoặc giá trị đích|Dùng đặc trưng không cần nhãn
|Ý nghĩa của k hoặc K|Số láng giềng dùng để dự đoán|Số cụm muốn tạo
|Điểm được so sánh|Mẫu mới với các mẫu học|Mỗi điểm với các tâm cụm
|Kết quả|Nhãn hoặc dự đoán số|Phân hoạch dữ liệu và tọa độ tâm
# Tâm cụm và hàm mục tiêu
Mỗi nhóm Cₖ có một điểm đại diện μₖ gọi là **tâm cụm** (centroid). Tính trung bình riêng từng tọa độ. Hai điểm (0,6) và (6,0) cho tâm ((0+6)/2, (6+0)/2) = (3,3). Tâm có thể nằm ở vị trí chưa có mẫu nào.
Khoảng cách Euclid giữa x và μ là căn của tổng bình phương chênh lệch từng tọa độ. Vì căn bậc hai giữ thứ tự, để chọn tâm gần nhất chỉ cần so sánh **khoảng cách bình phương**.
=d²(x, μ) = (x₁ − μ₁)² + (x₂ − μ₂)² + …
Gọi c(i) là chỉ số cụm được gán cho điểm i và μ[c(i)] là tâm của cụm đó. K-means chuẩn cố làm nhỏ **SSE**, tổng bình phương khoảng cách từ mỗi điểm đến đúng tâm đang phụ trách nó.
=SSE = Σᵢ ‖xᵢ − μ[c(i)]‖²
Ví dụ nhóm {1, 3, 5} có trung bình 3. Chọn tâm 3 cho SSE = 4 + 0 + 4 = 8. Nếu dịch tâm đến 4 thì SSE = 9 + 1 + 1 = 11. Trung bình làm nhỏ nhất tổng bình phương sai lệch khi thành viên cụm đã cố định.
# Tự chạy K-means từng vòng
Dùng 5 điểm {0, 2, 3, 9, 10}, đặt K = 2 và khởi tạo hai tâm A = 0, B = 2. Lặp hai bước là gán mọi điểm về tâm gần nhất, rồi tính trung bình mới từng nhóm. Không đổi tâm giữa chừng trong bước gán của K-means theo lô.
|x|d² tới A = 0|d² tới B = 2|Gán lần 1
|0|0|4|A
|2|4|0|B
|3|9|1|B
|9|81|49|B
|10|100|64|B
**Vòng 1.** A chỉ có 0 nên tâm giữ nguyên. B có 2, 3, 9, 10 nên tâm bằng 24/4 = 6. Sau cập nhật, SSE = 0 + 16 + 9 + 9 + 16 = 50.
**Vòng 2.** Hai tâm là 0 và 6. Điểm 2 chuyển sang A. Điểm 3 cách đều hai tâm nên ta quy ước chọn A khi hòa. A thành {0, 2, 3} có tâm 5/3. B thành {9, 10} có tâm 9,5.
**Vòng 3.** Không còn điểm nào đổi nhóm. Hai tâm giữ nguyên, SSE = 25/9 + 1/9 + 16/9 + 0,25 + 0,25 = 31/6 ≈ 5,17. Ta dừng.
@clusters
!Nếu đề không quy định cách xử lý hòa, hãy viết rõ quy ước và dùng nhất quán. Nếu một cụm rỗng, không thể chia cho 0 để lấy trung bình. Có thể khởi tạo lại tâm đó tại một điểm đang xa các tâm còn lại.
# Bài hai chiều trong đề 20211
Câu 2 cho A = (0,2), B = (0,1), C = (1,0), hai tâm khởi tạo ở A và B. Đề yêu cầu tìm tâm sau hội tụ. A và B ban đầu ở đúng tâm của mình nên ta cần xét C trước.
1. Tới A, d² = (1−0)² + (0−2)² = 5. Tới B, d² = 1² + (−1)² = 2. C gần B hơn.
2. Cụm thứ nhất có A nên giữ (0,2). Cụm thứ hai có B và C nên tâm là trung điểm M = (½, ½).
3. Kiểm tra lại B. Bình phương khoảng cách tới M bằng ¼ + ¼ = ½, nhỏ hơn khoảng cách bình phương 1 tới A. C cũng gần M hơn A, còn A ở đúng tâm mình.
Kết luận hai tâm là **A và trung điểm BC**. Tính lại bước gán giúp xác nhận lời giải đã hội tụ.
?Ba cụm cố định có các điểm {(0,6),(6,0)}, {(2,2),(4,4),(6,6)} và {(5,5),(7,7)}. Tâm tương ứng bằng bao nhiêu?~Cộng theo cột rồi chia cho số điểm của từng cụm.~Lần lượt là (3,3), (4,4), (6,6). Với nhóm giữa, tổng tọa độ là (12,12) nhưng có 3 điểm nên mỗi tọa độ tâm là 4.
# Hội tụ và chọn số cụm
Khi giữ tâm cố định, chuyển từng điểm về tâm gần nhất không thể làm SSE tăng. Khi giữ phân hoạch cố định, thay mỗi tâm bằng trung bình cũng không làm SSE tăng. Vì thế hai bước phối hợp làm mục tiêu giảm hoặc giữ nguyên.
Với quy tắc xử lý hòa nhất quán và các cụm không rỗng, thuật toán chuẩn đi đến một cấu hình ổn định. Trong thực hành còn có thể dừng khi tâm dịch chuyển rất ít hoặc đạt giới hạn vòng lặp.
**Tối ưu địa phương** nghĩa là hai bước hiện tại không cải thiện nữa, nhưng một khởi tạo khác có thể cho SSE nhỏ hơn. Nếu chạy 50 lần với cùng K, cùng đặc trưng và thước đo, chọn lần có SSE nhỏ nhất. Chia SSE cho cùng số mẫu N không đổi thứ tự.
**Chọn K** là câu hỏi khác. Với K bằng số điểm phân biệt, có thể đặt tâm tại từng vị trí và SSE bằng 0. Như vậy chưa chắc tạo nhóm hữu ích. Có thể xem nơi mức giảm SSE bắt đầu chậm lại khi tăng K, kết hợp với ý nghĩa thực tế và độ ổn định của nhóm.
# Khi khoảng cách gây hiểu nhầm
**Khác thang đo.** Nếu dùng đồng thời số buổi học và tổng học phí tính bằng đồng, chênh lệch học phí có thể lấn át số buổi. Cân nhắc chuẩn hóa khi muốn hai biến có vai trò tương đương.
**Ngoại lai.** Cụm {2, 3, 4} có tâm 3. Thêm 99, tâm thành 27. Một điểm rất xa có thể kéo tâm khỏi phần đông. Theo dõi các điểm liên tục ở xa qua nhiều vòng và kiểm tra nguồn dữ liệu trước khi loại.
**Hình dạng.** Biên giữa hai tâm Euclid là đường trung trực trong mặt phẳng. Vì thế K-means khó tách hai vòng tròn đồng tâm hoặc các nhóm cong quấn vào nhau. Nó thường phù hợp hơn với nhóm gọn và phân cách rõ.
!Cập nhật trung bình đi cùng mục tiêu bình phương khoảng cách Euclid. Với tổng khoảng cách Manhattan, giá trị tối ưu theo từng tọa độ là trung vị. Đổi thước đo có thể đòi hỏi đổi cách cập nhật.
# Online K-means cho dữ liệu đến dần
Khi dữ liệu đến từng điểm, ta có thể cập nhật ngay thay vì chạy lại trên toàn bộ tập. Chọn tâm w gần nhất với quan sát mới x. Giữ các tâm khác nguyên vị trí rồi kéo w về phía x một tỷ lệ γ.
=w mới = w + γ(x − w) = (1 − γ)w + γx
Nếu w = 4, x = 10 và γ = 0,25 thì khoảng cách còn phải đi là 6, bước dịch chuyển là 1,5 và tâm mới là 5,5. Với γ = 1, tâm nhảy tới điểm mới. Với γ rất nhỏ, điểm mới gần như không ảnh hưởng.
Nếu một tâm đã đại diện cho n điểm và nhận thêm một điểm, chọn γ = 1/(n+1) để có trung bình cộng cập nhật cho chính nhóm đó. Với lịch học giảm dần trong slide, γₜ = (t + τ)⁻ᵏ, τ > 0 và 0,5 < k ≤ 1. Chữ k ở số mũ là tham số tốc độ giảm, khác số cụm K.
Điều kiện thường gặp là tổng các γₜ phân kỳ để vẫn có thể đi đủ xa, trong khi tổng γₜ² hội tụ để hạn chế nhiễu tích lũy. Online K-means có thể phụ thuộc thứ tự điểm đến, nên không áp dụng máy móc lập luận SSE giảm sau mỗi quan sát mới.
?Hai tâm là 2 và 8. Điểm 5,5 đến với γ = 0,2. Sau cập nhật hai tâm là gì?~So hai khoảng cách trước khi cập nhật.~Điểm mới cách tâm 2 là 3,5 và cách tâm 8 là 2,5. Chỉ tâm 8 thay đổi thành 8 + 0,2 × (5,5 − 8) = 7,5. Hai tâm mới là 2 và 7,5.`,
10: `Một mạng nơ-ron học bằng cách nào sau một lần đoán sai? Ta sẽ tự tính từ một nơ-ron đơn đến mạng có tầng ẩn, theo dõi từng trọng số trước và sau khi cập nhật. Bạn chỉ cần biết phép nhân, cộng và ý nghĩa của độ dốc.
# Một nơ-ron làm hai việc
Giả sử ta dự đoán khả năng đỗ từ hai tín hiệu đã biến đổi thang đo, thời gian ôn tập x₁ và số buổi nghỉ x₂. **Trọng số** wⱼ điều chỉnh đóng góp của từng tín hiệu. **Bias** b là một số cộng thêm để dịch ngưỡng phản ứng của nơ-ron.
1. Tính đầu vào tổng hợp z, còn gọi là net. Với x = (2, 1), w = (0,8; −0,6) và b = −0,5, ta có z = 0,8 × 2 − 0,6 × 1 − 0,5 = 0,5.
2. Đưa z qua hàm kích hoạt φ để thu đầu ra a. Dùng ReLU thì a = 0,5. Dùng sigmoid thì a ≈ 0,622.
=z = Σⱼ wⱼxⱼ + b     và     a = φ(z)
Với sigmoid đầu ra cho phân lớp nhị phân, có thể dùng a làm xác suất dự đoán cho lớp 1. Nếu ngưỡng là 0,5, giá trị 0,622 dẫn đến dự đoán lớp 1. Phép tính z và hàm kích hoạt là hai bước riêng.
# Chọn hàm kích hoạt
|Hàm|Cách tính|Đặc điểm
|Ngưỡng cứng|Trả 1 nếu z ≥ 0, ngược lại trả 0|Quyết định có hoặc không, khó dùng đạo hàm để học
|Sigmoid σ|1/(1 + e⁻ᶻ)|Đầu ra trong (0,1), hay dùng ở đầu ra nhị phân
|tanh|(eᶻ − e⁻ᶻ)/(eᶻ + e⁻ᶻ)|Đầu ra trong (−1,1), có thể âm
|ReLU|max(0, z)|Giữ phần dương, đưa phần âm về 0
Nếu mọi tầng chỉ nhân trọng số và cộng bias, dù xếp nhiều tầng vẫn rút gọn thành một phép biến đổi affine. Ví dụ tầng một cho h = 2x + 1, tầng hai cho 3h − 4 = 6x − 1. Chèn kích hoạt phi tuyến giữa các tầng giúp biểu diễn quan hệ phức tạp hơn.
**Đạo hàm** cho biết đầu ra thay đổi nhanh thế nào khi z thay đổi một lượng nhỏ. Sigmoid có σ′(z) = σ(z)(1−σ(z)). Ở z = 0, đạo hàm bằng 0,25. Khi đầu ra sát 0 hoặc 1, đạo hàm rất nhỏ. Nhân nhiều số nhỏ qua các tầng có thể khiến tín hiệu học yếu dần.
ReLU có đạo hàm 1 ở miền dương và 0 ở miền âm. Tại z = 0, hàm không khả vi, phần mềm thường dùng quy ước đạo hàm bằng 0. ReLU dễ tính nhưng nơ-ron liên tục nhận z âm có thể ngừng học.
@neuron
# Kiến trúc và số tham số
**Tầng đầu vào** đưa đặc trưng vào mạng. **Tầng ẩn** tạo các đặc trưng trung gian. **Tầng đầu ra** chuyển chúng thành dự đoán. Ở mạng truyền thẳng, thông tin đi từ đầu vào qua các tầng tới đầu ra.
Một tầng kết nối đầy đủ (dense) có m đầu vào và n nơ-ron. Mỗi nơ-ron có m trọng số cùng một bias. Vì vậy tổng số tham số học được của tầng là (m + 1)n.
|Mạng 3 → 4 → 2|Trọng số|Bias|Tổng
|Đầu vào đến tầng ẩn|3 × 4 = 12|4|16
|Tầng ẩn đến đầu ra|4 × 2 = 8|2|10
|Toàn mạng|20|6|26
Số tầng, số nơ-ron ẩn và tốc độ học do ta chọn là **siêu tham số**. Huấn luyện với kiến trúc cố định tìm các trọng số và bias, tức chọn một hàm dự đoán trong họ hàm mà kiến trúc đó biểu diễn được.
# Perceptron học từ một lỗi
Perceptron đơn phân lớp bằng dấu của wᵀx + b. Dùng nhãn −1 và +1. Nếu một điểm bị phân sai hoặc nằm trên biên, một quy ước cập nhật phổ biến với η > 0 là
=w mới = w + η y x     và     b mới = b + η y
Giả sử x = (2, 1), y = +1, w = (0, 0), b = −0,2 và η = 0,1. Điểm số ban đầu là −0,2 nên máy đoán âm.
1. Cộng 0,1 × (+1) × (2, 1) vào w, được w mới = (0,2; 0,1).
2. Cộng 0,1 × (+1) vào b, được b mới = −0,1.
3. Điểm số mới là 0,2 × 2 + 0,1 × 1 − 0,1 = 0,4. Mẫu đã chuyển sang phía dương.
Quy tắc cộng theo x khi y dương và trừ khi y âm đẩy điểm số về đúng phía. Một cập nhật có thể làm sai mẫu khác nên phải lặp qua tập học. Nếu sách dùng hiệu giữa nhãn thật và nhãn dự đoán, hãy kiểm tra quy ước nhãn và hệ số η trước khi thay số.
**Giới hạn.** Perceptron chuẩn hội tụ sau hữu hạn lỗi với tập hữu hạn phân tách tuyến tính. Với XOR, hai điểm (0,1), (1,0) thuộc lớp 1 còn (0,0), (1,1) thuộc lớp 0. Một đường thẳng không tách được hai đường chéo. Tầng ẩn phi tuyến giúp vượt giới hạn này.
# Loss, gradient và bước học
Để học bằng đạo hàm, ta đo độ sai bằng một hàm mất mát E. Ví dụ dùng E = ½(ŷ − y)² cho một mẫu. Hệ số ½ giúp triệt tiêu số 2 khi lấy đạo hàm. Nếu học phân lớp với hàm mất mát khác, công thức đạo hàm đầu ra cũng có thể khác.
Gradient là danh sách độ dốc của E theo từng tham số. Với một trọng số w, ký hiệu ∂E/∂w hỏi “khi chỉ thay đổi w một chút, E thay đổi thế nào?”. Để đi xuống, bước theo chiều ngược dấu độ dốc.
=w mới = w − η × ∂E/∂w
Nếu w = 2, gradient = −3 và η = 0,1, ta có 2 − 0,1 × (−3) = 2,3. Gradient âm dẫn đến tăng trọng số. η quá lớn có thể nhảy qua vùng tốt hoặc làm lỗi tăng. η quá nhỏ khiến học chậm.
Một **epoch** là một lượt đi qua tập học. Batch gradient descent dùng cả tập cho một bước, SGD theo từng mẫu cập nhật ngay sau một mẫu, mini-batch dùng một nhóm nhỏ. Ví dụ 100 mẫu, nhóm 20 mẫu thì mỗi epoch có 5 bước nếu dùng đủ các nhóm.
# Tính lan truyền ngược bằng tay
**Lan truyền tiến** tính dự đoán và lưu các giá trị trung gian. **Lan truyền ngược** dùng quy tắc dây chuyền để tính gradient từ đầu ra về các tầng trước. **Bước tối ưu** dùng gradient đó để sửa tham số.
Xét một nơ-ron sigmoid với x = 2, y = 1, w = 0, b = 0, η = 0,1. Ta muốn biết điều gì thay đổi sau một bước học.
1. **Tiến.** z = wx + b = 0 nên ŷ = σ(0) = 0,5. E = ½(0,5 − 1)² = 0,125.
2. **Từ lỗi tới đầu ra.** Đạo hàm ∂E/∂ŷ = ŷ − y = −0,5. Tăng ŷ một chút lúc này sẽ làm giảm lỗi.
3. **Từ đầu ra tới z.** Đạo hàm sigmoid là 0,5 × 0,5 = 0,25. Nhân hai độ dốc được δ = ∂E/∂z = −0,5 × 0,25 = −0,125.
4. **Từ z tới tham số.** Vì z = wx + b nên ∂z/∂w = x và ∂z/∂b = 1. Do đó gradient theo w bằng δx = −0,25, còn theo b là −0,125.
5. **Cập nhật đồng thời.** w mới = 0 − 0,1 × (−0,25) = 0,025. b mới = 0,0125.
6. **Kiểm tra.** z mới = 0,025 × 2 + 0,0125 = 0,0625. ŷ mới ≈ 0,5156 gần 1 hơn trước và E mới ≈ 0,1173. Bước này đã giảm lỗi.
!Nếu slide định nghĩa tín hiệu lỗi bằng (y − ŷ) thay vì (ŷ − y), công thức cập nhật thường dùng dấu cộng. Phải dùng nhất quán định nghĩa δ và dấu cập nhật.
# Tầng ẩn nhận tín hiệu thế nào?
Tầng ẩn không có nhãn đích riêng. Ta dùng các đường nối đi ra để đo ảnh hưởng của nó đến lỗi cuối. Gọi h là một nơ-ron ẩn, j là từng nơ-ron nhận tín hiệu từ h và wⱼₕ là trọng số đường nối h đến j.
=δₕ = φ′(zₕ) × Σⱼ wⱼₕ δⱼ
Nếu hai nơ-ron sau có δ lần lượt là 0,2 và −0,1, hai trọng số nối ra là 0,5 và 0,4, tổng truyền về h bằng 0,5 × 0,2 + 0,4 × (−0,1) = 0,06. Nếu h dùng sigmoid và đầu ra h bằng 0,5 thì δₕ = 0,25 × 0,06 = 0,015.
Nếu một tín hiệu đi **vào** h có giá trị 2, gradient theo trọng số đường vào đó là 2 × 0,015 = 0,03. Tính tín hiệu lỗi bằng trọng số của lượt tiến vừa rồi, trước khi cập nhật các đường nối.
?Một nơ-ron nhận a = 3 từ tầng trước, δ = −0,2. Với w = 1 và η = 0,1, trọng số mới bằng bao nhiêu theo quy ước δ = ∂E/∂z?~Gradient trên đường nối bằng đầu ra phía gửi nhân δ phía nhận.~Gradient bằng 3 × (−0,2) = −0,6. Trừ gradient đã nhân η cho w mới = 1 − 0,1 × (−0,6) = 1,06.
# Khởi tạo, momentum và quá khớp
**Khởi tạo.** Nếu các nơ-ron ẩn giống hệt nhau cả ở kết nối vào và ra, chúng có thể nhận cùng gradient và tiếp tục học giống nhau. Khởi tạo trọng số ngẫu nhiên với thang phù hợp giúp phá đối xứng. Trọng số quá lớn có thể làm sigmoid bão hòa sớm.
**Momentum** giữ lại một phần bước đi trước đó. Các bước cùng hướng tích lũy, còn những bước trái hướng bù trừ một phần, giúp giảm dao động trong nhiều tình huống.
=Δwₜ = −ηgₜ + αΔwₜ₋₁     và     w mới = w + Δwₜ
Ở đây gₜ là gradient hiện tại và α là hệ số quán tính. Với η = 0,1, gₜ = 2, α = 0,9 và bước trước = 0,1, bước mới là −0,2 + 0,09 = −0,11. Đây là lượng thay đổi, cần cộng nó vào trọng số hiện tại.
**Theo dõi quá khớp.** Nếu lỗi train tiếp tục giảm còn lỗi validation tăng, có thể giữ phiên bản có lỗi validation thấp nhất, giảm kích thước mạng, thêm điều chuẩn hoặc bổ sung dữ liệu phù hợp. Nếu cả hai cùng cao, kiểm tra tốc độ học, dữ liệu và khả năng biểu diễn.
?Một mạng 2 → 3 → 1 có bias ở từng nơ-ron ẩn và đầu ra. Có bao nhiêu tham số?~Đếm từng tầng, nhớ mỗi nơ-ron nhận một bias.~Tầng ẩn có (2 + 1) × 3 = 9 tham số. Đầu ra có (3 + 1) × 1 = 4. Tổng là 13, gồm 9 trọng số và 4 bias.`,
12: `Khách mua bánh mì thường lấy thêm sữa. Cửa hàng muốn biết cặp này xuất hiện bao nhiêu lần và nếu khách đã mua bánh mì thì gợi ý sữa có hợp lý không. Hai câu hỏi dùng hai mẫu số khác nhau. Ta sẽ tự đếm cả hai rồi tìm luật bằng Apriori.
# Từ hóa đơn đến tập mục
Một **mục** (item) là một loại hàng. Một **giao dịch** (transaction) là tập các mục được ghi nhận cùng nhau, chẳng hạn một hóa đơn. Một **tập mục** (itemset) gồm một hoặc nhiều mục mà ta muốn đếm. Trong ví dụ, A là bánh mì, B là sữa, C là trứng, E là cà phê.
|Giao dịch|Các mục|Có cả A và B?
|T1|A, B, E|Có
|T2|A, B|Có
|T3|A, C|Không
|T4|A, B, C|Có
|T5|B|Không
|T6|C, E|Không
Ta viết gọn AB để chỉ tập {A, B}. Một giao dịch chứa AB nếu nó có đủ cả A và B, dù còn các mục khác. Trong Apriori cổ điển xét sự có mặt, mua ba hộp sữa trong một hóa đơn vẫn chỉ đóng góp một lần cho số giao dịch chứa B.
**Luật kết hợp** X → Y có hai vế khác rỗng và không có mục chung. X là điều kiện, Y là phần được gợi ý. Hai vế có thể chứa nhiều mục. Mũi tên diễn đạt một quan hệ có điều kiện trong dữ liệu, không khẳng định thứ tự mua hay quan hệ nhân quả.
# Support count và support
**Support count** hay số đếm là số giao dịch chứa toàn bộ tập mục đang xét. **Support** tương đối là tỷ lệ số giao dịch đó trên tổng N giao dịch. Trong 6 hóa đơn trên, AB cùng xuất hiện ở T1, T2, T4.
=count(AB) = 3     và     sup(AB) = 3/6 = 50%
Support của luật X → Y tính trên tập hợp của hai vế. Ký hiệu X ∪ Y nghĩa là lấy tất cả các mục thuộc X hoặc Y để tạo một tập. Giao dịch phải chứa **toàn bộ tập đó**.
=sup(X → Y) = count(X ∪ Y) / N
Luật A → B và B → A có cùng support 50%. Nếu cửa hàng chỉ gợi ý những kết hợp xuất hiện trong ít nhất một nửa số hóa đơn, luật vừa chạm ngưỡng vẫn đạt.
!Nếu đề cho minsup = 40% với 6 giao dịch, cần ít nhất 3 giao dịch vì 0,4 × 6 = 2,4. Làm tròn lên. Nếu đề cho ngưỡng đếm bằng 3, so trực tiếp số đếm với 3.
# Confidence và hướng của luật
**Confidence** là độ tin cậy, hỏi trong những lần có X thì bao nhiêu lần có thêm Y. Mẫu số chỉ còn các hóa đơn chứa vế trái.
=conf(X → Y) = count(X ∪ Y) / count(X) = sup(X ∪ Y) / sup(X)
|Luật|Có cả hai|Có vế trái|Confidence
|A → B|3|4|3/4 = 75%
|A → C|2|4|2/4 = 50%
|C → A|2|3|2/3 ≈ 66,67%
Hai luật cuối đều có support 2/6. Đảo chiều đổi tập hóa đơn được xét nên confidence thay đổi. Với minsup = 30% và minconf = 60%, C → A đạt cả hai yêu cầu, A → C bị loại vì confidence chỉ bằng 50%.
@rules
**Mở rộng để hiểu ý nghĩa.** Nếu một mặt hàng vốn đã được 95% khách mua, luật có confidence 90% chưa chắc là gợi ý tốt. Lift so confidence với tỷ lệ xuất hiện chung của vế phải. Với A → B, lift = 0,75/(4/6) = 1,125. Trong bộ mẫu nhỏ này, tỷ lệ mua B ở nhóm đã mua A cao hơn tỷ lệ chung 12,5% theo nghĩa tương đối.
?Nếu có 100 hóa đơn, 40 chứa A, 30 chứa B và 24 chứa cả hai, với minsup 20% và minconf 70% thì giữ chiều nào?~Support giống nhau nhưng thử chia 24 cho hai mẫu số 40 và 30.~Hai chiều có support 24%. A → B chỉ đạt 60% confidence. B → A đạt 80%. Chỉ giữ B → A.
# Vì sao Apriori có thể cắt tỉa?
Một tập được gọi là **phổ biến** (frequent) khi support đạt minsup. Với d mục, có 2ᵈ − 1 tập khác rỗng. Chỉ 20 mục đã có hơn một triệu tập. Kiểm tra từng tập trên mọi giao dịch rất tốn công.
Chìa khóa của Apriori là nếu thêm điều kiện vào một tập, số giao dịch thỏa mãn chỉ có thể giữ nguyên hoặc giảm. Hóa đơn nào chứa ABC chắc chắn cũng chứa AB. Vì vậy count(ABC) ≤ count(AB).
1. Nếu ABC phổ biến, mọi tập con khác rỗng của nó cũng phải phổ biến.
2. Nếu AB không phổ biến, loại ngay ABC, ABE và mọi tập lớn hơn có chứa AB.
3. Nếu cả AB, AC và BC đều phổ biến, ABC mới chỉ là **ứng viên**. Vẫn cần đếm số hóa đơn có đủ cả ba.
Trong đề 20211 câu 33, cặp 14 xuất hiện 4 lần trong khi ngưỡng đếm là 6. Tập 124 xuất hiện nhiều nhất 4 lần nên chắc chắn không đạt. Không cần quét lại dữ liệu cho bộ ba đó.
!Tính chất trên áp dụng cho support của tập mục. Không tự động suy ra rằng thêm điều kiện vào vế trái luôn làm confidence giảm.
# Chạy Apriori từ đầu đến cuối
Dùng lại 6 giao dịch ở đầu bài, chọn ngưỡng đếm 2, tức minsup = 2/6. Ký hiệu Cₖ là tập ứng viên có k mục và Fₖ là các ứng viên đã đếm và đạt ngưỡng.
**Vòng 1.** Quét dữ liệu đếm mục đơn. A có 4, B có 4, C có 3, E có 2. Tất cả đều đạt nên F₁ gồm A, B, C, E.
**Vòng 2.** Ghép từng cặp từ F₁. Với d mục có d(d−1)/2 cặp, ở đây có 4 × 3/2 = 6 cặp cần xét.
|Ứng viên C₂|Giao dịch chứa nó|Số đếm|Giữ?
|AB|T1, T2, T4|3|Có
|AC|T3, T4|2|Có
|AE|T1|1|Không
|BC|T4|1|Không
|BE|T1|1|Không
|CE|T6|1|Không
**Vòng 3.** F₂ chỉ còn AB và AC. Hai tập có chung tiền tố A nên nối thành ABC. Kiểm tra ba tập con AB, AC, BC. Vì BC không thuộc F₂, loại ABC trước khi đếm. Không còn ứng viên nên dừng.
Kết quả mọi tập phổ biến gồm A, B, C, E, AB, AC. Chỉ AB và AC đủ dài để tách thành luật có hai vế khác rỗng.
?Nếu hạ ngưỡng đếm từ 2 xuống 1, ABC có phổ biến không?~Tìm giao dịch duy nhất chứa cả ba mục.~Có. T4 chứa A, B, C nên count(ABC) = 1. Thay đổi minsup có thể làm thay đổi cả các vòng sinh ứng viên sau đó.
# Nối và tỉa tập bốn mục
Bài ở slide 21 cho F₃ gồm 123, 124, 134, 135 và 234. Mỗi chữ số là một mục. Để sinh tập 4 mục, sắp xếp mục theo một thứ tự chung, rồi ghép hai bộ ba có cùng hai mục đầu.
|Nối|Ứng viên|Kiểm tra tập con
|123 và 124|1234|123, 124, 134, 234 đều có mặt
|134 và 135|1345|Thiếu 145 và 345
Sau bước tỉa, C₄ còn **1234**. Chưa thể đặt 1234 vào F₄ nếu chưa kiểm tra support. Trong bài thi, hãy đọc kỹ đề hỏi sau bước nối, sau bước tỉa hay sau khi đếm giao dịch.
# Sinh luật và lọc theo minconf
Với mỗi tập phổ biến F, chọn một tập con X khác rỗng và khác F làm vế trái. Vế phải gồm các mục còn lại. Với k mục có 2ᵏ cách chọn tập con. Bỏ tập rỗng và toàn bộ F, còn tối đa 2ᵏ − 2 luật trước khi lọc.
Ví dụ F = ABC cho 6 luật là A → BC, B → AC, C → AB, AB → C, AC → B và BC → A. Phải kiểm tra confidence riêng từng hướng vì các vế trái có thể có support khác nhau.
Trở lại ví dụ 6 hóa đơn với ngưỡng đếm 2 và minconf 60%. AB sinh A → B và B → A, cả hai đạt 75%. AC sinh A → C đạt 50% và C → A đạt khoảng 66,67%. **Ba luật được giữ** là A → B, B → A và C → A.
**Ứng dụng.** Trong gợi ý sản phẩm, có thể chỉ quan tâm luật có mặt hàng cần gợi ý ở vế phải. Khi vế phải được giới hạn thành nhãn lớp, ta có luật kết hợp cho phân lớp (CAR). Trước khi triển khai, cần kiểm tra lại trên giao dịch mới vì một luật từ vài hóa đơn rất dễ thay đổi.
!Gặp bài Apriori, hãy ghi N và đổi minsup về ngưỡng đếm. Sau đó nối, tỉa, đếm để tìm tập phổ biến. Cuối cùng sinh luật và chia số đếm của hợp cho số đếm vế trái để kiểm tra minconf.`
};
