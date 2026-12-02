/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  CheckSquare,
  Square,
  Search,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { Itemset, Transaction } from '../types';
import { containsItemset } from '../lib/algorithms';
import { Pagination } from './Pagination';

interface Step3SensitiveProps {
  allRareItemsets: Itemset[];
  transactions: Transaction[];
  selectedSensitiveIds: Set<string>;
  onToggleSensitive: (id: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onSelectTopRare: (count: number) => void;
  onSelectRandom: (count: number) => void;
  onSelectMultiItem: (count: number) => void;
  onNext: () => void;
  onPrev: () => void;
}

export const Step3Sensitive: React.FC<Step3SensitiveProps> = ({
  allRareItemsets,
  transactions,
  selectedSensitiveIds,
  onToggleSensitive,
  onSelectAll,
  onDeselectAll,
  onSelectTopRare,
  onSelectRandom,
  onSelectMultiItem,
  onNext,
  onPrev,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [lengthFilter, setLengthFilter] = useState<'all' | '1' | '2' | '3+'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredItemsets = allRareItemsets.filter((itemset) => {
    if (lengthFilter === '1' && itemset.length !== 1) return false;
    if (lengthFilter === '2' && itemset.length !== 2) return false;
    if (lengthFilter === '3+' && itemset.length < 3) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      itemset.items.some((code) => code.toLowerCase().includes(q)) ||
      itemset.itemNames.some((name) => name.toLowerCase().includes(q))
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredItemsets.length / itemsPerPage));
  const paginatedItemsets = filteredItemsets.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const selectedCount = selectedSensitiveIds.size;
  const isAllSelected = allRareItemsets.length > 0 && selectedCount === allRareItemsets.length;

  const selectedItemsets = allRareItemsets.filter((it) => selectedSensitiveIds.has(it.id));
  const impactedTxCount = React.useMemo(() => {
    if (selectedItemsets.length === 0 || transactions.length === 0) return 0;
    let count = 0;
    for (const tx of transactions) {
      const txSet = new Set(tx.items);
      if (selectedItemsets.some((sens) => containsItemset(txSet, sens.items))) {
        count++;
      }
    }
    return count;
  }, [selectedItemsets, transactions]);

  const topOverlappingItems = React.useMemo(() => {
    const freq = new Map<string, number>();
    for (const sens of selectedItemsets) {
      for (const code of sens.items) {
        freq.set(code, (freq.get(code) || 0) + 1);
      }
    }
    return Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
  }, [selectedItemsets]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Chọn tập nhạy cảm
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Đánh dấu các tập mục hiếm cần che giấu trước khi xuất bản cơ sở dữ liệu.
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
            disabled={selectedCount === 0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
          >
            <span>Tiếp tục: Ẩn dữ liệu</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Minimalist KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5">
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
            {selectedCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">Tập nhạy cảm đã chọn</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5">
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
            {impactedTxCount} / {transactions.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Giao dịch liên quan (ước tính MC tối đa)</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5">
          <div className="text-sm font-mono font-bold text-slate-900 truncate pt-1">
            {topOverlappingItems.length > 0
              ? topOverlappingItems.map(([code, c]) => `${code} (${c})`).join(' · ')
              : 'Chưa có lựa chọn'}
          </div>
          <div className="text-xs text-slate-500 mt-2">Mục chồng lấn nhiều nhất</div>
        </div>
      </div>

      {/* Quick Selection Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onSelectTopRare(5)}
          className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          Chọn Top 5 hiếm nhất
        </button>
        <button
          type="button"
          onClick={() => onSelectTopRare(10)}
          className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          Chọn Top 10
        </button>
        <button
          type="button"
          onClick={() => onSelectMultiItem(5)}
          className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          Chọn 5 tập &ge; 2 mục
        </button>
        <button
          type="button"
          onClick={() => onSelectRandom(5)}
          className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          Ngẫu nhiên 5 tập
        </button>
        <button
          type="button"
          onClick={isAllSelected ? onDeselectAll : onSelectAll}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          {isAllSelected ? (
            <>
              <Square className="w-3.5 h-3.5" />
              <span>Bỏ chọn tất cả</span>
            </>
          ) : (
            <>
              <CheckSquare className="w-3.5 h-3.5" />
              <span>Chọn tất cả</span>
            </>
          )}
        </button>
      </div>

      {/* Itemsets Selection Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="px-6 pt-5 pb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            Danh sách tập mục có thể đánh dấu
          </h3>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm theo mã hoặc tên sản phẩm..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-[#FAFBFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-slate-100/90 rounded-xl">
              {(['all', '1', '2', '3+'] as const).map((len) => (
                <button
                  key={len}
                  type="button"
                  onClick={() => {
                    setLengthFilter(len);
                    setCurrentPage(1);
                  }}
                  className={`px-2.5 py-1 text-xs rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    lengthFilter === len
                      ? 'bg-white text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-500 font-medium hover:text-slate-800'
                  }`}
                >
                  {len === 'all' ? 'Tất cả' : `${len}-item`}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 text-xs font-medium text-slate-400">
                <th className="py-3 px-6 w-12">
                  <span className="sr-only">Chọn</span>
                </th>
                <th className="py-3 px-3 w-14">#</th>
                <th className="py-3 px-4">Tập mục (Itemset)</th>
                <th className="py-3 px-4">Kích thước</th>
                <th className="py-3 px-4 text-right">Support Count</th>
                <th className="py-3 px-4 text-right">Support %</th>
                <th className="py-3 px-6 text-right">Phân loại</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedItemsets.length > 0 ? (
                paginatedItemsets.map((itemset, idx) => {
                  const absoluteIndex = (currentPage - 1) * itemsPerPage + idx + 1;
                  const isChecked = selectedSensitiveIds.has(itemset.id);
                  return (
                    <tr
                      key={itemset.id}
                      onClick={() => onToggleSensitive(itemset.id)}
                      className={`cursor-pointer transition-colors ${
                        isChecked ? 'bg-blue-50/40 hover:bg-blue-50/60' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-3.5 px-6" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleSensitive(itemset.id)}
                          className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                      </td>
                      <td className="py-3.5 px-3 font-mono tabular-nums text-xs text-slate-400">
                        {absoluteIndex}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-semibold text-xs text-slate-900">
                          {itemset.items.join(' · ')}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                          {itemset.itemNames.join(' + ')}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 tabular-nums">
                        {itemset.length}-itemset
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {itemset.supportCount}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-600">
                        {(itemset.supportRatio * 100).toFixed(2)}%
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-medium border ${
                            isChecked
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-white text-slate-500 border-slate-200'
                          }`}
                        >
                          {isChecked ? 'Nhạy cảm' : 'Bình thường'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-slate-500">
                    Không tìm thấy tập mục nào phù hợp.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
};
