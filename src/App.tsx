/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { GuideModal } from './components/GuideModal';
import { Step1Upload } from './components/Step1Upload';
import { Step2Mining } from './components/Step2Mining';
import { Step3Sensitive } from './components/Step3Sensitive';
import { Step4Sanitize } from './components/Step4Sanitize';
import { Step5Report } from './components/Step5Report';
import {
  Transaction,
  DatasetStats,
  RawDataRow,
  ItemMetadata,
  Itemset,
  MiningAlgorithm,
  SanitizationResult,
  ExperimentHistoryEntry,
} from './types';
import { fetchSampleDataset } from './lib/api';

const HISTORY_STORAGE_KEY = 'pprim_experiment_history_v1';

export default function App() {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [maxAccessibleStep, setMaxAccessibleStep] = useState<number>(1);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);

  // Step 1 State: Dataset & Transactions
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<DatasetStats | null>(null);
  const [previewRows, setPreviewRows] = useState<RawDataRow[]>([]);
  const [itemMetadataMap, setItemMetadataMap] = useState<Map<string, ItemMetadata>>(new Map());
  const [rawRows, setRawRows] = useState<RawDataRow[]>([]);

  // Step 2 State: Rare Itemset Mining
  const [allRareItemsets, setAllRareItemsets] = useState<Itemset[]>([]);
  const [miningTime, setMiningTime] = useState<number | null>(null);
  const [maxSupportRatio, setMaxSupportRatio] = useState<number>(0.01);
  const [miningAlgorithm, setMiningAlgorithm] = useState<MiningAlgorithm>('branch_and_bound');

  // Step 3 State: Sensitive Itemset Selection
  const [selectedSensitiveIds, setSelectedSensitiveIds] = useState<Set<string>>(new Set());

  // Step 4 & 5 State: Sanitization Result & History
  const [sanitizationResult, setSanitizationResult] = useState<SanitizationResult | null>(null);
  const [datasetName, setDatasetName] = useState<string>('UCI Online Retail II Sample');
  const [experimentHistory, setExperimentHistory] = useState<ExperimentHistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ExperimentHistoryEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    async function loadInitialSample() {
      try {
        const result = await fetchSampleDataset();
        if (result.success) {
          setTransactions(result.transactions);
          setStats(result.stats);
          setPreviewRows(result.previewRows);
          setItemMetadataMap(result.itemMetadataMap);
          setRawRows(result.rawRows);
          setMaxAccessibleStep(2);
        }
      } catch (err) {
        console.warn('Could not auto-load sample data:', err);
      }
    }
    loadInitialSample();
  }, []);

  const handleDataLoaded = (
    newTransactions: Transaction[],
    newStats: DatasetStats,
    newPreviewRows: RawDataRow[],
    newItemMetaMap: Map<string, ItemMetadata>,
    newRawRows: RawDataRow[],
    sourceLabel?: string
  ) => {
    setTransactions(newTransactions);
    setStats(newStats);
    setPreviewRows(newPreviewRows);
    setItemMetadataMap(newItemMetaMap);
    setRawRows(newRawRows);
    if (sourceLabel) {
      setDatasetName(sourceLabel);
    }

    setAllRareItemsets([]);
    setMiningTime(null);
    setSelectedSensitiveIds(new Set());
    setSanitizationResult(null);
    setMaxAccessibleStep(2);
  };

  const handleMiningCompleted = (
    itemsets: Itemset[],
    executionTime: number,
    maxSupport: number,
    algorithm: MiningAlgorithm
  ) => {
    setAllRareItemsets(itemsets);
    setMiningTime(executionTime);
    setMaxSupportRatio(maxSupport);
    setMiningAlgorithm(algorithm);

    const initialSensitive = new Set<string>();
    itemsets.slice(0, 3).forEach((it) => initialSensitive.add(it.id));
    setSelectedSensitiveIds(initialSensitive);

    setMaxAccessibleStep(3);
  };

  const handleToggleSensitive = (id: string) => {
    setSelectedSensitiveIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectAllSensitive = () => {
    setSelectedSensitiveIds(new Set(allRareItemsets.map((it) => it.id)));
  };

  const handleDeselectAllSensitive = () => {
    setSelectedSensitiveIds(new Set());
  };

  const handleSelectTopRare = (count: number) => {
    setSelectedSensitiveIds(new Set(allRareItemsets.slice(0, count).map((it) => it.id)));
  };

  const handleSelectRandomSensitive = (count: number) => {
    const pool = [...allRareItemsets];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    setSelectedSensitiveIds(new Set(pool.slice(0, count).map((it) => it.id)));
  };

  const handleSelectMultiItemSensitive = (count: number) => {
    const multi = allRareItemsets.filter((it) => it.length >= 2);
    const chosen = (multi.length > 0 ? multi : allRareItemsets).slice(0, count);
    setSelectedSensitiveIds(new Set(chosen.map((it) => it.id)));
  };

  const handleSanitizeCompleted = (result: SanitizationResult) => {
    setSanitizationResult(result);
    setMaxAccessibleStep(5);

    const newEntry: ExperimentHistoryEntry = {
      id: `${Date.now()}-${result.variant}`,
      timestamp: new Date().toLocaleString('vi-VN'),
      datasetName,
      totalTransactions: transactions.length,
      miningAlgorithm,
      maxSupport: maxSupportRatio,
      variant: result.variant,
      variantLabel: result.metrics.variantLabel,
      totalSensitive: result.metrics.totalSensitive,
      hf: result.metrics.hf,
      mc: result.metrics.mc,
      se: result.metrics.se,
      runtime: result.metrics.runtime,
    };

    setExperimentHistory((prev) => {
      const updated = [newEntry, ...prev].slice(0, 20);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage quota error
      }
      return updated;
    });
  };

  const handleClearHistory = () => {
    setExperimentHistory([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
  };

  const handleResetExperiment = () => {
    setCurrentStep(1);
  };

  const sensitiveItemsetsList = allRareItemsets.filter((it) =>
    selectedSensitiveIds.has(it.id)
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAFBFD] text-slate-900 selection:bg-blue-600 selection:text-white">
      <Sidebar
        currentStep={currentStep}
        maxAccessibleStep={maxAccessibleStep}
        onStepClick={(step) => setCurrentStep(step)}
        onOpenGuide={() => setIsGuideOpen(true)}
      />

      <main className="flex-1 min-w-0 px-4 sm:px-8 lg:px-10 py-6 lg:py-8">
        <div className="max-w-6xl mx-auto">
          {currentStep === 1 && (
            <Step1Upload
              transactions={transactions}
              stats={stats}
              previewRows={previewRows}
              itemMetadataMap={itemMetadataMap}
              datasetName={datasetName}
              onDataLoaded={handleDataLoaded}
              onNext={() => {
                setMaxAccessibleStep((m) => Math.max(m, 2));
                setCurrentStep(2);
              }}
            />
          )}

          {currentStep === 2 && (
            <Step2Mining
              transactions={transactions}
              itemMetadataMap={itemMetadataMap}
              allRareItemsets={allRareItemsets}
              miningTime={miningTime}
              maxSupportRatio={maxSupportRatio}
              selectedAlgorithm={miningAlgorithm}
              onMiningCompleted={handleMiningCompleted}
              onNext={() => {
                setMaxAccessibleStep((m) => Math.max(m, 3));
                setCurrentStep(3);
              }}
              onPrev={() => setCurrentStep(1)}
            />
          )}

          {currentStep === 3 && (
            <Step3Sensitive
              allRareItemsets={allRareItemsets}
              transactions={transactions}
              selectedSensitiveIds={selectedSensitiveIds}
              onToggleSensitive={handleToggleSensitive}
              onSelectAll={handleSelectAllSensitive}
              onDeselectAll={handleDeselectAllSensitive}
              onSelectTopRare={handleSelectTopRare}
              onSelectRandom={handleSelectRandomSensitive}
              onSelectMultiItem={handleSelectMultiItemSensitive}
              onNext={() => {
                setMaxAccessibleStep((m) => Math.max(m, 4));
                setCurrentStep(4);
              }}
              onPrev={() => setCurrentStep(2)}
            />
          )}

          {currentStep === 4 && (
            <Step4Sanitize
              originalTransactions={transactions}
              sensitiveItemsets={sensitiveItemsetsList}
              allRareItemsets={allRareItemsets}
              maxSupportRatio={maxSupportRatio}
              lastSanitizationResult={sanitizationResult}
              onSanitizeCompleted={handleSanitizeCompleted}
              onNext={() => {
                setMaxAccessibleStep((m) => Math.max(m, 5));
                setCurrentStep(5);
              }}
              onPrev={() => setCurrentStep(3)}
            />
          )}

          {currentStep === 5 && sanitizationResult && (
            <Step5Report
              sanitizationResult={sanitizationResult}
              originalTransactions={transactions}
              sensitiveItemsets={sensitiveItemsetsList}
              allRareItemsets={allRareItemsets}
              itemMetadataMap={itemMetadataMap}
              maxSupportRatio={maxSupportRatio}
              miningAlgorithm={miningAlgorithm}
              datasetName={datasetName}
              experimentHistory={experimentHistory}
              onClearHistory={handleClearHistory}
              onResetExperiment={handleResetExperiment}
              onPrev={() => setCurrentStep(4)}
            />
          )}
        </div>
      </main>

      <GuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
    </div>
  );
}
