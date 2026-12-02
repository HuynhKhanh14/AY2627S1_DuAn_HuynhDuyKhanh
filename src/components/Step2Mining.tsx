/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Play,
  Search,
  ArrowRight,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Transaction,
  Itemset,
  MiningAlgorithm,
  ItemMetadata,
  MiningComparisonItem,
} from '../types';
import { executeMiningAPI, executeMiningCompareAPI } from '../lib/api';
import { Pagination } from './Pagination';

interface Step2MiningProps {
  transactions: Transaction[];
  itemMetadataMap: Map<string, ItemMetadata>;
  allRareItemsets: Itemset[];
  miningTime: number | null;
  maxSupportRatio: number;
  selectedAlgorithm: MiningAlgorithm;
  onMiningCompleted: (
    itemsets: Itemset[],
    executionTime: number,
    maxSupport: number,
    algorithm: MiningAlgorithm
  ) => void;
  onNext: () => void;
  onPrev: () => void;
}

export const Step2Mining: React.FC<Step2MiningProps> = ({
  transactions,
  itemMetadataMap,
  allRareItemsets,
  miningTime,
  maxSupportRatio: initialMaxSupport,
  selectedAlgorithm: initialAlgorithm,
  onMiningCompleted,
  onNext,
  onPrev,
}) => {
  const [maxSupport, setMaxSupport] = useState<number>(initialMaxSupport || 0.01);
  const [minSupportCount, setMinSupportCount] = useState<number>(1);
  const [algorithm, setAlgorithm] = useState<MiningAlgorithm>(
    initialAlgorithm || 'branch_and_bound'
  );
  const [maxTransactionsLimit, setMaxTransactionsLimit] = useState<number>(10000);
  const [minItemsetSize, setMinItemsetSize] = useState<number>(1);
  const [maxItemsetSize, setMaxItemsetSize] = useState<number>(3);
  const [isMining, setIsMining] = useState<boolean>(false);
  const [isComparing, setIsComparing] = useState<boolean>(false);
  const [algoComparison, setAlgoComparison] = useState<MiningComparisonItem[] | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lengthFilter, setLengthFilter] = useState<number | 'all'>('all');
  const [sortBy, setSortBy] = useState<'support_asc' | 'support_desc' | 'length_desc'>('support_asc');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  const itemNamesMap = new Map<string, string>();
  for (const [code, meta] of itemMetadataMap.entries()) {
    itemNamesMap.set(code, meta.description);
  }

  const effectiveTransactions =
    transactions.length > maxTransactionsLimit
      ? transactions.slice(0, maxTransactionsLimit)
      : transactions;

  const maxSupportCount = Math.floor(maxSupport * effectiveTransactions.length);

  const handleStartMining = async () => {
    setIsMining(true);
    setCurrentPage(1);
    try {
      const { itemsets, executionTime } = await executeMiningAPI(
        effectiveTransactions,
        algorithm,
        maxSupport,
        minSupportCount,
        itemNamesMap,
        maxItemsetSize
      );
      const filtered = itemsets.filter((it) => it.length >= minItemsetSize);
      onMiningCompleted(filtered, executionTime, maxSupport, algorithm);
    } catch (err) {
      console.error('Lỗi khi khai thác:', err);
    } finally {
      setIsMining(false);
    }
  };

  const handleCompareAlgorithms = async () => {
    setIsComparing(true);
    try {
      const results = await executeMiningCompareAPI(
        effectiveTransactions,
        maxSupport,
        minSupportCount,
        itemNamesMap,
        maxItemsetSize
      );
      setAlgoComparison(results);
    } catch (err) {
      console.error('Lỗi khi so sánh thuật toán:', err);
    } finally {
      setIsComparing(false);
    }
  };

  const filteredItemsets = allRareItemsets
    .filter((itemset) => {
      if (lengthFilter !== 'all' && itemset.length !== lengthFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        itemset.items.some((code) => code.toLowerCase().includes(q)) ||
        itemset.itemNames.some((name) => name.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => {
      if (sortBy === 'support_desc') return b.supportCount - a.supportCount || b.length - a.length;
      if (sortBy === 'length_desc') return b.length - a.length || a.supportCount - b.supportCount;
      return a.supportCount - b.supportCount || b.length - a.length;
    });

  const totalPages = Math.max(1, Math.ceil(filteredItemsets.length / itemsPerPage));
  const paginatedItemsets = filteredItemsets.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const sizeCounts = [1, 2, 3, 4].map((len) => ({
    len,
    count: allRareItemsets.filter((it) => it.length === len).length,
  }));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Khai thác tập mục hiếm
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Thiết lập ngưỡng hỗ trợ và đối chứng hiệu năng giữa Branch-and-Bound, Apriori và FP-Growth.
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
            disabled={allRareItemsets.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
          >
            <span>Tiếp tục: Chọn tập nhạy cảm</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Configuration Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">Max Support</label>
              <span className="text-xs font-mono tabular-nums font-semibold text-blue-600">
                {(maxSupport * 100).toFixed(2)}% ({maxSupportCount} tx)
              </span>
            </div>
            <input
              type="range"
              min="0.001"
              max="0.1"
              step="0.001"
              value={maxSupport}
              onChange={(e) => setMaxSupport(parseFloat(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <input
              type="number"
              min="0.001"
              max="0.1"
              step="0.001"
              value={maxSupport}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                if (!isNaN(val) && val >= 0.001 && val <= 0.1) setMaxSupport(val);
              }}
              className="w-full px-3 py-2 text-xs font-mono tabular-nums rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2.5">
            <label className="text-xs font-semibold text-slate-700 block">
              Thuật toán khai thác
            </label>
            <select
              value={algorithm}
              onChange={(e) => setAlgorithm(e.target.value as MiningAlgorithm)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer text-slate-800 font-medium"
            >
              <option value="branch_and_bound">Branch-and-Bound</option>
              <option value="apriori">Apriori (Level-wise)</option>
              <option value="fp_growth">FP-Growth (FP-Tree)</option>
            </select>
            <p className="text-xs text-slate-500">
              {algorithm === 'branch_and_bound' && 'Cắt tỉa nhánh bằng cận trên đơn điệu nghịch.'}
              {algorithm === 'apriori' && 'Sinh và lọc ứng viên từng bậc kích thước.'}
              {algorithm === 'fp_growth' && 'Dựng cây tiền tố và cơ sở mẫu điều kiện.'}
            </p>
          </div>

          <div className="space-y-2.5">
            <label className="text-xs font-semibold text-slate-700 block">
              Giới hạn số giao dịch
            </label>
            <input
              type="number"
              min="100"
              max="50000"
              step="500"
              value={maxTransactionsLimit}
              onChange={(e) => setMaxTransactionsLimit(parseInt(e.target.value) || 10000)}
              className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-slate-500">
              Áp dụng trên {effectiveTransactions.length.toLocaleString()} giao dịch.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-slate-100">
          <label className="space-y-1.5 block">
            <span className="text-xs font-medium text-slate-600 block">
              Min Support Count (&ge; {minSupportCount} tx)
            </span>
            <input
              type="number"
              min={1}
              max={Math.max(1, maxSupportCount)}
              value={minSupportCount}
              onChange={(e) => setMinSupportCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="w-full px-3 py-2 text-xs font-mono tabular-nums rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-medium text-slate-600 block">Kích thước tối thiểu</span>
            <select
              value={minItemsetSize}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                setMinItemsetSize(val);
                if (val > maxItemsetSize) setMaxItemsetSize(val);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value={1}>1-itemset trở lên</option>
              <option value={2}>2-itemset trở lên</option>
              <option value={3}>3-itemset trở lên</option>
            </select>
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-medium text-slate-600 block">Kích thước tối đa</span>
            <select
              value={maxItemsetSize}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                setMaxItemsetSize(val);
                if (val < minItemsetSize) setMinItemsetSize(val);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value={2}>Tối đa 2-itemset</option>
              <option value={3}>Tối đa 3-itemset (Khuyên dùng)</option>
              <option value={4}>Tối đa 4-itemset</option>
            </select>
          </label>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleCompareAlgorithms}
            disabled={isComparing || effectiveTransactions.length === 0}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <BarChart3 className="w-4 h-4 text-slate-500" />
            <span>{isComparing ? 'Đang đo benchmark...' : 'So sánh tốc độ 3 thuật toán'}</span>
          </button>

          <button
            type="button"
            onClick={handleStartMining}
            disabled={isMining}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{isMining ? 'Đang khai thác...' : 'Bắt đầu khai thác'}</span>
          </button>
        </div>
      </div>

      {/* 3-Algorithm Comparison Card */}
      {algoComparison && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Đối chứng 3 thuật toán khai thác
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {effectiveTransactions.length} giao dịch &middot; MaxSupport {(maxSupport * 100).toFixed(2)}% &middot; MaxSize {maxItemsetSize}
              </p>
            </div>
            {algoComparison.every((item) => item.matchesBaseline) && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Khớp nghiệm 100%
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 text-xs font-medium text-slate-400">
                    <th className="py-2.5 px-3">Thuật toán</th>
                    <th className="py-2.5 px-3 text-right">Tập hiếm</th>
                    <th className="py-2.5 px-3 text-right">Thời gian</th>
                    <th className="py-2.5 px-3 text-right">Độ khớp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {algoComparison.map((row) => (
                    <tr key={row.algorithm}>
                      <td className="py-3 px-3 font-medium text-slate-900">{row.algorithmLabel}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-slate-800">
                        {row.rareCount}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-blue-600 font-semibold">
                        {row.executionTimeMs.toFixed(2)} ms
                      </td>
                      <td className="py-3 px-3 text-right text-xs font-medium text-emerald-700">
                        {row.matchesBaseline ? '100%' : 'Sai lệch'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={algoComparison} margin={{ top: 10, right: 15, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="algorithmLabel" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} unit=" ms" axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(value) => [`${value ?? 0} ms`, 'Thời gian chạy']}
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: 'none',
                      borderRadius: '0.75rem',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="executionTimeMs" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Results KPI Strip + Table */}
      {miningTime !== null && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5">
              <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                {allRareItemsets.length.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500 mt-1">Tổng tập mục hiếm tìm thấy</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5">
              <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                {miningTime}s
              </div>
              <div className="text-xs text-slate-500 mt-1">Thời gian thực thi</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5">
              <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                {minSupportCount} – {maxSupportCount}
              </div>
              <div className="text-xs text-slate-500 mt-1">Khoảng Support Count hợp lệ</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden">
            <div className="px-6 pt-5 pb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Danh sách tập mục hiếm
              </h3>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Tìm mã hoặc tên sản phẩm..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-[#FAFBFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="inline-flex items-center gap-1 p-1 bg-slate-100/90 rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setLengthFilter('all');
                      setCurrentPage(1);
                    }}
                    className={`px-2.5 py-1 text-xs rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      lengthFilter === 'all'
                        ? 'bg-white text-slate-900 font-semibold shadow-xs'
                        : 'text-slate-500 font-medium hover:text-slate-800'
                    }`}
                  >
                    Tất cả
                  </button>
                  {sizeCounts
                    .filter((s) => s.count > 0)
                    .map((s) => (
                      <button
                        key={s.len}
                        type="button"
                        onClick={() => {
                          setLengthFilter(s.len);
                          setCurrentPage(1);
                        }}
                        className={`px-2.5 py-1 text-xs rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                          lengthFilter === s.len
                            ? 'bg-white text-slate-900 font-semibold shadow-xs'
                            : 'text-slate-500 font-medium hover:text-slate-800'
                        }`}
                      >
                        {s.len}-item
                      </button>
                    ))}
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as 'support_asc' | 'support_desc' | 'length_desc');
                    setCurrentPage(1);
                  }}
                  className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-700 font-medium cursor-pointer focus:outline-none"
                >
                  <option value="support_asc">Hiếm nhất trước</option>
                  <option value="support_desc">Support giảm dần</option>
                  <option value="length_desc">Kích thước lớn nhất</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 text-xs font-medium text-slate-400">
                    <th className="py-3 px-6 w-16">#</th>
                    <th className="py-3 px-4">Tập mục (StockCode &amp; Tên)</th>
                    <th className="py-3 px-4">Kích thước</th>
                    <th className="py-3 px-4 text-right">Support Count</th>
                    <th className="py-3 px-6 text-right">Tỷ lệ Support</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedItemsets.length > 0 ? (
                    paginatedItemsets.map((itemset, idx) => {
                      const absoluteIndex = (currentPage - 1) * itemsPerPage + idx + 1;
                      return (
                        <tr key={itemset.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-6 font-mono tabular-nums text-xs text-slate-400">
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
                          <td className="py-3.5 px-6 text-right font-mono tabular-nums text-blue-600 font-semibold">
                            {(itemset.supportRatio * 100).toFixed(2)}%
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-xs text-slate-500">
                        Không tìm thấy tập hiếm nào phù hợp với bộ lọc.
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
        </>
      )}
    </div>
  );
};
