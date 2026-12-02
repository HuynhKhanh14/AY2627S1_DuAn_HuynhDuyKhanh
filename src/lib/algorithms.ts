/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Transaction,
  Itemset,
  MiningAlgorithm,
  SanitizeVariant,
  SanitizationResult,
  ExperimentMetrics,
  MiningComparisonItem,
  SensitivitySweepPoint,
} from '../types';

/**
 * Kiểm tra xem một giao dịch có chứa toàn bộ các mục trong một itemset hay không
 * @param transaction Giao dịch chứa mảng các items
 * @param itemset Tập mục cần kiểm tra
 * @returns true nếu giao dịch chứa toàn bộ các items của tập mục
 */
export function containsItemset(transactionItems: Set<string> | string[], itemset: string[]): boolean {
  const itemSet = transactionItems instanceof Set ? transactionItems : new Set(transactionItems);
  for (let i = 0; i < itemset.length; i++) {
    if (!itemSet.has(itemset[i])) {
      return false;
    }
  }
  return true;
}

/**
 * Tính số lần xuất hiện (Support Count) của một itemset trong cơ sở dữ liệu giao dịch
 * @param transactions Danh sách giao dịch
 * @param itemset Tập mục cần tính support
 * @returns Số giao dịch chứa tập mục
 */
export function calculateSupportCount(
  transactions: { id: string; items: string[] | Set<string> }[],
  itemset: string[]
): number {
  let count = 0;
  for (const trans of transactions) {
    const set = trans.items instanceof Set ? trans.items : new Set(trans.items);
    if (containsItemset(set, itemset)) {
      count++;
    }
  }
  return count;
}

/**
 * Thuật toán Khai thác Tập Hiếm: Branch-and-Bound (Nhánh và Cận)
 * 
 * NGUYÊN LÝ THUẬT TOÁN BRANCH-AND-BOUND CHO TẬP HIẾM:
 * ----------------------------------------------------
 * 1. Không gian tìm kiếm: Không gian lưới tập mục (Itemset Lattice) hình thành từ
 *    tất cả các tập con có thể có của tập items.
 * 2. Tính chất Cận trên (Upper Bound / Anti-monotonicity):
 *    - Với mọi tập mục X và item e: Support(X U {e}) <= Support(X).
 *    - Tần số hỗ trợ của một tập con luôn là CẬN TRÊN cho bất kỳ tập cha mở rộng nào.
 * 3. Chiến lược Cắt nhánh (Pruning Strategy):
 *    - Nhánh 1: Nếu Support(X) = 0 thì mọi tập mở rộng của X cũng có Support = 0.
 *      -> Cắt nhánh ngay lập tức (Bound = 0).
 *    - Nhánh 2: Nếu Support(X) <= MaxSupportCount và Support(X) >= MinSupportCount:
 *      -> X là một Tập Hiếm (Rare Itemset)!
 *      Mọi tập con mở rộng X U {e} cũng chắc chắn có Support <= MaxSupportCount.
 *    - Nhánh 3: Khi mở rộng sang cấp k+1, thuật toán đánh giá Cận trên tiềm năng
 *      của nhánh con để chỉ duyệt các nhánh khả thi, tránh bùng nổ tổ hợp (combinatorial explosion).
 * 
 * @param transactions Danh sách giao dịch đã làm sạch
 * @param maxSupportRatio Ngưỡng hỗ trợ tối đa (ví dụ 0.01 = 1%)
 * @param minSupportCount Ngưỡng hỗ trợ tối thiểu để loại bỏ nhiễu (mặc định là 1 giao dịch)
 * @param itemNamesMap Bản đồ tra cứu tên sản phẩm từ mã StockCode
 * @param maxItemsetSize Kích thước tối đa của tập mục cần khai thác (mặc định 3 để tối ưu hiệu năng)
 * @returns Danh sách các tập hiếm tìm được
 */
export function mineRareItemsetsBranchAndBound(
  transactions: Transaction[],
  maxSupportRatio: number,
  minSupportCount: number = 1,
  itemNamesMap: Map<string, string> = new Map(),
  maxItemsetSize: number = 3
): Itemset[] {
  const n = transactions.length;
  if (n === 0) return [];

  const maxSupportCount = Math.floor(maxSupportRatio * n);

  // Chuyển đổi mảng items của giao dịch thành Set để tra cứu O(1)
  const txSets = transactions.map((t) => ({
    id: t.id,
    itemSet: new Set(t.items),
  }));

  // Bước 1: Tính Support cho từng 1-itemset (Các mục đơn lẻ)
  const singleItemCounts = new Map<string, number>();
  for (const tx of transactions) {
    for (const item of tx.items) {
      singleItemCounts.set(item, (singleItemCounts.get(item) || 0) + 1);
    }
  }

  // Lọc các item có xuất hiện ít nhất minSupportCount lần
  const activeItems = Array.from(singleItemCounts.keys())
    .filter((it) => (singleItemCounts.get(it) || 0) >= minSupportCount)
    .sort();

  const rareItemsets: Itemset[] = [];
  const visitedSignatures = new Set<string>();

  // Thu thập các 1-itemset hiếm nếu có
  for (const item of activeItems) {
    const count = singleItemCounts.get(item)!;
    if (count <= maxSupportCount && count >= minSupportCount) {
      const sig = item;
      if (!visitedSignatures.has(sig)) {
        visitedSignatures.add(sig);
        rareItemsets.push({
          id: sig,
          items: [item],
          itemNames: [itemNamesMap.get(item) || item],
          supportCount: count,
          supportRatio: count / n,
          length: 1,
        });
      }
    }
  }

  /**
   * Hàm đệ quy duyệt theo cây nhánh và cận (Branch-and-Bound Recursion)
   * @param currentItemset Tập mục hiện thời đang xét ở nút cây
   * @param startIndex Chỉ số duyệt tiếp theo trong activeItems để tránh trùng lặp tổ hợp
   * @param parentSupport Tần số của nút cha (đóng vai trò Upper Bound cho các nhánh con)
   */
  function exploreBranch(
    currentItemset: string[],
    startIndex: number,
    parentSupport: number
  ) {
    // Nếu kích thước đạt giới hạn hoặc cận trên của nút cha không đạt minSupportCount, cắt nhánh
    if (currentItemset.length >= maxItemsetSize || parentSupport < minSupportCount) {
      return;
    }

    for (let i = startIndex; i < activeItems.length; i++) {
      const nextItem = activeItems[i];
      const singleCount = singleItemCounts.get(nextItem) || 0;

      // CẬN 1: Nếu mục tiếp theo có tần số < minSupportCount, tập giao không thể >= minSupportCount
      if (singleCount < minSupportCount) continue;

      // CẬN 2: Cận trên của tập hợp mới: UpperBound(A U {b}) = min(Support(A), Support({b}))
      const upperBound = Math.min(parentSupport, singleCount);
      if (upperBound < minSupportCount) {
        // Cắt tỉa nhánh con này vì chắc chắn không có đủ tần số tối thiểu
        continue;
      }

      const candidate = [...currentItemset, nextItem];
      const sig = candidate.join(',');
      if (visitedSignatures.has(sig)) continue;

      // Tính chính xác Support của candidate trên tập giao dịch
      let candidateSupport = 0;
      for (let t = 0; t < txSets.length; t++) {
        const tx = txSets[t];
        let hasAll = true;
        for (let c = 0; c < candidate.length; c++) {
          if (!tx.itemSet.has(candidate[c])) {
            hasAll = false;
            break;
          }
        }
        if (hasAll) {
          candidateSupport++;
        }
      }

      // CẮT NHÁNH 3: Nếu Support thực tế < minSupportCount, không lưu và không đào sâu nhánh này
      if (candidateSupport < minSupportCount) {
        continue;
      }

      visitedSignatures.add(sig);

      // ĐIỀU KIỆN TẬP HIẾM: SupportCount <= maxSupportCount
      if (candidateSupport <= maxSupportCount) {
        rareItemsets.push({
          id: sig,
          items: candidate,
          itemNames: candidate.map((it) => itemNamesMap.get(it) || it),
          supportCount: candidateSupport,
          supportRatio: candidateSupport / n,
          length: candidate.length,
        });
      }

      // Tiếp tục phân nhánh đào sâu với cận mới chính là candidateSupport
      exploreBranch(candidate, i + 1, candidateSupport);
    }
  }

  // Khởi chạy duyệt nhánh từ từng mục đơn lẻ
  for (let i = 0; i < activeItems.length; i++) {
    const item = activeItems[i];
    const initialSupport = singleItemCounts.get(item)!;
    exploreBranch([item], i + 1, initialSupport);
  }

  // Sắp xếp kết quả theo Support Count tăng dần (tập hiếm nhất lên trước), sau đó theo kích thước
  return rareItemsets.sort((a, b) => a.supportCount - b.supportCount || b.length - a.length);
}

/**
 * Thuật toán Khai thác Tập Hiếm: Apriori (Level-wise search)
 * 
 * Duyệt theo từng cấp k (k=1, k=2, k=3,...):
 * Sinh các ứng viên (Candidate Generation) bằng cách kết hợp các tập k-1,
 * sau đó tính Support và lọc các tập có Support <= MaxSupport và >= MinSupport.
 */
export function mineRareItemsetsApriori(
  transactions: Transaction[],
  maxSupportRatio: number,
  minSupportCount: number = 1,
  itemNamesMap: Map<string, string> = new Map(),
  maxItemsetSize: number = 3
): Itemset[] {
  const n = transactions.length;
  if (n === 0) return [];
  const maxSupportCount = Math.floor(maxSupportRatio * n);

  const txSets = transactions.map((t) => ({
    id: t.id,
    itemSet: new Set(t.items),
  }));

  // Đếm 1-itemsets
  const itemCounts = new Map<string, number>();
  for (const tx of transactions) {
    for (const item of tx.items) {
      itemCounts.set(item, (itemCounts.get(item) || 0) + 1);
    }
  }

  const rareItemsets: Itemset[] = [];
  const allValidKMinus1: string[][] = [];

  // Lọc 1-itemsets
  const activeItems = Array.from(itemCounts.keys())
    .filter((it) => (itemCounts.get(it) || 0) >= minSupportCount)
    .sort();

  for (const item of activeItems) {
    const count = itemCounts.get(item)!;
    allValidKMinus1.push([item]);
    if (count <= maxSupportCount && count >= minSupportCount) {
      rareItemsets.push({
        id: item,
        items: [item],
        itemNames: [itemNamesMap.get(item) || item],
        supportCount: count,
        supportRatio: count / n,
        length: 1,
      });
    }
  }

  // Lặp theo cấp k từ 2 đến maxItemsetSize
  let currentCandidates = allValidKMinus1;
  for (let k = 2; k <= maxItemsetSize; k++) {
    const nextCandidates: string[][] = [];
    const generatedSignatures = new Set<string>();

    for (let i = 0; i < currentCandidates.length; i++) {
      for (let j = i + 1; j < currentCandidates.length; j++) {
        const setA = currentCandidates[i];
        const setB = currentCandidates[j];

        // Ghép 2 tập có k-2 phần tử đầu giống nhau
        let canJoin = true;
        for (let p = 0; p < k - 2; p++) {
          if (setA[p] !== setB[p]) {
            canJoin = false;
            break;
          }
        }
        if (canJoin) {
          const joined = Array.from(new Set([...setA, ...setB])).sort();
          if (joined.length === k) {
            const sig = joined.join(',');
            if (!generatedSignatures.has(sig)) {
              generatedSignatures.add(sig);
              nextCandidates.push(joined);
            }
          }
        }
      }
    }

    if (nextCandidates.length === 0) break;

    const validK: string[][] = [];
    // Tính support cho các ứng viên
    for (const candidate of nextCandidates) {
      let count = 0;
      for (const tx of txSets) {
        let hasAll = true;
        for (let c = 0; c < candidate.length; c++) {
          if (!tx.itemSet.has(candidate[c])) {
            hasAll = false;
            break;
          }
        }
        if (hasAll) count++;
      }

      if (count >= minSupportCount) {
        validK.push(candidate);
        if (count <= maxSupportCount) {
          rareItemsets.push({
            id: candidate.join(','),
            items: candidate,
            itemNames: candidate.map((it) => itemNamesMap.get(it) || it),
            supportCount: count,
            supportRatio: count / n,
            length: candidate.length,
          });
        }
      }
    }

    currentCandidates = validK;
  }

  return rareItemsets.sort((a, b) => a.supportCount - b.supportCount || b.length - a.length);
}

interface FPNode {
  item: string | null;
  count: number;
  parent: FPNode | null;
  children: Map<string, FPNode>;
  nodeLink: FPNode | null;
}

interface FPHeaderEntry {
  support: number;
  head: FPNode | null;
  tail: FPNode | null;
}

interface FPTree {
  root: FPNode;
  headerTable: Map<string, FPHeaderEntry>;
  orderedItems: string[];
}

function buildFPTree(
  weightedTx: { items: string[]; weight: number }[],
  minSupportCount: number
): FPTree | null {
  const freqMap = new Map<string, number>();
  for (const tx of weightedTx) {
    for (const item of tx.items) {
      freqMap.set(item, (freqMap.get(item) || 0) + tx.weight);
    }
  }

  const frequentItems = Array.from(freqMap.entries())
    .filter(([, count]) => count >= minSupportCount)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  if (frequentItems.length === 0) {
    return null;
  }

  const orderRank = new Map<string, number>();
  const headerTable = new Map<string, FPHeaderEntry>();
  const orderedItems: string[] = [];

  frequentItems.forEach(([item, support], index) => {
    orderRank.set(item, index);
    orderedItems.push(item);
    headerTable.set(item, { support, head: null, tail: null });
  });

  const root: FPNode = {
    item: null,
    count: 0,
    parent: null,
    children: new Map(),
    nodeLink: null,
  };

  for (const tx of weightedTx) {
    const filtered = tx.items
      .filter((it) => orderRank.has(it))
      .sort((a, b) => orderRank.get(a)! - orderRank.get(b)!);

    if (filtered.length === 0) continue;

    let currentNode = root;
    for (const item of filtered) {
      let child = currentNode.children.get(item);
      if (child) {
        child.count += tx.weight;
      } else {
        child = {
          item,
          count: tx.weight,
          parent: currentNode,
          children: new Map(),
          nodeLink: null,
        };
        currentNode.children.set(item, child);

        const header = headerTable.get(item)!;
        if (!header.head) {
          header.head = child;
          header.tail = child;
        } else {
          header.tail!.nodeLink = child;
          header.tail = child;
        }
      }
      currentNode = child;
    }
  }

  return { root, headerTable, orderedItems };
}

/**
 * Thuật toán Khai thác Tập Hiếm: FP-Growth (Frequent/Rare Pattern Growth)
 * Xây dựng cây FP-Tree nén và chiếu cơ sở mẫu điều kiện (Conditional Pattern Base)
 * để khai thác đầy đủ tập hiếm 1..maxItemsetSize mà không cần sinh ứng viên Apriori.
 */
export function mineRareItemsetsFPGrowth(
  transactions: Transaction[],
  maxSupportRatio: number,
  minSupportCount: number = 1,
  itemNamesMap: Map<string, string> = new Map(),
  maxItemsetSize: number = 3
): Itemset[] {
  const n = transactions.length;
  if (n === 0 || maxItemsetSize < 1) return [];

  const maxSupportCount = Math.floor(maxSupportRatio * n);
  const initialWeightedTx = transactions.map((tx) => ({
    items: Array.from(new Set(tx.items)),
    weight: 1,
  }));

  const rootTree = buildFPTree(initialWeightedTx, minSupportCount);
  if (!rootTree) return [];

  const rareItemsets: Itemset[] = [];
  const visitedSignatures = new Set<string>();

  function mineFPTree(tree: FPTree, suffix: string[]) {
    // Duyệt Header Table từ mục có tần số thấp đến cao
    for (let idx = tree.orderedItems.length - 1; idx >= 0; idx--) {
      const item = tree.orderedItems[idx];
      const header = tree.headerTable.get(item);
      if (!header) continue;

      const pattern = [...suffix, item].sort();
      if (pattern.length > maxItemsetSize) continue;

      const support = header.support;
      const sig = pattern.join(',');

      if (!visitedSignatures.has(sig) && support >= minSupportCount && support <= maxSupportCount) {
        visitedSignatures.add(sig);
        rareItemsets.push({
          id: sig,
          items: pattern,
          itemNames: pattern.map((it) => itemNamesMap.get(it) || it),
          supportCount: support,
          supportRatio: support / n,
          length: pattern.length,
        });
      }

      if (pattern.length < maxItemsetSize) {
        // Thu thập Conditional Pattern Base bằng cách lần ngược các prefix path tới node hiện tại
        const condPatternBase: { items: string[]; weight: number }[] = [];
        let node = header.head;
        while (node) {
          const prefixPath: string[] = [];
          let parent = node.parent;
          while (parent && parent.item !== null) {
            prefixPath.push(parent.item);
            parent = parent.parent;
          }
          if (prefixPath.length > 0) {
            prefixPath.reverse();
            condPatternBase.push({ items: prefixPath, weight: node.count });
          }
          node = node.nodeLink;
        }

        if (condPatternBase.length > 0) {
          const condTree = buildFPTree(condPatternBase, minSupportCount);
          if (condTree) {
            mineFPTree(condTree, pattern);
          }
        }
      }
    }
  }

  mineFPTree(rootTree, []);
  return rareItemsets.sort((a, b) => a.supportCount - b.supportCount || b.length - a.length);
}

/**
 * Wrapper thực thi thuật toán khai thác dựa trên lựa chọn của người dùng
 */
export function mineRareItemsets(
  transactions: Transaction[],
  algorithm: MiningAlgorithm,
  maxSupportRatio: number,
  minSupportCount: number = 1,
  itemNamesMap: Map<string, string> = new Map(),
  maxItemsetSize: number = 3
): { itemsets: Itemset[]; executionTime: number } {
  const startTime = performance.now();
  let results: Itemset[] = [];

  switch (algorithm) {
    case 'branch_and_bound':
      results = mineRareItemsetsBranchAndBound(
        transactions,
        maxSupportRatio,
        minSupportCount,
        itemNamesMap,
        maxItemsetSize
      );
      break;
    case 'apriori':
      results = mineRareItemsetsApriori(
        transactions,
        maxSupportRatio,
        minSupportCount,
        itemNamesMap,
        maxItemsetSize
      );
      break;
    case 'fp_growth':
      results = mineRareItemsetsFPGrowth(
        transactions,
        maxSupportRatio,
        minSupportCount,
        itemNamesMap,
        maxItemsetSize
      );
      break;
    default:
      results = mineRareItemsetsBranchAndBound(
        transactions,
        maxSupportRatio,
        minSupportCount,
        itemNamesMap,
        maxItemsetSize
      );
  }

  const endTime = performance.now();
  const executionTime = Number(((endTime - startTime) / 1000).toFixed(3));

  return {
    itemsets: results,
    executionTime,
  };
}

/**
 * THUẬT TOÁN ẨN DỮ LIỆU BẢO TOÀN QUYỀN RIÊNG TƯ (PPRIM Sanitization Algorithm)
 * 
 * Ba biến thể:
 * 1. Random Victim: Chọn ngẫu nhiên item hoặc giao dịch chứa tập nhạy cảm để loại bỏ.
 * 2. Min-Cost Victim: Chọn mục loại bỏ có chi phí thấp nhất (gây ảnh hưởng ít nhất
 *    đến các tập hiếm không nhạy cảm khác - giảm thiểu Side Effect).
 * 3. Max-Coverage Victim: Chọn mục loại bỏ có độ bao phủ cao nhất (xuất hiện trong nhiều
 *    tập nhạy cảm nhất một lúc để giảm thiểu số lượng giao dịch bị sửa đổi - Miss Cost).
 * 
 * @param originalTransactions Cơ sở dữ liệu giao dịch gốc
 * @param sensitiveItemsets Danh sách các tập hiếm được đánh dấu là nhạy cảm
 * @param allRareItemsets Toàn bộ các tập hiếm ban đầu để đo Side Effect
 * @param variant Biến thể thuật toán ẩn dữ liệu
 * @param maxSupportRatio Ngưỡng hỗ trợ tối đa
 * @returns Kết quả khử mẫn cảm bao gồm DB mới và các chỉ số HF, MC, SE, Runtime
 */
export function sanitizeDatabase(
  originalTransactions: Transaction[],
  sensitiveItemsets: Itemset[],
  allRareItemsets: Itemset[],
  variant: SanitizeVariant,
  maxSupportRatio: number,
  minSupportCount: number = 1
): SanitizationResult {
  const startTime = performance.now();
  const totalSensitive = sensitiveItemsets.length;

  if (totalSensitive === 0 || originalTransactions.length === 0) {
    return {
      variant,
      sanitizedTransactions: [...originalTransactions],
      modifiedInvoiceIds: new Set(),
      metrics: {
        variant,
        variantLabel: getVariantLabel(variant),
        maxSupport: maxSupportRatio,
        hf: 0,
        mc: 0,
        se: 0,
        runtime: 0,
        totalSensitive: 0,
        hiddenSensitive: 0,
        ghostRareCount: 0,
        distortionPercent: 0,
      },
      deletedItemsCount: 0,
      remainingSensitiveItemsets: [],
      lostRareItemsets: [],
    };
  }

  // Tạo bản sao làm việc của các giao dịch và tính tổng số item ban đầu
  const sanitizedTxMap = new Map<string, Set<string>>();
  let totalOriginalItemInstances = 0;
  for (const tx of originalTransactions) {
    sanitizedTxMap.set(tx.id, new Set(tx.items));
    totalOriginalItemInstances += tx.items.length;
  }

  const modifiedInvoiceIds = new Set<string>();
  let deletedItemsCount = 0;

  // Tập hợp các tập hiếm KHÔNG nhạy cảm để kiểm tra tác dụng phụ (Side Effect)
  const nonSensitiveRareSets = allRareItemsets.filter(
    (r) => !sensitiveItemsets.some((s) => s.id === r.id)
  );
  const originalRareSignatures = new Set(allRareItemsets.map((r) => r.id));

  const orderedSensitive =
    variant === 'hybrid_optimal'
      ? [...sensitiveItemsets].sort(
          (a, b) => a.supportCount - b.supportCount || a.length - b.length
        )
      : sensitiveItemsets;

  // Xử lý ẩn từng tập nhạy cảm
  for (let sIdx = 0; sIdx < orderedSensitive.length; sIdx++) {
    const sensItemset = orderedSensitive[sIdx];
    const targetItems = sensItemset.items;

    // Tìm tất cả giao dịch hiện tại vẫn đang chứa tập nhạy cảm này
    const containingTxIds: string[] = [];
    for (const [txId, itemSet] of sanitizedTxMap.entries()) {
      if (containsItemset(itemSet, targetItems)) {
        containingTxIds.push(txId);
      }
    }

    if (containingTxIds.length === 0) {
      continue; // Đã được ẩn gián tiếp bởi bước trước đó!
    }

    // Giải pháp đề xuất Hybrid Optimal: Ưu tiên xử lý giao dịch ít làm vỡ tập hiếm lành tính nhất
    if (variant === 'hybrid_optimal' && containingTxIds.length > 1) {
      containingTxIds.sort((txIdA, txIdB) => {
        const setA = sanitizedTxMap.get(txIdA)!;
        const setB = sanitizedTxMap.get(txIdB)!;
        let costA = 0;
        let costB = 0;
        for (const ns of nonSensitiveRareSets) {
          if (containsItemset(setA, ns.items)) costA++;
          if (containsItemset(setB, ns.items)) costB++;
        }
        return costA - costB;
      });
    }

    // Cần xóa item trong các giao dịch chứa tập này cho đến khi support giảm về 0
    for (const txId of containingTxIds) {
      const currentTxItems = sanitizedTxMap.get(txId)!;
      if (!containsItemset(currentTxItems, targetItems)) {
        continue;
      }

      let victimItem: string;

      if (variant === 'random') {
        const randomIndex = Math.floor(Math.random() * targetItems.length);
        victimItem = targetItems[randomIndex];
      } else if (variant === 'min_cost') {
        let bestItem = targetItems[0];
        let minCost = Infinity;

        for (const candidate of targetItems) {
          let cost = 0;
          for (const nsSet of nonSensitiveRareSets) {
            if (nsSet.items.includes(candidate) && containsItemset(currentTxItems, nsSet.items)) {
              cost++;
            }
          }
          if (cost < minCost) {
            minCost = cost;
            bestItem = candidate;
          }
        }
        victimItem = bestItem;
      } else if (variant === 'max_coverage') {
        let bestItem = targetItems[0];
        let maxCoverage = -1;

        for (const candidate of targetItems) {
          let coverage = 0;
          for (const otherSens of orderedSensitive) {
            if (otherSens.items.includes(candidate)) {
              coverage++;
            }
          }
          if (coverage > maxCoverage) {
            maxCoverage = coverage;
            bestItem = candidate;
          }
        }
        victimItem = bestItem;
      } else {
        // Giải pháp đề xuất Hybrid Optimal: Score(v) = 1.0 * RemainingCoverage(v) - 1.5 * LocalSE(v)
        let bestItem = targetItems[0];
        let bestScore = -Infinity;

        for (const candidate of targetItems) {
          let localSeCost = 0;
          for (const nsSet of nonSensitiveRareSets) {
            if (nsSet.items.includes(candidate) && containsItemset(currentTxItems, nsSet.items)) {
              localSeCost++;
            }
          }

          let remainingCoverage = 0;
          for (let j = sIdx; j < orderedSensitive.length; j++) {
            if (orderedSensitive[j].items.includes(candidate)) {
              remainingCoverage++;
            }
          }

          const score = 1.0 * remainingCoverage - 1.5 * localSeCost;
          if (score > bestScore) {
            bestScore = score;
            bestItem = candidate;
          }
        }
        victimItem = bestItem;
      }

      // Xóa victimItem khỏi giao dịch
      currentTxItems.delete(victimItem);
      modifiedInvoiceIds.add(txId);
      deletedItemsCount++;
    }
  }

  // Xây dựng lại danh sách giao dịch đã làm sạch
  const sanitizedTransactions: Transaction[] = [];
  for (const tx of originalTransactions) {
    const updatedSet = sanitizedTxMap.get(tx.id);
    sanitizedTransactions.push({
      id: tx.id,
      items: updatedSet ? Array.from(updatedSet) : [],
    });
  }

  // TÍNH TOÁN CÁC CHỈ SỐ ĐÁNH GIÁ (METRICS)
  // Tạo Set một lần duy nhất cho mỗi giao dịch sau khử mẫn cảm để tra cứu O(1)
  const sanitizedTxSets = sanitizedTransactions.map((tx) => new Set(tx.items));

  // 1. Hiding Failure (HF): Tỷ lệ các tập nhạy cảm vẫn còn xuất hiện
  const remainingSensitive: Itemset[] = [];
  for (const sens of sensitiveItemsets) {
    let count = 0;
    for (let t = 0; t < sanitizedTxSets.length; t++) {
      if (containsItemset(sanitizedTxSets[t], sens.items)) count++;
    }
    if (count > 0) {
      remainingSensitive.push({
        ...sens,
        supportCount: count,
        supportRatio: count / sanitizedTransactions.length,
      });
    }
  }
  const hf = totalSensitive > 0 ? (remainingSensitive.length / totalSensitive) * 100 : 0;

  // 2. Miss Cost (MC): Số giao dịch bị sửa đổi
  const mc = modifiedInvoiceIds.size;

  // 3. Side Effect (SE): Số tập hiếm không nhạy cảm bị mất khỏi cơ sở dữ liệu
  const lostRareItemsets: Itemset[] = [];
  for (const ns of nonSensitiveRareSets) {
    let currentCount = 0;
    for (let t = 0; t < sanitizedTxSets.length; t++) {
      if (containsItemset(sanitizedTxSets[t], ns.items)) currentCount++;
    }
    if (currentCount < minSupportCount) {
      lostRareItemsets.push(ns);
    }
  }
  const se = lostRareItemsets.length;

  // 4. Ghost Rare Itemsets & Data Distortion (%)
  const maxRareLen = allRareItemsets.reduce((m, it) => Math.max(m, it.length), 1);
  const reminedRare = mineRareItemsetsFPGrowth(
    sanitizedTransactions,
    maxSupportRatio,
    minSupportCount,
    new Map(),
    Math.min(3, Math.max(1, maxRareLen))
  );
  let ghostRareCount = 0;
  for (const r of reminedRare) {
    if (!originalRareSignatures.has(r.id)) {
      ghostRareCount++;
    }
  }
  const distortionPercent =
    totalOriginalItemInstances > 0
      ? Number(((deletedItemsCount / totalOriginalItemInstances) * 100).toFixed(2))
      : 0;

  const endTime = performance.now();
  const runtime = Number(((endTime - startTime) / 1000).toFixed(3));

  const metrics: ExperimentMetrics = {
    variant,
    variantLabel: getVariantLabel(variant),
    maxSupport: maxSupportRatio,
    hf: Number(hf.toFixed(2)),
    mc,
    se,
    runtime,
    totalSensitive,
    hiddenSensitive: totalSensitive - remainingSensitive.length,
    ghostRareCount,
    distortionPercent,
  };

  return {
    variant,
    sanitizedTransactions,
    modifiedInvoiceIds,
    metrics,
    deletedItemsCount,
    remainingSensitiveItemsets: remainingSensitive,
    lostRareItemsets,
  };
}

/**
 * Trả về nhãn tiếng Việt rõ ràng cho các biến thể
 */
export function getVariantLabel(variant: SanitizeVariant): string {
  switch (variant) {
    case 'random':
      return 'Random Victim (Ngẫu nhiên)';
    case 'min_cost':
      return 'Min-Cost Victim (Tối thiểu chi phí)';
    case 'max_coverage':
      return 'Max-Coverage Victim (Tối đa bao phủ)';
    case 'hybrid_optimal':
      return 'Hybrid Optimal (Đề xuất cải tiến)';
    default:
      return variant;
  }
}

/**
 * So sánh hiệu năng và kiểm chứng tính nhất quán của cả 3 thuật toán khai thác
 * (Branch-and-Bound, Apriori, FP-Growth) trên cùng một tập giao dịch
 */
export function compareMiningAlgorithms(
  transactions: Transaction[],
  maxSupportRatio: number,
  minSupportCount: number = 1,
  itemNamesMap: Map<string, string> = new Map(),
  maxItemsetSize: number = 3
): MiningComparisonItem[] {
  const algorithms: { id: MiningAlgorithm; label: string }[] = [
    { id: 'branch_and_bound', label: 'Branch-and-Bound' },
    { id: 'apriori', label: 'Apriori' },
    { id: 'fp_growth', label: 'FP-Growth' },
  ];

  const results: MiningComparisonItem[] = [];
  let baselineSignatures: Set<string> | null = null;

  for (const algo of algorithms) {
    const start = performance.now();
    const { itemsets } = mineRareItemsets(
      transactions,
      algo.id,
      maxSupportRatio,
      minSupportCount,
      itemNamesMap,
      maxItemsetSize
    );
    const elapsedMs = performance.now() - start;
    const currentSignatures = new Set(itemsets.map((it) => it.id));

    if (!baselineSignatures) {
      baselineSignatures = currentSignatures;
    }

    const matchesBaseline =
      currentSignatures.size === baselineSignatures.size &&
      Array.from(currentSignatures).every((sig) => baselineSignatures!.has(sig));

    results.push({
      algorithm: algo.id,
      algorithmLabel: algo.label,
      rareCount: itemsets.length,
      executionTimeMs: Number(elapsedMs.toFixed(2)),
      executionTimeSec: Number((elapsedMs / 1000).toFixed(4)),
      matchesBaseline,
    });
  }

  return results;
}

/**
 * Phân tích độ nhạy (Sensitivity Sweep) khi số lượng tập nhạy cảm tăng dần từ 1 đến |S|
 * So sánh trực tiếp Miss Cost (MC) và Side Effect (SE) giữa 3 biến thể
 */
export function runSensitivitySweep(
  originalTransactions: Transaction[],
  sensitiveItemsets: Itemset[],
  allRareItemsets: Itemset[],
  maxSupportRatio: number
): SensitivitySweepPoint[] {
  const total = sensitiveItemsets.length;
  if (total === 0 || originalTransactions.length === 0) return [];

  // Lấy tối đa 8 mốc phân bố đều từ 1 đến total
  const countsSet = new Set<number>();
  if (total <= 8) {
    for (let k = 1; k <= total; k++) countsSet.add(k);
  } else {
    countsSet.add(1);
    const step = (total - 1) / 7;
    for (let i = 1; i < 7; i++) {
      countsSet.add(Math.round(1 + i * step));
    }
    countsSet.add(total);
  }

  const points: SensitivitySweepPoint[] = [];
  const counts = Array.from(countsSet).sort((a, b) => a - b);

  for (const k of counts) {
    const subset = sensitiveItemsets.slice(0, k);
    const resRandom = sanitizeDatabase(originalTransactions, subset, allRareItemsets, 'random', maxSupportRatio);
    const resMinCost = sanitizeDatabase(originalTransactions, subset, allRareItemsets, 'min_cost', maxSupportRatio);
    const resMaxCov = sanitizeDatabase(originalTransactions, subset, allRareItemsets, 'max_coverage', maxSupportRatio);
    const resHybrid = sanitizeDatabase(originalTransactions, subset, allRareItemsets, 'hybrid_optimal', maxSupportRatio);

    points.push({
      sensitiveCount: k,
      randomMC: resRandom.metrics.mc,
      randomSE: resRandom.metrics.se,
      minCostMC: resMinCost.metrics.mc,
      minCostSE: resMinCost.metrics.se,
      maxCoverageMC: resMaxCov.metrics.mc,
      maxCoverageSE: resMaxCov.metrics.se,
      hybridMC: resHybrid.metrics.mc,
      hybridSE: resHybrid.metrics.se,
    });
  }

  return points;
}

