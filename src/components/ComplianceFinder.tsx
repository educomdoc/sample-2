import { ArrowRight, Check } from 'lucide-react';
import { useMemo, useState } from 'react';
import { STATUTORY_COURSES } from '../data/courses';
import type { CompanySizeOption, IndustryOption } from '../types/course';
import { formatKRW } from '../utils/storage';

interface ComplianceFinderProps {
  cartIds: string[];
  onBulkAddToCart: (courseIds: string[]) => void;
  onInspectCourse: (courseId: string) => void;
}

export function ComplianceFinder({
  cartIds,
  onBulkAddToCart,
  onInspectCourse,
}: ComplianceFinderProps) {
  const [companySize, setCompanySize] = useState<CompanySizeOption>('5to49');
  const [industry, setIndustry] = useState<IndustryOption>('office');
  const [hasRetirementPension, setHasRetirementPension] = useState<boolean>(true);
  const [justAdded, setJustAdded] = useState(false);

  const recommendedIds = useMemo(() => {
    const ids: string[] = ['harassment-prevention', 'privacy-protection', 'disability-awareness'];

    if (companySize !== 'under5') {
      ids.push('industrial-safety');
    }
    if (hasRetirementPension) {
      ids.push('retirement-pension');
    }
    if (industry === 'welfare') {
      ids.push('child-welfare-reporting');
    }
    return ids;
  }, [companySize, industry, hasRetirementPension]);

  const recommendedCourses = useMemo(
    () => STATUTORY_COURSES.filter((c) => recommendedIds.includes(c.id)),
    [recommendedIds],
  );

  const totalPerPerson = useMemo(
    () => recommendedCourses.reduce((sum, c) => sum + c.pricePerPerson, 0),
    [recommendedCourses],
  );

  const totalHours = useMemo(
    () => recommendedCourses.reduce((sum, c) => sum + c.durationHours, 0),
    [recommendedCourses],
  );

  const allAlreadyInCart = recommendedIds.every((id) => cartIds.includes(id));

  const handleBulkAdd = () => {
    onBulkAddToCart(recommendedIds);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2400);
  };

  return (
    <section id="compliance-finder" className="py-16 sm:py-20 border-b border-[#E2E8F0] bg-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-[#1D4ED8] mb-2">사업장 맞춤형 의무교육 진단</p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] [text-wrap:balance]">
            우리 사업장에 꼭 필요한 법정의무교육을 확인하세요
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#475569] leading-relaxed">
            상시 근로자 수와 업종, 퇴직연금 도입 여부를 선택하면 올해 반드시 이수해야 할 필수 과정과 미이수 시 법정 과태료 기준을 즉시 정리해 드립니다.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left control column */}
          <div className="lg:col-span-5 space-y-6 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-6">
            <div>
              <span className="block text-sm font-semibold text-[#0F172A] mb-3">
                01. 상시 근로자 수
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { value: 'under5', label: '5인 미만' },
                    { value: '5to49', label: '5~49인' },
                    { value: '50plus', label: '50인 이상' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setCompanySize(item.value)}
                    className={`px-3 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      companySize === item.value
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-white text-[#334155] border-[#CBD5E1] hover:border-[#94A3B8]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-[#64748B]">
                {companySize === 'under5'
                  ? '5인 미만 사업장은 산업안전보건 정기교육 대상에서 제외되나, 성희롱·장애인·개인정보 교육은 필수입니다.'
                  : companySize === '50plus'
                    ? '50인 이상 사업장은 장애인 인식개선 교육 시 지정 교육기관 위탁 또는 자격 강사 강의가 의무입니다.'
                    : '5인 이상 사업장은 5대 법정의무교육 전 과정의 온라인 위탁 수강 및 수료증 보관이 권장됩니다.'}
              </p>
            </div>

            <div className="pt-4 border-t border-[#E2E8F0]">
              <span className="block text-sm font-semibold text-[#0F172A] mb-3">
                02. 주요 업종 구분
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(
                  [
                    { value: 'office', label: '사무·서비스업' },
                    { value: 'manufacturing', label: '제조·건설·현장' },
                    { value: 'welfare', label: '의료·보육·복지' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setIndustry(item.value)}
                    className={`px-3 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      industry === item.value
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-white text-[#334155] border-[#CBD5E1] hover:border-[#94A3B8]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#E2E8F0]">
              <span className="block text-sm font-semibold text-[#0F172A] mb-3">
                03. 퇴직연금(DB/DC) 도입 여부
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setHasRetirementPension(true)}
                  className={`px-3 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                    hasRetirementPension
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-white text-[#334155] border-[#CBD5E1] hover:border-[#94A3B8]'
                  }`}
                >
                  도입 사업장
                </button>
                <button
                  type="button"
                  onClick={() => setHasRetirementPension(false)}
                  className={`px-3 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                    !hasRetirementPension
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-white text-[#334155] border-[#CBD5E1] hover:border-[#94A3B8]'
                  }`}
                >
                  미도입 (퇴직금제)
                </button>
              </div>
            </div>
          </div>

          {/* Right result summary table */}
          <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <div className="px-6 py-5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4 bg-[#F8FAFC]">
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">
                  진단 결과: 필수 이수 대상 {recommendedCourses.length}개 과정
                </h3>
                <p className="text-xs text-[#475569] mt-1 tabular-nums">
                  총 학습시간 {totalHours}시간 · 1인 기준 수강료 합계 {formatKRW(totalPerPerson)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleBulkAdd}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {justAdded || allAlreadyInCart ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{justAdded ? '필수 과정 담김 완료' : '모두 수강신청함에 담김'}</span>
                  </>
                ) : (
                  <>
                    <span>필수 과정 일괄 담기</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            <div className="divide-y divide-[#E2E8F0]">
              {recommendedCourses.map((course, idx) => {
                const inCart = cartIds.includes(course.id);
                return (
                  <div
                    key={course.id}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8FAFC] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[#64748B] tabular-nums">
                        <span className="font-mono text-[#1D4ED8] font-medium">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{course.legalBasis}</span>
                        <span aria-hidden="true">·</span>
                        <span>{course.hoursLabel}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onInspectCourse(course.id)}
                        className="mt-1 text-left text-sm sm:text-base font-semibold text-[#0F172A] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                      >
                        {course.title}
                      </button>
                      <p className="mt-0.5 text-xs text-[#64748B]">{course.penaltySummary}</p>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                      <span className="text-sm font-semibold text-[#0F172A] tabular-nums">
                        {formatKRW(course.pricePerPerson)}
                      </span>
                      <span className="text-xs text-[#047857] font-medium">
                        {inCart ? '수강함 담김' : '필수 대상'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
