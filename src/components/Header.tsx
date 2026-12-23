import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  activeView: 'portal' | 'classroom';
  cartCount: number;
  enrolledCount: number;
  onNavigateSection: (sectionId: string) => void;
  onOpenClassroom: () => void;
  onOpenEnrollment: () => void;
}

export function Header({
  activeView,
  cartCount,
  enrolledCount,
  onNavigateSection,
  onOpenClassroom,
  onOpenEnrollment,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (action: () => void) => {
    setMobileMenuOpen(false);
    action();
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick(() => onNavigateSection('top'))}
          className="text-lg font-bold tracking-tight text-[#0F172A] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 rounded"
        >
          바른법정교육원
        </button>

        {/* Zone 2: 4 concise single-line text navigation links */}
        <nav
          aria-label="주요 메뉴"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569]"
        >
          <button
            type="button"
            onClick={() => onNavigateSection('catalog')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
              activeView === 'portal'
                ? 'border-transparent hover:text-[#0F172A] hover:border-[#0F172A]'
                : 'border-transparent hover:text-[#0F172A]'
            }`}
          >
            교육과정
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('compliance-finder')}
            className="py-1 border-b-2 border-transparent hover:text-[#0F172A] hover:border-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            의무대상 진단
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('process')}
            className="py-1 border-b-2 border-transparent hover:text-[#0F172A] hover:border-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            수강절차
          </button>
          <button
            type="button"
            onClick={onOpenClassroom}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'classroom'
                ? 'text-[#1D4ED8] border-[#1D4ED8] font-semibold'
                : 'border-transparent hover:text-[#0F172A] hover:border-[#0F172A]'
            }`}
          >
            {enrolledCount > 0 ? `나의 강의실 (${enrolledCount})` : '나의 강의실'}
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenEnrollment}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
          >
            {cartCount > 0 ? `수강신청 (${cartCount})` : '수강신청'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#334155] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-[#E2E8F0] px-5 py-4 space-y-1">
          <button
            type="button"
            onClick={() => handleLinkClick(() => onNavigateSection('catalog'))}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-[#334155] hover:bg-[#F8FAFC] rounded-lg"
          >
            교육과정
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(() => onNavigateSection('compliance-finder'))}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-[#334155] hover:bg-[#F8FAFC] rounded-lg"
          >
            의무대상 진단
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(() => onNavigateSection('process'))}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-[#334155] hover:bg-[#F8FAFC] rounded-lg"
          >
            수강절차
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(onOpenClassroom)}
            className="block w-full text-left px-3 py-2.5 text-sm font-semibold text-[#1D4ED8] hover:bg-[#F8FAFC] rounded-lg"
          >
            {enrolledCount > 0 ? `나의 강의실 (${enrolledCount})` : '나의 강의실'}
          </button>
        </div>
      )}
    </header>
  );
}
