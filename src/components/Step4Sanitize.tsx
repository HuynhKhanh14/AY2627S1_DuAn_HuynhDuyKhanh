/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  SanitizeVariant,
  SanitizationResult,
  Itemset,
  Transaction,
} from '../types';
import { executeSanitizeAPI } from '../lib/api';

interface Step4SanitizeProps {
  originalTransactions: Transaction[];
  sensitiveItemsets: Itemset[];
  allRareItemsets: Itemset[];
  maxSupportRatio: number;
  lastSanitizationResult: SanitizationResult | null;
  onSanitizeCompleted: (result: SanitizationResult) => void;
  onNext: () => void;
  onPrev: () => void;
}

const variants: {
  id: SanitizeVariant;
  title: string;
  tag: string;
  description: string;
  footer: string;
}[] = [
  {
    id: 'random',
    title: 'Random Victim',
    tag: 'Cơ sở',
    description: 'Chọn ngẫu nhiên một mục thuộc tập nhạy cảm trong giao dịch chứa nó để loại bỏ.',
    footer: 'Baseline tham chiếu',
  },
  {
    id: 'min_cost',
    title: 'Min-Cost Victim',
    tag: 'Ít mất mẫu',
    description: 'Ưu tiên xóa mục ít làm phá vỡ các tập hiếm không nhạy cảm khác nhất.',
    footer: 'Tối thiểu Side Effect (SE)',
  },
  {
    id: 'max_coverage',
    title: 'Max-Coverage Victim',
    tag: 'Bao phủ cao',
    description: 'Chọn mục xuất hiện trong nhiều tập nhạy cảm nhất để che giấu đồng thời nhiều mẫu.',
    footer: 'Tối thiểu Miss Cost (MC)',
  },
  {
    id: 'hybrid_optimal',
    title: 'Hybrid Optimal',
    tag: 'Đề xuất',
    description: 'Ưu tiên giao dịch ít chứa mẫu lành tính kết hợp hàm điểm đa trọng số (Cov − 1.5×SE).',
    footer: 'Cân bằng tối ưu SE & MC',
  },
];

export const Step4Sanitize: React.FC<Step4SanitizeProps> = ({
  originalTransactions,
  sensitiveItemsets,
  allRareItemsets,
  maxSupportRatio,
  lastSanitizationResult,
  onSanitizeCompleted,
  onNext,
  onPrev,
}) => {
  const [variant, setVariant] = useState<SanitizeVariant>('hybrid_optimal');
  const [isSanitizing, setIsSanitizing] = useState<boolean>(false);

  const handleStartSanitizing = async () => {
    setIsSanitizing(true);
    try {
      const result = await executeSanitizeAPI(
        originalTransactions,
        sensitiveItemsets,
        allRareItemsets,
        variant,
        maxSupportRatio
      );
      onSanitizeCompleted(result);
    } catch (err) {
      console.error('Lỗi khi khử mẫn cảm:', err);
    } finally {
      setIsSanitizing(false);
    }
  };

  const hasResult = lastSanitizationResult !== null;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Ẩn dữ liệu bảo toàn riêng tư
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Lựa chọn chiến lược loại bỏ phần tử nạn nhân để che giấu {sensitiveItemsets.length} tập nhạy cảm.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onPrev}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={!hasResult}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
          >
            <span>Xem báo cáo &amp; Kết quả</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Strategy Selection Grid */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">Chiến lược khử mẫn cảm</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Chọn 1 trong 4 biến thể để áp dụng lên {originalTransactions.length.toLocaleString()} giao dịch gốc.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Mục tiêu xử lý: <strong className="text-slate-900 tabular-nums">{sensitiveItemsets.length}</strong> tập nhạy cảm
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {variants.map((v) => {
            const isSelected = variant === v.id;
            return (
              <div
                key={v.id}
                onClick={() => setVariant(v.id)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/30 ring-1 ring-blue-600'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-bold text-slate-900 text-sm">{v.title}</span>
                    <input
                      type="radio"
                      name="variant_radio"
                      checked={isSelected}
                      onChange={() => setVariant(v.id)}
                      className="accent-blue-600 cursor-pointer"
                    />
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{v.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="font-medium text-slate-500">{v.footer}</span>
                  <span className={`font-semibold ${v.id === 'hybrid_optimal' ? 'text-blue-600' : 'text-slate-400'}`}>
                    {v.tag}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Tạo phiên bản cơ sở dữ liệu làm sạch mới không làm thay đổi dữ liệu gốc.</span>
          </div>

          <button
            type="button"
            onClick={handleStartSanitizing}
            disabled={isSanitizing || sensitiveItemsets.length === 0}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-xs transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <EyeOff className="w-4 h-4" />
            <span>{isSanitizing ? 'Đang thực thi ẩn dữ liệu...' : 'Bắt đầu ẩn dữ liệu'}</span>
          </button>
        </div>
      </div>

      {/* Sanitization Result KPI Strip */}
      {hasResult && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Đã ẩn thành công {lastSanitizationResult.metrics.hiddenSensitive}/{lastSanitizationResult.metrics.totalSensitive} tập nhạy cảm
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Biến thể {lastSanitizationResult.metrics.variantLabel} &middot; Đã xóa{' '}
                  <span className="font-mono tabular-nums font-semibold text-slate-800">
                    {lastSanitizationResult.deletedItemsCount}
                  </span>{' '}
                  item từ{' '}
                  <span className="font-mono tabular-nums font-semibold text-slate-800">
                    {lastSanitizationResult.metrics.mc}
                  </span>{' '}
                  giao dịch
                </p>
              </div>
            </div>

            <span className="text-xs font-mono tabular-nums font-semibold text-slate-600 shrink-0">
              Runtime: {lastSanitizationResult.metrics.runtime}s
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5">
              <div className="text-2xl font-bold tracking-tight text-emerald-600 tabular-nums">
                {lastSanitizationResult.metrics.hf}%
              </div>
              <div className="text-xs text-slate-500 mt-1">Hiding Failure (HF)</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5">
              <div className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {lastSanitizationResult.metrics.mc}
              </div>
              <div className="text-xs text-slate-500 mt-1">Miss Cost (MC)</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5">
              <div className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {lastSanitizationResult.metrics.se}
              </div>
              <div className="text-xs text-slate-500 mt-1">Side Effect (SE)</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5">
              <div className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {lastSanitizationResult.metrics.ghostRareCount ?? 0}
              </div>
              <div className="text-xs text-slate-500 mt-1">Ghost Rare</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5">
              <div className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {lastSanitizationResult.metrics.distortionPercent ?? 0}%
              </div>
              <div className="text-xs text-slate-500 mt-1">Data Distortion</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
