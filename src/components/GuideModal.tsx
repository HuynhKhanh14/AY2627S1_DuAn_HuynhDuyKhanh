/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, X, Database, CheckCircle2 } from 'lucide-react';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Modal hiển thị tài liệu hướng dẫn sử dụng và thuyết minh đề tài
 */
export const GuideModal: React.FC<GuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl max-w-3xl w-full shadow-xl border border-slate-200 overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Hướng dẫn sử dụng &amp; Thuyết minh đề tài</h2>
              <p className="text-xs text-slate-500">Hệ thống Khai thác Tập mục hiếm Bảo toàn Quyền riêng tư (PPRIM)</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Đóng hướng dẫn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6 text-sm text-slate-700 leading-relaxed">
          {/* Sinh viên & Giảng viên */}
          <div className="bg-[#FAFBFD] border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row justify-between gap-3">
            <div>
              <span className="text-xs font-medium text-slate-500 block">Sinh viên thực hiện</span>
              <span className="font-bold text-slate-900 text-base">Huỳnh Duy Khánh</span>
              <span className="text-slate-500 text-xs block">MSSV: 52300036 &bull; Đại học Tôn Đức Thắng</span>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 block">Giảng viên hướng dẫn</span>
              <span className="font-bold text-slate-900 text-base">TS. Nguyễn Chí Thiện</span>
              <span className="text-slate-500 text-xs block">Khoa Công nghệ Thông tin</span>
            </div>
          </div>

          {/* Tổng quan */}
          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Database className="w-4 h-4 text-blue-600" />
              1. Khái niệm Khai thác Tập hiếm &amp; Bảo toàn riêng tư
            </h3>
            <p>
              <strong>Tập mục hiếm (Rare Itemset):</strong> Là các tập mục có tần số xuất hiện thấp trong cơ sở dữ liệu
              (từ ngưỡng tối thiểu đến <em>Max Support</em>). Dù xuất hiện ít, chúng thường phản ánh giao dịch giá trị cao,
              tổ hợp bất thường hoặc hành vi đặc thù cần phân tích.
            </p>
            <p>
              <strong>Khử mẫn cảm dữ liệu (Data Sanitization):</strong> Loại bỏ có chọn lọc phần tử nạn nhân trong một số giao dịch
              nhằm che giấu hoàn toàn các tập nhạy cảm (Hiding Failure = 0%) trong khi bảo toàn tối đa tập hiếm lành tính.
            </p>
          </div>

          {/* Các chức năng chính */}
          <div className="space-y-2.5">
            <h3 className="font-bold text-slate-900 text-base">2. Quy trình thực hiện trên hệ thống</h3>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
              <div className="p-3.5">
                <strong className="text-slate-900">Tải dữ liệu:</strong> Chọn tập mẫu chuẩn UCI Online Retail II, tải tệp CSV/Excel từ máy hoặc dùng trình sinh dữ liệu mô phỏng. Hệ thống tự động lọc đơn hủy (InvoiceNo bắt đầu bằng &lsquo;C&rsquo;) và Quantity &le; 0.
              </div>
              <div className="p-3.5">
                <strong className="text-slate-900">Khai thác tập hiếm:</strong> Thiết lập Max Support (0.001 – 0.1), chọn thuật toán (Branch-and-Bound, Apriori hoặc FP-Growth) hoặc so sánh tốc độ cả 3 thuật toán.
              </div>
              <div className="p-3.5">
                <strong className="text-slate-900">Chọn tập nhạy cảm:</strong> Đánh dấu thủ công hoặc chọn nhanh theo nhóm các tập hiếm cần bảo vệ.
              </div>
              <div className="p-3.5">
                <strong className="text-slate-900">Ẩn dữ liệu:</strong> Chọn 1 trong 4 chiến lược:
                <ul className="list-disc pl-5 mt-1 space-y-0.5 text-slate-600 text-xs">
                  <li><strong>Random Victim:</strong> Chọn ngẫu nhiên mục cần xóa (đường cơ sở).</li>
                  <li><strong>Min-Cost Victim:</strong> Ưu tiên xóa mục ít ảnh hưởng tới tập hiếm lành tính nhất (giảm Side Effect).</li>
                  <li><strong>Max-Coverage Victim:</strong> Ưu tiên xóa mục xuất hiện trong nhiều tập nhạy cảm nhất (giảm Miss Cost).</li>
                  <li><strong>Hybrid Optimal (Đề xuất):</strong> Kết hợp sắp xếp giao dịch rủi ro thấp và hàm điểm đa trọng số (Coverage &minus; 1.5&times;SE).</li>
                </ul>
              </div>
              <div className="p-3.5">
                <strong className="text-slate-900">Báo cáo &amp; Kết quả:</strong> Theo dõi các chỉ số HF, MC, SE, Ghost Rare, Distortion, phân tích độ nhạy, đối chiếu từng giao dịch sửa đổi và xuất tệp CSV/Excel/JSON/PDF.
              </div>
            </div>
          </div>

          {/* Các chỉ số đánh giá */}
          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 text-base">3. Các chỉ số đo lường chất lượng</h3>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Hiding Failure (HF):</strong> Tỷ lệ tập nhạy cảm vẫn còn bị lộ sau khử mẫn cảm. Mục tiêu lý tưởng: 0.00%.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Miss Cost (MC):</strong> Số lượng giao dịch trong cơ sở dữ liệu gốc bị chỉnh sửa.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Side Effect (SE):</strong> Số lượng tập hiếm không nhạy cảm bị mất sau khi xóa mục.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FAFBFD] border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Đã hiểu &amp; Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
