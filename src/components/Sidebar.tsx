/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Home,
  Cpu,
  CheckSquare,
  EyeOff,
  BarChart3,
  HelpCircle,
  Download,
  Menu,
  X,
  Lock,
} from 'lucide-react';
import { exportProjectZip } from '../lib/exportUtils';

interface SidebarProps {
  currentStep: number;
  maxAccessibleStep: number;
  onStepClick: (step: number) => void;
  onOpenGuide: () => void;
}

const navItems = [
  { step: 1, label: 'Tải dữ liệu', icon: Home },
  { step: 2, label: 'Khai thác tập hiếm', icon: Cpu },
  { step: 3, label: 'Chọn tập nhạy cảm', icon: CheckSquare },
  { step: 4, label: 'Ẩn dữ liệu', icon: EyeOff },
  { step: 5, label: 'Báo cáo & Kết quả', icon: BarChart3 },
];

export const Sidebar: React.FC<SidebarProps> = ({
  currentStep,
  maxAccessibleStep,
  onStepClick,
  onOpenGuide,
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Chỉ hiển thị nút tải mã nguồn ZIP khi đang xem trên môi trường AI Studio Preview,
  // tự động ẩn khi chạy local (localhost / Docker)
  const showSourceExport =
    typeof window !== 'undefined' &&
    (window.location.hostname.endsWith('.run.app') ||
      window.location.hostname.includes('aistudio'));

  const handleExportZip = async () => {
    try {
      setIsExporting(true);
      await exportProjectZip();
    } catch (err) {
      console.error('Lỗi khi xuất ZIP:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleNavClick = (step: number) => {
    if (step <= maxAccessibleStep) {
      onStepClick(step);
      setMobileOpen(false);
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#F4F6F9] border-r border-slate-200/80 select-none">
      {/* Brand Lockup */}
      <div className="px-5 pt-6 pb-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-black overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
            <img
              src="/assets/aistudio/image_8d47597f.png"
              alt="Logo PPRIM-Explorer"
              className="w-full h-full object-cover scale-125"
            />
          </div>
          <span className="font-bold text-lg tracking-tight text-slate-900 whitespace-nowrap truncate">
            PPRIM-Explorer
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/60"
          aria-label="Đóng menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Primary Workflow Navigation */}
      <div className="px-3 flex-1 overflow-y-auto space-y-6">
        <div>
          <p className="px-3 mb-2 text-xs font-medium text-slate-400">Phân tích</p>
          <nav aria-label="Quy trình phân tích" className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentStep === item.step;
              const isAccessible = item.step <= maxAccessibleStep;

              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => handleNavClick(item.step)}
                  disabled={!isAccessible}
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-white text-slate-900 font-semibold shadow-[0_1px_3px_rgba(15,23,42,0.06)] border border-slate-200/60'
                      : isAccessible
                      ? 'text-slate-600 font-medium hover:text-slate-900 hover:bg-white/60 cursor-pointer'
                      : 'text-slate-400 font-medium opacity-60 cursor-not-allowed'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-slate-900' : 'text-slate-500'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {!isAccessible && <Lock className="w-3.5 h-3.5 text-slate-300 shrink-0" />}
                </button>
              );
            })}
          </nav>
        </div>

        <div>
          <p className="px-3 mb-2 text-xs font-medium text-slate-400">Hỗ trợ</p>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                onOpenGuide();
                setMobileOpen(false);
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-white/60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <HelpCircle className="w-4 h-4 text-slate-500 shrink-0" />
              <span>Hướng dẫn sử dụng</span>
            </button>

            {showSourceExport && (
              <button
                type="button"
                onClick={handleExportZip}
                disabled={isExporting}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>{isExporting ? 'Đang đóng gói...' : 'Xuất mã nguồn (ZIP)'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Attribution */}
      <div className="px-5 py-4 border-t border-slate-200/70 text-[11px] text-slate-400 space-y-0.5">
        <p className="font-medium text-slate-500">Huỳnh Duy Khánh · 52300036</p>
        <p>GVHD: TS. Nguyễn Chí Thiện</p>
        <p>&copy; 2026 TDTU IT Faculty</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Compact Header */}
      <div className="lg:hidden sticky top-0 z-30 bg-white border-b border-slate-200/80 px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Mở thanh điều hướng"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="w-7 h-7 rounded-lg bg-black overflow-hidden flex items-center justify-center shrink-0">
            <img
              src="/assets/aistudio/image_8d47597f.png"
              alt="Logo PPRIM-Explorer"
              className="w-full h-full object-cover scale-125"
            />
          </div>
          <span className="font-bold text-base text-slate-900">PPRIM-Explorer</span>
        </div>

        <button
          type="button"
          onClick={onOpenGuide}
          className="text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
        >
          Hướng dẫn
        </button>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">{sidebarContent}</aside>
        </div>
      )}

      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>
    </>
  );
};
