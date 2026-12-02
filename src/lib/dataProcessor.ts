/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { RawDataRow, Transaction, ItemMetadata, DatasetStats, SyntheticDatasetOptions } from '../types';

export interface ParseResult {
  success: boolean;
  errorMessage?: string;
  transactions: Transaction[];
  stats: DatasetStats;
  previewRows: RawDataRow[];
  itemMetadataMap: Map<string, ItemMetadata>;
  rawRows: RawDataRow[];
}

/**
 * Chuẩn hóa tên trường trong dữ liệu để hỗ trợ trường hợp sai lệch chữ hoa/thường
 */
function normalizeRowKeys(row: Record<string, unknown>): RawDataRow {
  const normalized: Record<string, unknown> = {};
  for (const key of Object.keys(row)) {
    const cleanKey = key.trim().toLowerCase();
    if (cleanKey === 'invoiceno' || cleanKey === 'invoice_no' || cleanKey === 'invoice') {
      normalized.InvoiceNo = String(row[key] ?? '').trim();
    } else if (cleanKey === 'stockcode' || cleanKey === 'stock_code' || cleanKey === 'itemcode' || cleanKey === 'item_code') {
      normalized.StockCode = String(row[key] ?? '').trim();
    } else if (cleanKey === 'description' || cleanKey === 'desc' || cleanKey === 'item_name') {
      normalized.Description = String(row[key] ?? '').trim();
    } else if (cleanKey === 'quantity' || cleanKey === 'qty') {
      normalized.Quantity = Number(row[key] ?? 0);
    } else if (cleanKey === 'invoicedate' || cleanKey === 'invoice_date' || cleanKey === 'date') {
      normalized.InvoiceDate = String(row[key] ?? '').trim();
    } else if (cleanKey === 'unitprice' || cleanKey === 'unit_price' || cleanKey === 'price') {
      normalized.UnitPrice = Number(row[key] ?? 0);
    } else if (cleanKey === 'customerid' || cleanKey === 'customer_id') {
      normalized.CustomerID = String(row[key] ?? '').trim();
    } else if (cleanKey === 'country') {
      normalized.Country = String(row[key] ?? '').trim();
    } else {
      normalized[key] = row[key];
    }
  }
  return normalized as unknown as RawDataRow;
}

/**
 * Tiền xử lý mảng các dòng dữ liệu thô theo đúng đặc tả:
 * - Loại bỏ InvoiceNo bắt đầu bằng 'C'
 * - Loại bỏ Quantity <= 0
 * - Loại bỏ thiếu StockCode
 * - Chuyển đổi sang Map<InvoiceNo, Set<StockCode>>
 */
export function preprocessData(rawRows: Record<string, unknown>[]): ParseResult {
  if (!rawRows || rawRows.length === 0) {
    return {
      success: false,
      errorMessage: 'File không có dữ liệu.',
      transactions: [],
      stats: {
        totalTransactions: 0,
        totalItems: 0,
        avgDensity: 0,
        cancelledCount: 0,
        rawRowsCount: 0,
      },
      previewRows: [],
      itemMetadataMap: new Map(),
      rawRows: [],
    };
  }

  // Chuẩn hóa và kiểm tra định dạng
  const normalizedRows: RawDataRow[] = [];
  let hasInvoiceNo = false;
  let hasStockCode = false;

  for (let i = 0; i < Math.min(rawRows.length, 50); i++) {
    const row = normalizeRowKeys(rawRows[i]);
    if (row.InvoiceNo) hasInvoiceNo = true;
    if (row.StockCode) hasStockCode = true;
  }

  if (!hasInvoiceNo || !hasStockCode) {
    return {
      success: false,
      errorMessage: 'File không đúng định dạng. Vui lòng kiểm tra lại.',
      transactions: [],
      stats: {
        totalTransactions: 0,
        totalItems: 0,
        avgDensity: 0,
        cancelledCount: 0,
        rawRowsCount: rawRows.length,
      },
      previewRows: [],
      itemMetadataMap: new Map(),
      rawRows: [],
    };
  }

  // Lưu 5 dòng đầu tiên để preview
  const previewRows: RawDataRow[] = rawRows.slice(0, 5).map((r) => normalizeRowKeys(r));

  let cancelledCount = 0;
  const transactionMap = new Map<string, Set<string>>();
  const itemMetadataMap = new Map<string, ItemMetadata>();
  const allNormalized: RawDataRow[] = [];

  for (const raw of rawRows) {
    const row = normalizeRowKeys(raw);
    allNormalized.push(row);

    const inv = row.InvoiceNo ? String(row.InvoiceNo).trim() : '';
    const stock = row.StockCode ? String(row.StockCode).trim() : '';
    const qty = Number(row.Quantity ?? 0);

    // QUY TẮC TIỀN XỬ LÝ (RẤT QUAN TRỌNG):
    // 1. Loại bỏ dòng có InvoiceNo bắt đầu bằng 'C' (đơn hủy)
    // 2. Loại bỏ dòng có Quantity <= 0
    // 3. Loại bỏ dòng thiếu StockCode
    if (!stock || stock === '' || stock.toLowerCase() === 'undefined' || stock.toLowerCase() === 'null') {
      cancelledCount++;
      continue;
    }

    if (inv.startsWith('C') || inv.startsWith('c') || qty <= 0) {
      cancelledCount++;
      continue;
    }

    // Cập nhật metadata mặt hàng
    if (!itemMetadataMap.has(stock)) {
      itemMetadataMap.set(stock, {
        code: stock,
        description: row.Description ? String(row.Description).trim() : `Mặt hàng ${stock}`,
        price: Number(row.UnitPrice) || undefined,
        frequency: 1,
      });
    } else {
      const meta = itemMetadataMap.get(stock)!;
      meta.frequency = (meta.frequency || 0) + 1;
      if (!meta.description && row.Description) {
        meta.description = String(row.Description).trim();
      }
    }

    // Nhóm theo InvoiceNo: Map<InvoiceNo, Set<StockCode>>
    if (!transactionMap.has(inv)) {
      transactionMap.set(inv, new Set<string>());
    }
    transactionMap.get(inv)!.add(stock);
  }

  // Chuyển đổi thành danh sách transactions
  const transactions: Transaction[] = [];
  let totalItemsCountAcrossTx = 0;

  for (const [id, itemSet] of transactionMap.entries()) {
    if (itemSet.size > 0) {
      const items = Array.from(itemSet);
      totalItemsCountAcrossTx += items.length;
      transactions.push({
        id,
        items,
      });
    }
  }

  const totalTransactions = transactions.length;
  const totalItems = itemMetadataMap.size;
  const avgDensity = totalTransactions > 0 ? Number((totalItemsCountAcrossTx / totalTransactions).toFixed(2)) : 0;

  return {
    success: true,
    transactions,
    stats: {
      totalTransactions,
      totalItems,
      avgDensity,
      cancelledCount,
      rawRowsCount: rawRows.length,
    },
    previewRows,
    itemMetadataMap,
    rawRows: allNormalized,
  };
}

/**
 * Đọc file CSV bằng PapaParse
 */
export async function parseCSVContent(csvText: string): Promise<ParseResult> {
  return new Promise((resolve) => {
    Papa.parse<Record<string, unknown>>(csvText, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (results) => {
        if (results.errors && results.errors.length > 0 && results.data.length === 0) {
          resolve({
            success: false,
            errorMessage: 'File không đúng định dạng. Vui lòng kiểm tra lại.',
            transactions: [],
            stats: {
              totalTransactions: 0,
              totalItems: 0,
              avgDensity: 0,
              cancelledCount: 0,
              rawRowsCount: 0,
            },
            previewRows: [],
            itemMetadataMap: new Map(),
            rawRows: [],
          });
          return;
        }
        resolve(preprocessData(results.data));
      },
      error: () => {
        resolve({
          success: false,
          errorMessage: 'File không đúng định dạng. Vui lòng kiểm tra lại.',
          transactions: [],
          stats: {
            totalTransactions: 0,
            totalItems: 0,
            avgDensity: 0,
            cancelledCount: 0,
            rawRowsCount: 0,
          },
          previewRows: [],
          itemMetadataMap: new Map(),
          rawRows: [],
        });
      },
    });
  });
}

/**
 * Đọc file Excel (.xlsx, .xls) bằng SheetJS
 */
export async function parseExcelBuffer(buffer: ArrayBuffer): Promise<ParseResult> {
  try {
    const workbook = XLSX.read(buffer, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      return {
        success: false,
        errorMessage: 'File Excel không có sheet nào.',
        transactions: [],
        stats: { totalTransactions: 0, totalItems: 0, avgDensity: 0, cancelledCount: 0, rawRowsCount: 0 },
        previewRows: [],
        itemMetadataMap: new Map(),
        rawRows: [],
      };
    }

    const sheet = workbook.Sheets[firstSheetName];
    const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { raw: false });
    return preprocessData(jsonData);
  } catch (err) {
    console.error('Error parsing excel:', err);
    return {
      success: false,
      errorMessage: 'File không đúng định dạng. Vui lòng kiểm tra lại.',
      transactions: [],
      stats: { totalTransactions: 0, totalItems: 0, avgDensity: 0, cancelledCount: 0, rawRowsCount: 0 },
      previewRows: [],
      itemMetadataMap: new Map(),
      rawRows: [],
    };
  }
}

const SYNTHETIC_ADJECTIVES = [
  'VINTAGE', 'RETRO', 'CERAMIC', 'WOODEN', 'GLASS', 'COPPER', 'NORDIC', 'BOTANICAL',
  'ARTISAN', 'CLASSIC', 'DELUXE', 'HANDMADE',
];
const SYNTHETIC_NOUNS = [
  'LANTERN', 'TEAPOT', 'CLOCK', 'CANDLE', 'MUG', 'VASE', 'BASKET', 'TRAY',
  'FRAME', 'CUSHION', 'NOTEBOOK', 'ORNAMENT',
];

/**
 * Tạo tập dữ liệu giao dịch mô phỏng theo cấu trúc UCI Online Retail II
 * để phục vụ kiểm thử độ co giãn thuật toán với các tham số tùy biến
 */
export function generateSyntheticDataset(options: SyntheticDatasetOptions): ParseResult {
  const {
    transactionCount = 300,
    itemCount = 40,
    avgBasketSize = 4,
    rarePatternCount = 6,
    cancellationRate = 0.04,
  } = options;

  const catalog: { code: string; desc: string; price: number; weight: number }[] = [];
  for (let i = 0; i < itemCount; i++) {
    const code = `SIM${String(101 + i)}`;
    const adj = SYNTHETIC_ADJECTIVES[i % SYNTHETIC_ADJECTIVES.length];
    const noun = SYNTHETIC_NOUNS[Math.floor(i / SYNTHETIC_ADJECTIVES.length) % SYNTHETIC_NOUNS.length];
    const desc = `${adj} ${noun} #${i + 1}`;
    const price = Number((2.5 + ((i * 1.37) % 24)).toFixed(2));
    // Phân phối Zipf-like để tạo tự nhiên cả mặt hàng phổ biến lẫn hiếm
    const weight = 1 / Math.pow(i + 1, 0.85);
    catalog.push({ code, desc, price, weight });
  }

  const totalWeight = catalog.reduce((sum, it) => sum + it.weight, 0);
  const pickWeightedItem = () => {
    let r = Math.random() * totalWeight;
    for (const item of catalog) {
      r -= item.weight;
      if (r <= 0) return item;
    }
    return catalog[catalog.length - 1];
  };

  const rows: Record<string, unknown>[] = [];
  const baseDate = new Date(2026, 0, 10, 9, 0, 0);

  // Các tổ hợp hiếm được cấy vào một vài giao dịch nhất định
  const rareItemPool = catalog.slice(Math.max(0, Math.floor(itemCount * 0.55)));
  const injectedPairs: { items: typeof catalog; txIndices: Set<number> }[] = [];
  for (let p = 0; p < rarePatternCount; p++) {
    if (rareItemPool.length < 3) break;
    const i1 = rareItemPool[(p * 2) % rareItemPool.length];
    const i2 = rareItemPool[(p * 2 + 1) % rareItemPool.length];
    const i3 = rareItemPool[(p * 2 + 2) % rareItemPool.length];
    const txIndices = new Set<number>();
    const targetOccurrences = Math.max(1, Math.min(3, Math.floor(transactionCount * 0.008)));
    while (txIndices.size < targetOccurrences) {
      txIndices.add(Math.floor(Math.random() * transactionCount));
    }
    injectedPairs.push({ items: [i1, i2, i3], txIndices });
  }

  for (let t = 0; t < transactionCount; t++) {
    const isCancelled = Math.random() < cancellationRate;
    const invoiceNo = isCancelled ? `C${600000 + t}` : `${600000 + t}`;
    const basketSize = Math.max(1, Math.round(avgBasketSize + (Math.random() * 2 - 1) * 2));
    const chosenMap = new Map<string, (typeof catalog)[number]>();

    // Cấy tổ hợp hiếm nếu giao dịch này nằm trong danh sách chỉ định
    for (const inj of injectedPairs) {
      if (inj.txIndices.has(t)) {
        inj.items.forEach((it) => chosenMap.set(it.code, it));
      }
    }

    let attempts = 0;
    while (chosenMap.size < basketSize && attempts < basketSize * 4) {
      attempts++;
      const picked = pickWeightedItem();
      chosenMap.set(picked.code, picked);
    }

    const txTime = new Date(baseDate.getTime() + t * 180000);
    const dateStr = `${txTime.getMonth() + 1}/${txTime.getDate()}/${txTime.getFullYear()} ${txTime.getHours()}:${String(txTime.getMinutes()).padStart(2, '0')}`;
    const customerId = String(14000 + (t % 85));

    for (const item of chosenMap.values()) {
      rows.push({
        InvoiceNo: invoiceNo,
        StockCode: item.code,
        Description: item.desc,
        Quantity: isCancelled ? -1 : 1 + Math.floor(Math.random() * 4),
        InvoiceDate: dateStr,
        UnitPrice: item.price,
        CustomerID: customerId,
        Country: 'Vietnam',
      });
    }
  }

  return preprocessData(rows);
}

/**
 * Tạo nội dung file CSV mẫu chuẩn UCI để người dùng tải về tham khảo định dạng
 */
export function buildSampleCSVTemplate(): string {
  const lines = [
    'InvoiceNo,StockCode,Description,Quantity,InvoiceDate,UnitPrice,CustomerID,Country',
    '536365,85123A,WHITE HANGING HEART T-LIGHT HOLDER,6,12/1/2010 8:26,2.55,17850,United Kingdom',
    '536365,71053,WHITE METAL LANTERN,6,12/1/2010 8:26,3.39,17850,United Kingdom',
    '536366,22633,HAND WARMER UNION JACK,6,12/1/2010 8:28,1.85,17850,United Kingdom',
    '536367,84879,ASSORTED COLOUR BIRD ORNAMENT,32,12/1/2010 8:34,1.69,13047,United Kingdom',
    'C536379,D,Discount,-1,12/1/2010 9:41,27.50,14527,United Kingdom',
  ];
  return lines.join('\r\n');
}

