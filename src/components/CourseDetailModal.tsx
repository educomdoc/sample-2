import { Check, Clock, Plus, Scale, UserCheck, X } from 'lucide-react';
import { useEffect } from 'react';
import type { StatutoryCourse } from '../types/course';
import { formatKRW } from '../utils/storage';

interface CourseDetailModalProps {
  course: StatutoryCourse | null;
  isInCart: boolean;
  onClose: () => void;
  onToggleCart: (courseId: string) => void;
  onProceedEnrollment: (courseId: string) => void;
}

export function CourseDetailModal({
  course,
  isInCart,
  onClose,
  onToggleCart,
  onProceedEnrollment,
}: CourseDetailModalProps) {
  useEffect(() => {
    if (!course) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [course, onClose]);

  if (!course) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] bg-white border border-[#E2E8F0] rounded-2xl shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal header */}
        <div className="px-6 py-5 border-b border-[#E2E8F0] flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center flex-wrap gap-2 text-xs text-[#64748B] font-mono">
              <span className="text-[#1D4ED8] font-sans font-semibold">{course.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{course.code}</span>
              <span aria-hidden="true">·</span>
              <span className="font-sans">{course.mandatoryCycle}</span>
            </div>
            <h2
              id="course-detail-title"
              className="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A]"
            >
              {course.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="상세 창 닫기"
            className="p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="p-6 overflow-y-auto space-y-8">
          <p className="text-sm sm:text-base text-[#334155] leading-relaxed">{course.subtitle}</p>

          {/* Key legal & operational specs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-[#E2E8F0] py-5">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                <Scale className="w-3.5 h-3.5" />
                <span>법적 근거</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-[#0F172A]">{course.legalBasis}</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                <Clock className="w-3.5 h-3.5" />
                <span>교육 시간 및 수료 기준</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-[#0F172A]">{course.hoursLabel}</p>
              <p className="text-xs text-[#64748B] mt-0.5">{course.completionRule}</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                <UserCheck className="w-3.5 h-3.5" />
                <span>교육 대상</span>
              </div>
              <p className="mt-1.5 text-sm font-medium text-[#0F172A]">{course.targetAudience}</p>
            </div>
          </div>

          {/* Penalty notice */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
            <p className="text-xs font-semibold text-[#B45309]">미이수 시 법정 과태료 및 유의사항</p>
            <p className="mt-1 text-sm text-[#334155] leading-relaxed">{course.penaltySummary}</p>
          </div>

          {/* Curriculum chapter list */}
          <div>
            <h3 className="text-base font-bold text-[#0F172A] mb-4">세부 커리큘럼 ({course.chapters.length}차시)</h3>
            <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-xl overflow-hidden">
              {course.chapters.map((chapter) => (
                <div key={chapter.id} className="p-4 sm:p-5 bg-white">
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">
                        {chapter.number}차시
                      </span>
                      <h4 className="text-sm sm:text-base font-semibold text-[#0F172A]">
                        {chapter.title}
                      </h4>
                    </div>
                    <span className="text-xs text-[#64748B] font-mono whitespace-nowrap shrink-0 tabular-nums">
                      {chapter.durationMinutes}분
                    </span>
                  </div>
                  <p className="mt-2 text-xs sm:text-sm text-[#475569] leading-relaxed">
                    {chapter.summary}
                  </p>
                  <p className="mt-2 text-xs text-[#64748B] font-mono">관련 조항: {chapter.legalNote}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Instructor info */}
          <div className="pt-2">
            <h3 className="text-base font-bold text-[#0F172A] mb-2">담당 전문강사</h3>
            <p className="text-sm font-semibold text-[#0F172A]">
              {course.instructor.name}{' '}
              <span className="font-normal text-[#64748B]">· {course.instructor.role}</span>
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#475569]">{course.instructor.credentials}</p>
          </div>
        </div>

        {/* Sticky footer action bar */}
        <div className="px-6 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="block text-xs text-[#64748B]">1인 수강료 (10인 이상 단체 할인 적용)</span>
            <span className="text-xl font-bold text-[#0F172A] tabular-nums">
              {formatKRW(course.pricePerPerson)}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onToggleCart(course.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                isInCart
                  ? 'bg-white text-[#0F172A] border-[#0F172A]'
                  : 'bg-white text-[#334155] border-[#CBD5E1] hover:border-[#94A3B8]'
              }`}
            >
              {isInCart ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>수강함에 담김</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>수강함 담기</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onProceedEnrollment(course.id)}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              바로 수강신청
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
