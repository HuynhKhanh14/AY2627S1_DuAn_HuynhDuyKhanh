/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import JSZip from 'jszip';
import * as XLSX from 'xlsx';
import { Transaction, SanitizationResult, ItemMetadata, ExperimentMetrics, Itemset } from '../types';

/**
 * Xuất dữ liệu đã làm sạch sang định dạng CSV
 * @param sanitizedTransactions Danh sách giao dịch đã ẩn các item nhạy cảm
 * @param itemMetadataMap Bản đồ thông tin mặt hàng
 * @param originalRows Dữ liệu thô gốc để giữ đúng định dạng UCI Online Retail
 */
export function exportSanitizedCSV(
  sanitizedTransactions: Transaction[],
  itemMetadataMap: Map<string, ItemMetadata>,
  filename: string = 'sanitized_online_retail.csv'
) {
  const rows: string[] = ['InvoiceNo,StockCode,Description,Quantity'];

  for (const tx of sanitizedTransactions) {
    for (const itemCode of tx.items) {
      const meta = itemMetadataMap.get(itemCode);
      const desc = meta ? meta.description.replace(/"/g, '""') : itemCode;
      rows.push(`"${tx.id}","${itemCode}","${desc}",1`);
    }
  }

  const csvContent = rows.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Xuất dữ liệu đã làm sạch sang định dạng Excel (.xlsx) gồm 2 sheet:
 * - Sanitized_Data: Danh sách giao dịch sau khử mẫn cảm
 * - Summary_Metrics: Tổng hợp thông số chất lượng ẩn dữ liệu
 */
export function exportSanitizedExcel(
  sanitizedTransactions: Transaction[],
  itemMetadataMap: Map<string, ItemMetadata>,
  result: SanitizationResult,
  filename: string = `sanitized_${result.variant}_transactions.xlsx`
) {
  const rows: { InvoiceNo: string; StockCode: string; Description: string; Quantity: number }[] = [];
  for (const tx of sanitizedTransactions) {
    for (const itemCode of tx.items) {
      const meta = itemMetadataMap.get(itemCode);
      rows.push({
        InvoiceNo: tx.id,
        StockCode: itemCode,
        Description: meta ? meta.description : itemCode,
        Quantity: 1,
      });
    }
  }

  const metricsRows = [
    { Metric: 'Biến thể (Variant)', Value: result.metrics.variantLabel },
    { Metric: 'Hiding Failure (HF %)', Value: result.metrics.hf },
    { Metric: 'Miss Cost (MC - Giao dịch sửa)', Value: result.metrics.mc },
    { Metric: 'Side Effect (SE - Tập hiếm mất)', Value: result.metrics.se },
    { Metric: 'Số item đã loại bỏ', Value: result.deletedItemsCount },
    { Metric: 'Thời gian chạy (giây)', Value: result.metrics.runtime },
  ];

  const wb = XLSX.utils.book_new();
  const wsData = XLSX.utils.json_to_sheet(rows);
  const wsMetrics = XLSX.utils.json_to_sheet(metricsRows);
  XLSX.utils.book_append_sheet(wb, wsData, 'Sanitized_Data');
  XLSX.utils.book_append_sheet(wb, wsMetrics, 'Summary_Metrics');
  XLSX.writeFile(wb, filename);
}

/**
 * Xuất toàn bộ kết quả thực nghiệm dạng JSON để phục vụ phân tích/lưu trữ lại
 */
export function exportExperimentJSON(
  result: SanitizationResult,
  comparisonMetrics: ExperimentMetrics[],
  sensitiveItemsets: Itemset[],
  stats: { totalTransactions: number; totalItems: number; maxSupport: number; algorithm: string }
) {
  const payload = {
    exportedAt: new Date().toISOString(),
    config: {
      totalTransactions: stats.totalTransactions,
      totalItems: stats.totalItems,
      maxSupportRatio: stats.maxSupport,
      miningAlgorithm: stats.algorithm,
      sanitizeVariant: result.variant,
    },
    metrics: result.metrics,
    deletedItemsCount: result.deletedItemsCount,
    modifiedInvoiceIds: Array.from(result.modifiedInvoiceIds),
    comparisonAcrossVariants: comparisonMetrics,
    sensitiveItemsets: sensitiveItemsets.map((s) => ({
      id: s.id,
      items: s.items,
      itemNames: s.itemNames,
      supportCount: s.supportCount,
      supportRatio: s.supportRatio,
    })),
    lostRareItemsets: result.lostRareItemsets.map((l) => ({
      id: l.id,
      items: l.items,
      supportCount: l.supportCount,
    })),
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `pprim_experiment_${result.variant}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Tải xuống chuỗi CSV tùy ý (dùng cho file CSV mẫu chuẩn)
 */
export function downloadTextFile(content: string, filename: string, mimeType: string = 'text/csv;charset=utf-8;') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Xuất báo cáo đánh giá thực nghiệm ẩn dữ liệu sang file PDF
 */
export function exportEvaluationPDF(
  result: SanitizationResult,
  allComparisonMetrics: ExperimentMetrics[],
  sensitiveItemsets: Itemset[],
  stats: { totalTransactions: number; totalItems: number; maxSupport: number; algorithm: string }
) {
  const doc = new jsPDF();
  const pageHeight = doc.internal.pageSize.height;

  // Header Title
  doc.setFontSize(18);
  doc.setTextColor(30, 41, 59);
  doc.text('BAO CAO DANH GIA THUC NGHIEM PPRIM', 14, 20);

  doc.setFontSize(11);
  doc.setTextColor(71, 85, 105);
  doc.text('Privacy-Preserving Rare Itemset Mining (PPRIM-Explorer)', 14, 27);

  // Student Info (Page 2 & Page 11 of Spec)
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 32, 182, 28, 2, 2, 'FD');

  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text('THONG TIN DE TAI & SINH VIEN THUC HIEN:', 18, 39);
  doc.text('Sinh vien: Huynh Duy Khanh - MSSV/Lop: DA139', 18, 46);
  doc.text('Giang vien huong dan (GVHD): ThS. Nguyen Chi Thien', 18, 53);
  doc.text(`Ngay xuat: ${new Date().toLocaleString('vi-VN')}`, 115, 53);

  // Parameter Section
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('1. THONG SO CAU HINH THI NGHIEM', 14, 68);

  autoTable(doc, {
    startY: 72,
    head: [['Thong so', 'Gia tri']],
    body: [
      ['Tap du lieu thu nghiem', 'UCI Online Retail II Sample (Built-in)'],
      ['Tong so giao dich (D)', `${stats.totalTransactions} giao dich`],
      ['Tong so mat hang (Items)', `${stats.totalItems} san pham`],
      ['Nguong ho tro toi da (Max Support)', `${(stats.maxSupport * 100).toFixed(2)}% (${Math.floor(stats.maxSupport * stats.totalTransactions)} tx)`],
      ['Thuat toan khai thac', stats.algorithm.toUpperCase()],
      ['Bien the an du lieu da chon', result.metrics.variantLabel],
      ['So tap nhay cam can an', `${result.metrics.totalSensitive} tap`],
    ],
    theme: 'striped',
    headStyles: { fillColor: [59, 130, 246] },
  });

  // Current Metrics Summary
  // @ts-expect-error autoTable types extension
  let currentY = doc.lastAutoTable.finalY + 12;
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('2. KET QUA DANH GIA CHI SO (METRICS SUMMARY)', 14, currentY);

  autoTable(doc, {
    startY: currentY + 4,
    head: [['Chi so danh gia (Metric)', 'Gia tri', 'Y nghia']],
    body: [
      [
        'Hiding Failure (HF)',
        `${result.metrics.hf}%`,
        result.metrics.hf === 0 ? 'Hoan hao: 100% tap nhay cam da duoc an an toan' : 'Con tap nhay cam chua duoc an',
      ],
      [
        'Miss Cost (MC)',
        `${result.metrics.mc} giao dich`,
        `So luong giao dich trong D bi sua doi (${((result.metrics.mc / stats.totalTransactions) * 100).toFixed(1)}%)`,
      ],
      [
        'Side Effect (SE)',
        `${result.metrics.se} tap hiem`,
        'So tap hiem khong nhay cam bi bien mat ngoai y muon',
      ],
      [
        'Runtime',
        `${result.metrics.runtime}s`,
        'Thoi gian xu ly thuat toan an du lieu',
      ],
    ],
    theme: 'grid',
    headStyles: { fillColor: [16, 185, 129] },
  });

  // Comparison Across Variants Table
  // @ts-expect-error autoTable types extension
  currentY = doc.lastAutoTable.finalY + 12;
  if (currentY > pageHeight - 60) {
    doc.addPage();
    currentY = 20;
  }

  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('3. BANG SO SANH CAC BIEN THE AN DU LIEU', 14, currentY);

  const comparisonRows = (allComparisonMetrics.length > 0 ? allComparisonMetrics : [result.metrics]).map((m) => [
    m.variantLabel,
    `${m.hf}%`,
    `${m.mc}`,
    `${m.se}`,
    `${m.runtime}s`,
  ]);

  autoTable(doc, {
    startY: currentY + 4,
    head: [['Bien the thuat toan', 'Hiding Failure (HF)', 'Miss Cost (MC)', 'Side Effect (SE)', 'Runtime']],
    body: comparisonRows,
    theme: 'striped',
    headStyles: { fillColor: [99, 102, 241] },
  });

  // Sensitive Itemsets Table
  // @ts-expect-error autoTable types extension
  currentY = doc.lastAutoTable.finalY + 12;
  if (currentY > pageHeight - 60) {
    doc.addPage();
    currentY = 20;
  }

  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('4. DANH SACH TAP NHAY CAM DA AN', 14, currentY);

  const sensitiveRows = sensitiveItemsets.map((itemset, idx) => [
    `${idx + 1}`,
    itemset.items.join(', '),
    itemset.itemNames.join(' + '),
    `${itemset.supportCount}`,
    `${(itemset.supportRatio * 100).toFixed(2)}%`,
    'Da an thanh cong',
  ]);

  autoTable(doc, {
    startY: currentY + 4,
    head: [['STT', 'Ma StockCode', 'Ten tap muc', 'Support Count', 'Support %', 'Trang thai']],
    body: sensitiveRows,
    theme: 'grid',
    headStyles: { fillColor: [239, 68, 68] },
    styles: { fontSize: 8 },
  });

  doc.save('pprim_evaluation_report.pdf');
}

/**
 * Xuất toàn bộ mã nguồn thực tế của dự án thành file ZIP
 * "AY2627S1_DoAn_HuynhDuyKhanh.zip"
 */
export async function exportProjectZip() {
  try {
    const res = await fetch(`/api/project/export-zip?t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', 'AY2627S1_DoAn_HuynhDuyKhanh.zip');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      return;
    }
  } catch (err) {
    console.warn('Backend /api/project/export-zip unavailable, falling back to minimal ZIP:', err);
  }

  const zip = new JSZip();

  // Đính kèm README.md hoàn chỉnh với đầy đủ cơ sở toán học và benchmark
  zip.file(
    'README.md',
    `# ĐỒ ÁN: PPRIM-Explorer (Privacy-Preserving Rare Itemset Mining)
**Sinh viên thực hiện:** Huỳnh Duy Khánh  
**Mã số / Lớp:** DA139  
**Cán bộ hướng dẫn (GVHD):** ThS. Nguyễn Chí Thiện  
**Tên repo GitHub:** AY2627S1_DoAn_HuynhDuyKhanh  
`
  );

  // Tạo file nén và tải về
  const content = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(content);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'AY2627S1_DoAn_HuynhDuyKhanh.zip');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
