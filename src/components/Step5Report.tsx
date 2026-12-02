/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import {
  FileText,
  Download,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Search,
  Trash2,
  Activity,
  Sparkles,
  FileSpreadsheet,
  FileJson,
  ArrowLeft,
} from 'lucide-react';
import {
  SanitizationResult,
  ExperimentMetrics,
  Transaction,
  Itemset,
  ItemMetadata,
  SensitivitySweepPoint,
  ExperimentHistoryEntry,
} from '../types';
import {
  exportSanitizedCSV,
  exportEvaluationPDF,
  exportSanitizedExcel,
  exportExperimentJSON,
} from '../lib/exportUtils';
import { executeBenchmarkAPI, executeSensitivitySweepAPI } from '../lib/api';
import { Pagination } from './Pagination';

interface Step5ReportProps {
  sanitizationResult: SanitizationResult;
  originalTransactions: Transaction[];
  sensitiveItemsets: Itemset[];
  allRareItemsets: Itemset[];
  itemMetadataMap: Map<string, ItemMetadata>;
  maxSupportRatio: number;
  miningAlgorithm: string;
  datasetName: string;
  experimentHistory: ExperimentHistoryEntry[];
  onClearHistory: () => void;
  onResetExperiment: () => void;
  onPrev: () => void;
}

const DONUT_COLORS = ['#3b82f6', '#93c5fd'];

export const Step5Report: React.FC<Step5ReportProps> = ({
  sanitizationResult,
  originalTransactions,
  sensitiveItemsets,
  allRareItemsets,
  itemMetadataMap,
  maxSupportRatio,
  miningAlgorithm,
  datasetName,
  experimentHistory,
  onClearHistory,
  onResetExperiment,
  onPrev,
}) => {
  const [comparisonList, setComparisonList] = useState<ExperimentMetrics[]>([
    sanitizationResult.metrics,
  ]);
  const [isBenchmarking, setIsBenchmarking] = useState(false);
  const [sweepPoints, setSweepPoints] = useState<SensitivitySweepPoint[] | null>(null);
  const [isSweeping, setIsSweeping] = useState(false);
  const [sweepMetric, setSweepMetric] = useState<'se' | 'mc'>('se');
  const [activeTab, setActiveTab] = useState<'charts' | 'diff' | 'sensitive' | 'history' | 'theory'>('charts');
  const [diffSearch, setDiffSearch] = useState('');
  const [diffPage, setDiffPage] = useState(1);
  const [historyFilter, setHistoryFilter] = useState<string>('all');
  const diffPerPage = 8;

  const { metrics } = sanitizationResult;
  const totalTx = originalTransactions.length;
  const modifiedTxCount = metrics.mc;
  const preservedTxCount = Math.max(0, totalTx - modifiedTxCount);
  const preservedPct = totalTx > 0 ? ((preservedTxCount / totalTx) * 100).toFixed(1) : '100.0';
  const modifiedPct = totalTx > 0 ? ((modifiedTxCount / totalTx) * 100).toFixed(1) : '0.0';

  const pieData = [
    { name: 'Giữ nguyên vẹn', value: preservedTxCount },
    { name: 'Đã sửa đổi', value: modifiedTxCount },
  ];

  const barChartData = comparisonList.map((item) => ({
    name:
      item.variant === 'random'
        ? 'Random'
        : item.variant === 'min_cost'
        ? 'Min-Cost'
        : item.variant === 'max_coverage'
        ? 'Max-Cov'
        : 'Hybrid',
    'Miss Cost (MC)': item.mc,
    'Side Effect (SE)': item.se,
  }));

  const maxComparisonSE = Math.max(1, ...comparisonList.map((c) => c.se), ...comparisonList.map((c) => c.mc));

  const handleRunAllVariantsBenchmark = async () => {
    setIsBenchmarking(true);
    try {
      const results = await executeBenchmarkAPI(
        originalTransactions,
        sensitiveItemsets,
        allRareItemsets,
        maxSupportRatio
      );
      setComparisonList(results);
    } catch (err) {
      console.error('Lỗi khi chạy benchmark:', err);
    } finally {
      setIsBenchmarking(false);
    }
  };

  const handleRunSensitivitySweep = async () => {
    setIsSweeping(true);
    try {
      const points = await executeSensitivitySweepAPI(
        originalTransactions,
        sensitiveItemsets,
        allRareItemsets,
        maxSupportRatio
      );
      setSweepPoints(points);
    } catch (err) {
      console.error('Lỗi khi phân tích độ nhạy:', err);
    } finally {
      setIsSweeping(false);
    }
  };

  const handleDownloadCSV = () => {
    exportSanitizedCSV(
      sanitizationResult.sanitizedTransactions,
      itemMetadataMap,
      `sanitized_${sanitizationResult.variant}_transactions.csv`
    );
  };

  const handleDownloadExcel = () => {
    exportSanitizedExcel(
      sanitizationResult.sanitizedTransactions,
      itemMetadataMap,
      sanitizationResult
    );
  };

  const handleDownloadJSON = () => {
    exportExperimentJSON(sanitizationResult, comparisonList, sensitiveItemsets, {
      totalTransactions: totalTx,
      totalItems: itemMetadataMap.size,
      maxSupport: maxSupportRatio,
      algorithm: miningAlgorithm,
    });
  };

  const handleDownloadPDF = () => {
    exportEvaluationPDF(sanitizationResult, comparisonList, sensitiveItemsets, {
      totalTransactions: totalTx,
      totalItems: itemMetadataMap.size,
      maxSupport: maxSupportRatio,
      algorithm: miningAlgorithm,
    });
  };

  const allModifiedInvoices = Array.from(sanitizationResult.modifiedInvoiceIds).filter((invId) => {
    if (!diffSearch.trim()) return true;
    const q = diffSearch.toLowerCase();
    if (invId.toLowerCase().includes(q)) return true;
    const origTx = originalTransactions.find((t) => t.id === invId);
    return origTx ? origTx.items.some((c) => c.toLowerCase().includes(q)) : false;
  });
  const totalDiffPages = Math.max(1, Math.ceil(allModifiedInvoices.length / diffPerPage));
  const paginatedModifiedInvoices = allModifiedInvoices.slice(
    (diffPage - 1) * diffPerPage,
    diffPage * diffPerPage
  );

  const filteredHistory = experimentHistory.filter((entry) =>
    historyFilter === 'all' ? true : entry.variant === historyFilter
  );

  return (
    <div className="space-y-6">
      {/* Top Page Header Bar (Matching PaychainX Monitoring Header) */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Giám sát &amp; Báo cáo kết quả
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {datasetName} &middot; {metrics.variantLabel} &middot; MaxSupport {(maxSupportRatio * 100).toFixed(2)}%
          </p>
        </div>

        {/* Action Buttons matching Generate Report & Export Data */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onPrev}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
            <span>Quay lại</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPDF}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-slate-600" />
            <span>Xuất báo cáo PDF</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>CSV sạch</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadExcel}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-slate-600" />
            <span>Excel</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJSON}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileJson className="w-3.5 h-3.5 text-slate-600" />
            <span>JSON</span>
          </button>

          <button
            type="button"
            onClick={onResetExperiment}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Thí nghiệm mới</span>
          </button>
        </div>
      </div>

      {/* Segmented View Tabs (Matching Day | Week | Month | Year) */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100/90 rounded-xl">
        {[
          { id: 'charts', label: 'Tổng quan & Biểu đồ' },
          { id: 'diff', label: `Giao dịch sửa đổi (${sanitizationResult.modifiedInvoiceIds.size})` },
          { id: 'sensitive', label: 'Tập nhạy cảm & Side Effect' },
          { id: 'history', label: `Lịch sử (${experimentHistory.length})` },
          { id: 'theory', label: 'Lý thuyết & Kiểm chứng' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-3.5 py-1.5 text-xs sm:text-sm rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white text-slate-900 font-semibold shadow-xs'
                : 'text-slate-500 font-medium hover:text-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Minimalist KPI Summary Strip (Matching 324,567 Total transactions | 843 Suspicious) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5">
          <div className="flex items-baseline justify-between gap-2">
            <span
              className={`text-2xl sm:text-3xl font-bold tracking-tight tabular-nums ${
                metrics.hf === 0 ? 'text-slate-900' : 'text-red-600'
              }`}
            >
              {metrics.hf}%
            </span>
            <span className="text-xs font-semibold text-emerald-600">
              {metrics.hf === 0 ? '100% đã ẩn' : 'Còn rò rỉ'}
            </span>
          </div>
          <div className="text-xs text-slate-500 mt-1">Hiding Failure (HF)</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {metrics.mc.toLocaleString()}
            </span>
            <span className="text-xs text-slate-400 tabular-nums">/ {totalTx} tx</span>
          </div>
          <div className="text-xs text-slate-500 mt-1">Giao dịch sửa đổi (MC)</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {metrics.se.toLocaleString()}
            </span>
            <span className="text-xs text-slate-400 tabular-nums">
              GR: {metrics.ghostRareCount ?? 0}
            </span>
          </div>
          <div className="text-xs text-slate-500 mt-1">Tập hiếm mất mát (SE)</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {metrics.distortionPercent ?? 0}%
            </span>
            <span className="text-xs text-slate-400 tabular-nums">{metrics.runtime}s</span>
          </div>
          <div className="text-xs text-slate-500 mt-1">Độ méo dữ liệu &amp; Runtime</div>
        </div>
      </div>

      {/* TAB 1: OVERVIEW & CHARTS (3-Column Analytics Cards + Full-Width Table) */}
      {activeTab === 'charts' && (
        <div className="space-y-6">
          {/* 3-Card Row mirroring Transaction Volume | Transaction Status | Transaction Type */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Card 1: Variant Benchmark Comparison */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">So sánh biến thể</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    MC &amp; SE giữa các chiến lược
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRunAllVariantsBenchmark}
                  disabled={isBenchmarking}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  {isBenchmarking ? 'Đang đo...' : 'Chạy cả 4 biến thể'}
                </button>
              </div>

              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        border: 'none',
                        borderRadius: '0.75rem',
                        color: '#ffffff',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                    <Bar dataKey="Miss Cost (MC)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Side Effect (SE)" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Card 2: Transaction Status Donut (PaychainX style) */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Trạng thái giao dịch</h3>
                <p className="text-xs text-slate-500 mt-0.5">Tỷ lệ toàn vẹn cơ sở dữ liệu sau ẩn</p>
              </div>

              <div className="flex items-center justify-between gap-4 my-auto py-2">
                <div className="w-36 h-36 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={38}
                        outerRadius={64}
                        paddingAngle={3}
                        dataKey="value"
                        stroke="none"
                      >
                        {pieData.map((_entry, index) => (
                          <Cell key={`cell-${index}`} fill={DONUT_COLORS[index % DONUT_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          border: 'none',
                          borderRadius: '0.75rem',
                          color: '#ffffff',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex-1 space-y-4">
                  <div>
                    <div className="text-2xl font-bold text-slate-900 tabular-nums">{preservedPct}%</div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                      <span>Nguyên vẹn ({preservedTxCount})</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-900 tabular-nums">{modifiedPct}%</div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-blue-300 shrink-0" />
                      <span>Đã sửa đổi ({modifiedTxCount})</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 3: Horizontal Progress Bars (Matching Transaction Type card) */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Tác dụng phụ theo chiến lược</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {comparisonList.length === 1
                    ? 'Nhấn "Chạy cả 4 biến thể" để đối chiếu đầy đủ'
                    : 'So sánh số tập hiếm lành tính bị mất (SE)'}
                </p>
              </div>

              <div className="space-y-3.5 my-auto pt-3">
                {comparisonList.map((item) => {
                  const pct = Math.max(8, Math.round((item.se / maxComparisonSE) * 100));
                  const label =
                    item.variant === 'random'
                      ? 'Random Victim'
                      : item.variant === 'min_cost'
                      ? 'Min-Cost Victim'
                      : item.variant === 'max_coverage'
                      ? 'Max-Coverage Victim'
                      : 'Hybrid Optimal';
                  return (
                    <div key={item.variant} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600 font-medium">{label}</span>
                        <span className="font-bold text-slate-900 tabular-nums">
                          SE: {item.se} &middot; MC: {item.mc}
                        </span>
                      </div>
                      <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            item.variant === 'hybrid_optimal' ? 'bg-blue-600' : 'bg-blue-400'
                          }`}
                          style={{ width: `${item.se === 0 ? 4 : pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sensitivity Sweep LineChart Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Khảo sát độ nhạy theo quy mô tập nhạy cảm (|S|)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Theo dõi xu hướng tăng SE và MC khi mở rộng từ 1 đến {sensitiveItemsets.length} tập nhạy cảm.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {sweepPoints && (
                  <div className="inline-flex items-center gap-1 p-1 bg-slate-100/90 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setSweepMetric('se')}
                      className={`px-2.5 py-1 text-xs rounded-lg transition-colors cursor-pointer ${
                        sweepMetric === 'se'
                          ? 'bg-white text-slate-900 font-semibold shadow-xs'
                          : 'text-slate-500 font-medium'
                      }`}
                    >
                      Side Effect (SE)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSweepMetric('mc')}
                      className={`px-2.5 py-1 text-xs rounded-lg transition-colors cursor-pointer ${
                        sweepMetric === 'mc'
                          ? 'bg-white text-slate-900 font-semibold shadow-xs'
                          : 'text-slate-500 font-medium'
                      }`}
                    >
                      Miss Cost (MC)
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleRunSensitivitySweep}
                  disabled={isSweeping || sensitiveItemsets.length === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>{isSweeping ? 'Đang khảo sát...' : sweepPoints ? 'Chạy lại khảo sát' : 'Chạy phân tích độ nhạy'}</span>
                </button>
              </div>
            </div>

            {sweepPoints ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sweepPoints} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis
                      dataKey="sensitiveCount"
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        border: 'none',
                        borderRadius: '0.75rem',
                        color: '#ffffff',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line
                      type="monotone"
                      dataKey={sweepMetric === 'se' ? 'randomSE' : 'randomMC'}
                      name="Random Victim"
                      stroke="#94a3b8"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey={sweepMetric === 'se' ? 'minCostSE' : 'minCostMC'}
                      name="Min-Cost Victim"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey={sweepMetric === 'se' ? 'maxCoverageSE' : 'maxCoverageMC'}
                      name="Max-Coverage Victim"
                      stroke="#60a5fa"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey={sweepMetric === 'se' ? 'hybridSE' : 'hybridMC'}
                      name="Hybrid Optimal (Đề xuất)"
                      stroke="#2563eb"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-slate-500 bg-[#FAFBFD] rounded-xl border border-dashed border-slate-200">
                Nhấn <strong>&ldquo;Chạy phân tích độ nhạy&rdquo;</strong> để vẽ biểu đồ đường so sánh tốc độ gia tăng MC / SE theo số tập nhạy cảm.
              </div>
            )}
          </div>

          {/* Bottom Clean Table Preview (Matching Transaction History section directly below charts!) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden">
            <div className="px-6 pt-5 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Lịch sử giao dịch đã khử mẫn cảm
              </h3>

              <div className="flex items-center gap-3">
                <div className="relative w-full sm:w-60">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Tìm InvoiceNo hoặc StockCode..."
                    value={diffSearch}
                    onChange={(e) => {
                      setDiffSearch(e.target.value);
                      setDiffPage(1);
                    }}
                    className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-[#FAFBFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 text-xs font-medium text-slate-400">
                    <th className="py-3 px-6">Mã giao dịch</th>
                    <th className="py-3 px-4">Mặt hàng gốc</th>
                    <th className="py-3 px-4">Đã loại bỏ</th>
                    <th className="py-3 px-4">Trạng thái</th>
                    <th className="py-3 px-6 text-right">Còn lại</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedModifiedInvoices.length > 0 ? (
                    paginatedModifiedInvoices.map((invoiceId) => {
                      const origTx = originalTransactions.find((t) => t.id === invoiceId);
                      const sanitTx = sanitizationResult.sanitizedTransactions.find(
                        (t) => t.id === invoiceId
                      );
                      const origItems = origTx ? origTx.items : [];
                      const sanitItems = sanitTx ? new Set<string>(sanitTx.items) : new Set<string>();
                      const removedItems = origItems.filter((it) => !sanitItems.has(it));

                      return (
                        <tr key={invoiceId} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-6 font-mono font-semibold text-slate-900 tabular-nums">
                            #{invoiceId}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs text-slate-600 max-w-xs truncate">
                            {origItems.join(', ')}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs font-semibold text-red-600">
                            {removedItems.join(', ')}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="inline-block px-2.5 py-0.5 rounded-md text-xs font-medium bg-white border border-slate-200 text-slate-700">
                              Đã ẩn
                            </span>
                          </td>
                          <td className="py-3.5 px-6 text-right font-mono tabular-nums font-semibold text-slate-900">
                            {sanitItems.size} / {origItems.length} items
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-xs text-slate-500">
                        Không có giao dịch sửa đổi nào khớp từ khóa tìm kiếm.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={diffPage}
              totalPages={totalDiffPages}
              onPageChange={setDiffPage}
            />
          </div>
        </div>
      )}

      {/* TAB 2: FULL DIFF VIEW */}
      {activeTab === 'diff' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden">
          <div className="px-6 pt-5 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Đối chiếu chi tiết giao dịch trước và sau khi ẩn
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {allModifiedInvoices.length} giao dịch bị chỉnh sửa
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm theo InvoiceNo hoặc StockCode..."
                value={diffSearch}
                onChange={(e) => {
                  setDiffSearch(e.target.value);
                  setDiffPage(1);
                }}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-[#FAFBFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {paginatedModifiedInvoices.length > 0 ? (
              paginatedModifiedInvoices.map((invoiceId) => {
                const origTx = originalTransactions.find((t) => t.id === invoiceId);
                const sanitTx = sanitizationResult.sanitizedTransactions.find(
                  (t) => t.id === invoiceId
                );
                const origItems = origTx ? origTx.items : [];
                const sanitItems = sanitTx ? new Set<string>(sanitTx.items) : new Set<string>();
                const removedItems = origItems.filter((it) => !sanitItems.has(it));

                return (
                  <div key={invoiceId} className="px-6 py-4 space-y-2 hover:bg-slate-50/60">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs text-slate-900">
                        Invoice #{invoiceId}
                      </span>
                      <span className="text-xs font-medium text-red-600">
                        Xóa {removedItems.length} item: {removedItems.join(', ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-slate-400 block mb-1">Trước khử mẫn cảm:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {origItems.map((code) => (
                            <span
                              key={code}
                              className={`px-2 py-0.5 rounded-md font-mono text-[11px] ${
                                !sanitItems.has(code)
                                  ? 'bg-red-50 text-red-700 line-through font-semibold border border-red-200'
                                  : 'bg-slate-50 border border-slate-200 text-slate-700'
                              }`}
                            >
                              {code}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="text-slate-400 block mb-1">Sau khử mẫn cảm:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {sanitItems.size > 0 ? (
                            Array.from(sanitItems).map((code) => (
                              <span
                                key={code}
                                className="px-2 py-0.5 rounded-md font-mono text-[11px] bg-blue-50 text-blue-700 border border-blue-200"
                              >
                                {code}
                              </span>
                            ))
                          ) : (
                            <span className="text-slate-400 italic">Giao dịch rỗng</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-xs text-slate-500">
                Không có giao dịch sửa đổi nào khớp từ khóa.
              </div>
            )}
          </div>

          <Pagination
            currentPage={diffPage}
            totalPages={totalDiffPages}
            onPageChange={setDiffPage}
          />
        </div>
      )}

      {/* TAB 3: SENSITIVE ITEMSETS & SIDE EFFECT */}
      {activeTab === 'sensitive' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden">
            <div className="px-6 pt-5 pb-4 flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Trạng thái bảo vệ tập nhạy cảm ({sensitiveItemsets.length})
              </h3>
              <span className="text-xs font-semibold text-emerald-600 tabular-nums">
                Hiding Failure = {metrics.hf}%
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 text-xs font-medium text-slate-400">
                    <th className="py-3 px-6 w-14">#</th>
                    <th className="py-3 px-4">Tập mục (StockCode)</th>
                    <th className="py-3 px-4">Tên sản phẩm</th>
                    <th className="py-3 px-4 text-right">Trước ẩn</th>
                    <th className="py-3 px-4 text-right">Sau ẩn</th>
                    <th className="py-3 px-6 text-right">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sensitiveItemsets.map((itemset, idx) => {
                    const remaining = sanitizationResult.remainingSensitiveItemsets.find(
                      (r) => r.id === itemset.id
                    );
                    const currentCount = remaining ? remaining.supportCount : 0;
                    return (
                      <tr key={itemset.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-6 font-mono text-xs text-slate-400 tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold text-xs text-slate-900">
                          {itemset.items.join(' · ')}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600">
                          {itemset.itemNames.join(' + ')}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800">
                          {itemset.supportCount} tx
                        </td>
                        <td
                          className={`py-3.5 px-4 text-right font-mono tabular-nums font-semibold ${
                            currentCount === 0 ? 'text-emerald-600' : 'text-red-600'
                          }`}
                        >
                          {currentCount} tx
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          {currentCount === 0 ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Đã ẩn 100%
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600">
                              <AlertCircle className="w-3.5 h-3.5" />
                              Chưa ẩn hết
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden">
            <div className="px-6 pt-5 pb-4">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Tập hiếm lành tính bị ảnh hưởng (SE = {sanitizationResult.lostRareItemsets.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Các tập hiếm không nhạy cảm bị giảm tần suất dưới ngưỡng tối thiểu sau khi xóa phần tử.
              </p>
            </div>

            {sanitizationResult.lostRareItemsets.length > 0 ? (
              <div className="overflow-x-auto max-h-80 overflow-y-auto">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead className="sticky top-0 bg-white border-b border-slate-200/80 text-xs font-medium text-slate-400">
                    <tr>
                      <th className="py-3 px-6 w-14">#</th>
                      <th className="py-3 px-4">Tập mục bị mất</th>
                      <th className="py-3 px-4">Tên sản phẩm</th>
                      <th className="py-3 px-6 text-right">Support gốc</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sanitizationResult.lostRareItemsets.map((lost, idx) => (
                      <tr key={lost.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-6 font-mono text-xs text-slate-400 tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-xs text-slate-900">
                          {lost.items.join(' · ')}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600">
                          {lost.itemNames.join(' + ')}
                        </td>
                        <td className="py-3 px-6 text-right font-mono tabular-nums font-semibold text-slate-800">
                          {lost.supportCount} tx
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-emerald-700 font-medium">
                Bảo toàn 100% tập hiếm không nhạy cảm (Side Effect = 0).
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: EXPERIMENT HISTORY */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden">
          <div className="px-6 pt-5 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Lịch sử các lần chạy thực nghiệm
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Đối chiếu kết quả giữa các cấu hình MaxSupport và chiến lược khử mẫn cảm.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <select
                value={historyFilter}
                onChange={(e) => setHistoryFilter(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-700 font-medium cursor-pointer"
              >
                <option value="all">Tất cả biến thể</option>
                <option value="random">Random Victim</option>
                <option value="min_cost">Min-Cost Victim</option>
                <option value="max_coverage">Max-Coverage Victim</option>
                <option value="hybrid_optimal">Hybrid Optimal</option>
              </select>

              {experimentHistory.length > 0 && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Xóa lịch sử</span>
                </button>
              )}
            </div>
          </div>

          {filteredHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 text-xs font-medium text-slate-400">
                    <th className="py-3 px-6">Thời gian</th>
                    <th className="py-3 px-4">Dữ liệu</th>
                    <th className="py-3 px-4">Khai thác</th>
                    <th className="py-3 px-4">Biến thể ẩn</th>
                    <th className="py-3 px-4 text-right">MaxSupp</th>
                    <th className="py-3 px-4 text-right">|S|</th>
                    <th className="py-3 px-4 text-right">HF</th>
                    <th className="py-3 px-4 text-right">MC</th>
                    <th className="py-3 px-4 text-right">SE</th>
                    <th className="py-3 px-6 text-right">Runtime</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredHistory.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-6 text-xs text-slate-500 whitespace-nowrap tabular-nums">
                        {entry.timestamp}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-800 font-medium max-w-[160px] truncate">
                        {entry.datasetName}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-600">
                        {entry.miningAlgorithm}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-blue-600 whitespace-nowrap">
                        {entry.variantLabel}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs">
                        {(entry.maxSupport * 100).toFixed(2)}%
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs">
                        {entry.totalSensitive}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-emerald-600 font-semibold">
                        {entry.hf}%
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs font-semibold text-slate-900">
                        {entry.mc}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs font-semibold text-slate-900">
                        {entry.se}
                      </td>
                      <td className="py-3.5 px-6 text-right font-mono tabular-nums text-xs text-slate-500">
                        {entry.runtime}s
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500">
              Chưa có lịch sử thực nghiệm phù hợp.
            </div>
          )}
        </div>
      )}

      {/* TAB 5: THEORY & VERIFICATION */}
      {activeTab === 'theory' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              1. Cam kết cài đặt thuần không dùng thư viện khai phá ngoài
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Toàn bộ thuật toán khai thác (Branch-and-Bound, Apriori, FP-Growth) và khử mẫn cảm (Random, Min-Cost, Max-Coverage, Hybrid Optimal) trong <code>java/src/com/pprim/</code> và <code>src/lib/algorithms.ts</code> đều được tự cài đặt từ đầu bằng cấu trúc dữ liệu chuẩn, không sử dụng thư viện SPMF/Weka/Scikit-learn.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              2. Công thức đánh giá &amp; Định lý hội tụ
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-[#FAFBFD] border border-slate-200/80 space-y-1">
                <div className="font-bold text-slate-900">Cận trên Branch-and-Bound</div>
                <code className="block text-blue-700">UpperBound(X ∪ {'{e}'}) = min(Supp(X), Supp({'{e}'}))</code>
                <p className="text-slate-600 pt-1">
                  Cắt nhánh khi UpperBound &lt; MinSupp đảm bảo không bao giờ bỏ sót tập hiếm hợp lệ.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#FAFBFD] border border-slate-200/80 space-y-1">
                <div className="font-bold text-slate-900">Hội tụ khử mẫn cảm (HF = 0.00%)</div>
                <code className="block text-blue-700">Score(v) = 1.0·Cov(v) − 1.5·LocalSE(v)</code>
                <p className="text-slate-600 pt-1">
                  Mỗi lần xóa phần tử nạn nhân giảm SuppCount(S) ít nhất 1 đơn vị nên luôn đạt HF = 0%.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <h3 className="text-base font-bold text-slate-900">
                3. Lệnh chạy thực nghiệm chuẩn Java SE 25 &amp; Python
              </h3>
            </div>
            <div className="p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs space-y-1.5">
              <p className="text-slate-400"># Chạy toàn bộ 3 thí nghiệm Java SE 25 xuất CSV:</p>
              <p>.\java\run.ps1 --run-all</p>
              <p className="text-slate-400 pt-2"># Vẽ 4 biểu đồ báo cáo 300 DPI bằng Python:</p>
              <p>python python/analyze_and_plot.py</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
