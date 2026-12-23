import { BookOpen, Check, Plus } from 'lucide-react';
import { useState } from 'react';
import type { StatutoryCourse } from '../types/course';
import { formatKRW } from '../utils/storage';

interface CourseCardProps {
  course: StatutoryCourse;
  isInCart: boolean;
  isEnrolled: boolean;
  onToggleCart: (courseId: string) => void;
  onInspect: (course: StatutoryCourse) => void;
}

function EditorialCover({ course }: { course: StatutoryCourse }) {
  const isPension = course.editorialMotif === 'pension';

  return (
    <div
      className={`w-full h-full flex flex-col justify-between p-6 ${
        isPension ? 'bg-[#0F172A] text-white' : 'bg-[#1E293B] text-white'
      }`}
    >
      <div className="flex items-center justify-between text-xs text-slate-300 font-mono">
        <span>{course.code}</span>
        <span>{course.mandatoryCycle}</span>
      </div>

      <div className="my-4">
        <svg
          viewBox="0 0 120 44"
          className="w-28 h-10 text-blue-300/80 mb-3"
          fill="none"
          aria-hidden="true"
        >
          {isPension ? (
            <>
              <rect x="2" y="24" width="16" height="18" stroke="currentColor" strokeWidth="1.5" />
              <rect x="26" y="16" width="16" height="26" stroke="currentColor" strokeWidth="1.5" />
              <rect x="50" y="8" width="16" height="34" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M10 18L34 10L58 4L88 4"
                stroke="#93C5FD"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <circle cx="88" cy="4" r="3" fill="#93C5FD" />
            </>
          ) : (
            <>
              <path
                d="M22 4L38 10V21C38 30.5 31.2 37.8 22 41C12.8 37.8 6 30.5 6 21V10L22 4Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M16 21L20.5 25.5L29 16.5"
                stroke="#93C5FD"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <line x1="52" y1="15" x2="108" y2="15" stroke="currentColor" strokeWidth="1.2" opacity="0.55" />
              <line x1="52" y1="24" x2="94" y2="24" stroke="currentColor" strokeWidth="1.2" opacity="0.55" />
              <line x1="52" y1="33" x2="82" y2="33" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
            </>
          )}
        </svg>
        <p className="text-base font-semibold leading-snug tracking-tight text-white">
          {course.legalBasis}
        </p>
      </div>

      <p className="text-xs text-slate-300 truncate">{course.targetAudience}</p>
    </div>
  );
}

export function CourseCard({
  course,
  isInCart,
  isEnrolled,
  onToggleCart,
  onInspect,
}: CourseCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col hover:border-[#94A3B8] transition-colors">
      {/* Media / Editorial visual slot */}
      <button
        type="button"
        onClick={() => onInspect(course)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1F5F9] text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1D4ED8]"
      >
        {course.imageUrl && !imgFailed ? (
          <img
            src={course.imageUrl}
            alt={`${course.title} 과정 안내 이미지`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <EditorialCover course={course} />
        )}
      </button>

      {/* Card body */}
      <div className="p-6 flex flex-col flex-1">
        {/* Clean unboxed metadata row */}
        <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-[#64748B] tabular-nums">
          <span className="font-medium text-[#1D4ED8]">{course.categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{course.hoursLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{course.mandatoryCycle}</span>
        </div>

        <h3 className="mt-2.5 text-lg font-bold tracking-tight text-[#0F172A] leading-snug">
          <button
            type="button"
            onClick={() => onInspect(course)}
            className="text-left hover:text-[#1D4ED8] transition-colors cursor-pointer"
          >
            {course.title}
          </button>
        </h3>

        <p className="mt-2 text-sm text-[#475569] leading-relaxed line-clamp-2">
          {course.subtitle}
        </p>

        <dl className="mt-4 pt-4 border-t border-[#F1F5F9] space-y-1.5 text-xs">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[#64748B] shrink-0">관련 법령</dt>
            <dd className="text-[#334155] font-medium text-right truncate">{course.legalBasis}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[#64748B] shrink-0">담당 강사</dt>
            <dd className="text-[#334155] text-right truncate">{course.instructor.name}</dd>
          </div>
        </dl>

        {/* Bottom pricing & action row */}
        <div className="mt-auto pt-5 flex items-end justify-between gap-3 border-t border-[#E2E8F0]">
          <div>
            <span className="block text-xs text-[#64748B]">
              {isEnrolled ? '수강 등록 완료' : '1인 수강료'}
            </span>
            <span className="text-lg font-bold text-[#0F172A] tabular-nums">
              {formatKRW(course.pricePerPerson)}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onInspect(course)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#334155] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>상세</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleCart(course.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isInCart
                  ? 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
                  : 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
              }`}
            >
              {isInCart ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>담김</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>수강 담기</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
