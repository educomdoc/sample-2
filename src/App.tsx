import { ArrowRight, ChevronDown, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ComplianceFinder } from './components/ComplianceFinder';
import { CourseCard } from './components/CourseCard';
import { CourseDetailModal } from './components/CourseDetailModal';
import { EnrollmentModal } from './components/EnrollmentModal';
import { Header } from './components/Header';
import { MyClassroom } from './components/MyClassroom';
import { STATUTORY_COURSES } from './data/courses';
import type {
  CourseCategory,
  CourseProgress,
  EnrollmentApplication,
  StatutoryCourse,
} from './types/course';
import {
  formatKRW,
  loadCartIds,
  loadEnrollments,
  loadProgressMap,
  saveCartIds,
  saveEnrollments,
  saveProgressMap,
} from './utils/storage';

type SortOption = 'popular' | 'hours' | 'price';

const HERO_IMAGE = '/src/assets/images/hero_statutory_education_1798008701345.jpg';

const FAQ_ITEMS = [
  {
    q: '온라인 수강만으로 법정의무교육 이수가 공식 인정되나요?',
    a: '네, 남녀고용평등법, 개인정보 보호법, 장애인고용촉진법, 산업안전보건법, 근로자퇴직급여 보장법 모두 원격(인터넷) 교육을 적법한 교육 방식으로 인정합니다. 전 차시 진도 이수와 평가 통과 후 발급되는 수료증을 3년간 보관하시면 됩니다.',
  },
  {
    q: '10인 이상 기업 단체 신청 시 수강생 계정은 어떻게 발급되나요?',
    a: '단체 수강신청 완료 후 교육 담당자 이메일로 일괄 등록용 엑셀 양식과 관리자 대시보드 안내가 발송됩니다. 직원별 수강 현황 확인과 전체 수료증·교육일지 일괄 다운로드가 가능합니다.',
  },
  {
    q: '수강료 결제 후 전자세금계산서 발행과 사업주 지출 증빙이 가능한가요?',
    a: '법인카드 결제 시 카드 매출전표가 즉시 발행되며, 계좌이체 또는 후불 정산 선택 시 입력하신 사업자등록번호로 전자세금계산서를 발행해 드립니다.',
  },
  {
    q: '모바일(스마트폰)과 PC에서 이어서 수강할 수 있나요?',
    a: '네, PC와 모바일 웹 브라우저에서 실시간으로 진도가 연동되어 외근·현장 근무자도 편리하게 수강하고 평가를 완료할 수 있습니다.',
  },
];

export default function App() {
  const [activeView, setActiveView] = useState<'portal' | 'classroom'>('portal');
  const [cartIds, setCartIds] = useState<string[]>(() => loadCartIds());
  const [enrollments, setEnrollments] = useState<EnrollmentApplication[]>(() => loadEnrollments());
  const [progressMap, setProgressMap] = useState<Record<string, CourseProgress>>(() =>
    loadProgressMap(),
  );

  const [selectedCategory, setSelectedCategory] = useState<CourseCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [inspectedCourse, setInspectedCourse] = useState<StatutoryCourse | null>(null);
  const [enrollmentOpen, setEnrollmentOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveCartIds(cartIds);
  }, [cartIds]);

  useEffect(() => {
    saveEnrollments(enrollments);
  }, [enrollments]);

  useEffect(() => {
    saveProgressMap(progressMap);
  }, [progressMap]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const enrolledCourseIdSet = useMemo(() => {
    const set = new Set<string>();
    for (const app of enrollments) {
      if (app.status !== '신청 취소') {
        app.courseIds.forEach((id) => set.add(id));
      }
    }
    return set;
  }, [enrollments]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = STATUTORY_COURSES.filter((course) => {
      const matchCat = selectedCategory === 'all' || course.category === selectedCategory;
      const matchSearch =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.subtitle.toLowerCase().includes(q) ||
        course.legalBasis.toLowerCase().includes(q) ||
        course.categoryLabel.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'hours') return a.durationHours - b.durationHours;
      if (sortBy === 'price') return a.pricePerPerson - b.pricePerPerson;
      return a.popularityRank - b.popularityRank;
    });
  }, [selectedCategory, searchQuery, sortBy]);

  const cartTotalPerPerson = useMemo(() => {
    return STATUTORY_COURSES.filter((c) => cartIds.includes(c.id)).reduce(
      (sum, c) => sum + c.pricePerPerson,
      0,
    );
  }, [cartIds]);

  const handleToggleCart = (courseId: string) => {
    const course = STATUTORY_COURSES.find((c) => c.id === courseId);
    setCartIds((prev) => {
      if (prev.includes(courseId)) {
        if (course) showToast(`"${course.title}" 과정을 수강신청함에서 제외했습니다.`);
        return prev.filter((id) => id !== courseId);
      }
      if (course) showToast(`"${course.title}" 과정을 수강신청함에 담았습니다.`);
      return [...prev, courseId];
    });
  };

  const handleBulkAddToCart = (courseIds: string[]) => {
    setCartIds((prev) => {
      const merged = new Set([...prev, ...courseIds]);
      return Array.from(merged);
    });
    showToast(`진단된 필수 법정교육 ${courseIds.length}개 과정을 수강신청함에 담았습니다.`);
  };

  const handleProceedEnrollmentFromDetail = (courseId: string) => {
    setCartIds((prev) => (prev.includes(courseId) ? prev : [...prev, courseId]));
    setInspectedCourse(null);
    setEnrollmentOpen(true);
  };

  const handleSubmitApplication = (application: EnrollmentApplication) => {
    setEnrollments((prev) => [application, ...prev]);
    setCartIds([]);
  };

  const handleUpdateProgress = (courseId: string, next: CourseProgress) => {
    setProgressMap((prev) => ({ ...prev, [courseId]: next }));
  };

  const handleCancelApplication = (applicationId: string) => {
    setEnrollments((prev) =>
      prev.map((item) =>
        item.id === applicationId ? { ...item, status: '신청 취소' } : item,
      ),
    );
    showToast(`접수번호 ${applicationId} 수강신청이 취소되었습니다.`);
  };

  const handleNavigateSection = (sectionId: string) => {
    setActiveView('portal');
    window.setTimeout(() => {
      if (sectionId === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 30);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header
        activeView={activeView}
        cartCount={cartIds.length}
        enrolledCount={enrolledCourseIdSet.size}
        onNavigateSection={handleNavigateSection}
        onOpenClassroom={() => {
          setActiveView('classroom');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenEnrollment={() => setEnrollmentOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'classroom' ? (
          <MyClassroom
            enrollments={enrollments}
            progressMap={progressMap}
            onUpdateProgress={handleUpdateProgress}
            onCancelApplication={handleCancelApplication}
            onBackToCatalog={() => handleNavigateSection('catalog')}
            onOpenEnrollment={() => setEnrollmentOpen(true)}
          />
        ) : (
          <>
            {/* Hero Section: Balanced 2-column split + full-width institutional fact strip */}
            <section className="bg-white border-b border-[#E2E8F0]">
              <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 pb-12 lg:pt-16 lg:pb-16">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                  <div className="lg:col-span-6 flex flex-col justify-center">
                    <p className="text-xs sm:text-sm font-semibold text-[#1D4ED8]">
                      2026년 개정 법령 반영 · 원격 법정의무교육 전문 포털
                    </p>
                    <h1 className="mt-3 text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#0F172A] leading-[1.2] [text-wrap:balance]">
                      전 직원 법정의무교육, 온라인 수강신청부터 수료증 발급까지 한 번에
                    </h1>
                    <p className="mt-5 text-base text-[#475569] leading-relaxed max-w-xl">
                      직장 내 성희롱 예방, 개인정보보호, 장애인 인식개선, 산업안전보건, 퇴직연금
                      교육까지 사업장 필수 법정교육을 PC·모바일로 간편하게 신청하고 수료 증빙을
                      완벽히 관리하세요.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setEnrollmentOpen(true)}
                        className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
                      >
                        <span>
                          {cartIds.length > 0
                            ? `선택 과정(${cartIds.length}) 바로 수강신청`
                            : '법정교육 수강신청하기'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleNavigateSection('compliance-finder')}
                        className="px-5 py-3 text-sm font-semibold text-[#334155] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        우리 사업장 의무대상 진단
                      </button>
                    </div>
                  </div>

                  {/* Hero architectural visual */}
                  <div className="lg:col-span-6">
                    <div className="relative h-64 sm:h-80 lg:h-full min-h-[320px] rounded-2xl overflow-hidden bg-[#0F172A] border border-[#E2E8F0]">
                      {!heroImgFailed ? (
                        <img
                          src={HERO_IMAGE}
                          alt="바른법정교육원 원격 온라인 법정의무교육 학습 환경"
                          referrerPolicy="no-referrer"
                          onError={() => setHeroImgFailed(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col justify-between p-8 text-white bg-gradient-to-br from-[#0F172A] to-[#1E3A8A]">
                          <span className="font-mono text-xs text-blue-200">
                            K-STATUTORY COMPLIANCE LMS
                          </span>
                          <p className="text-2xl font-bold leading-snug">
                            2026년 5대 법정의무교육
                            <br />
                            원격 수강 및 수료증 즉시 발급
                          </p>
                        </div>
                      )}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-6 text-white">
                        <p className="text-xs font-mono text-slate-200">
                          개인 수강 · 기업 단체 최대 30% 할인
                        </p>
                        <p className="mt-1 text-sm font-semibold">
                          전 차시 온라인 학습 후 법정 보관용(3년) PDF 수료증 즉시 출력
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Full-width 4-column institutional proof strip */}
                <div className="mt-12 pt-8 border-t border-[#E2E8F0] grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                  <div>
                    <p className="text-xs text-[#64748B]">법정 필수 커리큘럼</p>
                    <p className="mt-1 text-xl sm:text-2xl font-bold text-[#0F172A] tabular-nums">
                      6개 핵심 과정
                    </p>
                    <p className="mt-0.5 text-xs text-[#475569]">5대 법정교육 + 신고의무자 통합</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">기업 단체 수강 할인</p>
                    <p className="mt-1 text-xl sm:text-2xl font-bold text-[#0F172A] tabular-nums">
                      최대 30% 감면
                    </p>
                    <p className="mt-0.5 text-xs text-[#475569]">10인·30인·50인 이상 자동 적용</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">수료 증빙 발급</p>
                    <p className="mt-1 text-xl sm:text-2xl font-bold text-[#0F172A] tabular-nums">
                      수료 즉시 발급
                    </p>
                    <p className="mt-0.5 text-xs text-[#475569]">법정 3년 보관용 수료증 인쇄·저장</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">미이수 과태료 예방</p>
                    <p className="mt-1 text-xl sm:text-2xl font-bold text-[#0F172A] tabular-nums">
                      최대 1,000만 원+
                    </p>
                    <p className="mt-0.5 text-xs text-[#475569]">연간 이수 주기 및 법령 기준 준수</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Interactive Statutory Compliance Finder */}
            <ComplianceFinder
              cartIds={cartIds}
              onBulkAddToCart={handleBulkAddToCart}
              onInspectCourse={(courseId) => {
                const found = STATUTORY_COURSES.find((c) => c.id === courseId);
                if (found) setInspectedCourse(found);
              }}
            />

            {/* Course Catalog Section */}
            <section id="catalog" className="py-16 sm:py-20">
              <div className="max-w-7xl mx-auto px-5 sm:px-8">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
                  <div>
                    <p className="text-xs font-semibold text-[#1D4ED8] mb-2">
                      2026 인터넷 강의 수강신청
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                      법정의무교육 전체 과정 안내
                    </h2>
                    <p className="mt-2 text-sm text-[#475569]">
                      필요한 과정을 수강함에 담은 뒤 개인 또는 기업 단체로 한 번에 신청하실 수 있습니다.
                    </p>
                  </div>

                  {/* Live Cart Summary Inline Action */}
                  {cartIds.length > 0 && (
                    <div className="flex items-center gap-4 bg-white border border-[#E2E8F0] rounded-xl px-4 py-3 shrink-0">
                      <div className="text-xs">
                        <span className="text-[#64748B]">수강함 {cartIds.length}개 과정</span>
                        <p className="text-sm font-bold text-[#0F172A] tabular-nums">
                          1인 합계 {formatKRW(cartTotalPerPerson)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEnrollmentOpen(true)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        신청서 작성
                      </button>
                    </div>
                  )}
                </div>

                {/* Filter Tabs, Search & Sort Controls */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#E2E8F0]">
                  <div
                    role="tablist"
                    aria-label="교육과정 분류"
                    className="flex items-center gap-1 p-1 bg-[#E2E8F0]/60 rounded-lg overflow-x-auto"
                  >
                    {(
                      [
                        { id: 'all', label: '전체 과정 (6)' },
                        { id: 'core5', label: '5대 법정의무교육' },
                        { id: 'safety', label: '산업안전·보건' },
                        { id: 'specialized', label: '직군별 특수교육' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={selectedCategory === tab.id}
                        onClick={() => setSelectedCategory(tab.id)}
                        className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          selectedCategory === tab.id
                            ? 'bg-white text-[#0F172A] shadow-sm font-semibold'
                            : 'text-[#475569] hover:text-[#0F172A]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div className="relative flex-1 md:w-60">
                      <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="과정명·관련 법령 검색"
                        aria-label="교육과정 검색"
                        className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                      />
                    </div>
                    <select
                      aria-label="정렬 기준"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] cursor-pointer"
                    >
                      <option value="popular">기본 인기순</option>
                      <option value="hours">교육시간 짧은순</option>
                      <option value="price">수강료 낮은순</option>
                    </select>
                  </div>
                </div>

                {/* Course Grid */}
                {filteredCourses.length === 0 ? (
                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-12 text-center">
                    <p className="text-base font-semibold text-[#0F172A]">
                      검색 조건에 맞는 법정교육 과정이 없습니다.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('all');
                        setSearchQuery('');
                      }}
                      className="mt-4 px-4 py-2 text-sm font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      전체 과정 다시 보기
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredCourses.map((course) => (
                      <CourseCard
                        key={course.id}
                        course={course}
                        isInCart={cartIds.includes(course.id)}
                        isEnrolled={enrolledCourseIdSet.has(course.id)}
                        onToggleCart={handleToggleCart}
                        onInspect={(c) => setInspectedCourse(c)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* 4-Step Process Section */}
            <section id="process" className="py-16 sm:py-20 bg-white border-t border-[#E2E8F0]">
              <div className="max-w-7xl mx-auto px-5 sm:px-8">
                <div className="max-w-2xl mb-12">
                  <p className="text-xs font-semibold text-[#1D4ED8] mb-2">간편 원격훈련 절차</p>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                    수강신청부터 수료증 발급까지 4단계
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  {[
                    {
                      step: '01',
                      title: '과정 선택 및 수강신청',
                      desc: '사업장 의무대상 진단 후 개인 또는 기업 단체(10인 이상 할인) 신청서를 접수합니다.',
                    },
                    {
                      step: '02',
                      title: '강의실 즉시 배정',
                      desc: '접수 완료와 동시에 나의 강의실이 열리며 PC와 모바일 어디서나 수강을 시작할 수 있습니다.',
                    },
                    {
                      step: '03',
                      title: '온라인 학습 및 평가',
                      desc: '차시별 법령 실무 강의를 이수하고 간단한 이해도 평가(60점 이상)를 통과합니다.',
                    },
                    {
                      step: '04',
                      title: '수료증·증빙 즉시 발급',
                      desc: '수료 즉시 법정 3년 보관용 수료증 PDF를 출력하고 사업장 교육일지에 첨부합니다.',
                    },
                  ].map((item) => (
                    <div key={item.step} className="pt-5 border-t border-[#CBD5E1]">
                      <span className="font-mono text-sm font-semibold text-[#1D4ED8]">
                        {item.step}.
                      </span>
                      <h3 className="mt-2.5 text-base font-bold text-[#0F172A]">{item.title}</h3>
                      <p className="mt-2 text-sm text-[#475569] leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>

                {/* FAQ Section */}
                <div className="mt-16 pt-16 border-t border-[#E2E8F0] grid grid-cols-1 lg:grid-cols-12 gap-10">
                  <div className="lg:col-span-4">
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A]">
                      자주 묻는 질문
                    </h2>
                    <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                      법정의무교육 인정 기준, 기업 단체 할인 및 세금계산서 발급 관련 주요 안내입니다.
                    </p>
                    <button
                      type="button"
                      onClick={() => setEnrollmentOpen(true)}
                      className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg transition-colors cursor-pointer"
                    >
                      <span>단체·개인 수강신청 시작</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="lg:col-span-8 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
                    {FAQ_ITEMS.map((item, idx) => {
                      const isOpen = openFaqIndex === idx;
                      return (
                        <div key={item.q}>
                          <button
                            type="button"
                            onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                            aria-expanded={isOpen}
                            className="w-full py-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                          >
                            <span className="text-sm sm:text-base font-semibold text-[#0F172A]">
                              {item.q}
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform duration-200 ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                          {isOpen && (
                            <p className="pb-5 text-sm text-[#475569] leading-relaxed pr-8">
                              {item.a}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Quiet Institutional Footer */}
      <footer className="bg-white border-t border-[#E2E8F0] py-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="text-base font-bold text-[#0F172A]">바른법정교육원</p>
            <p className="mt-1.5 text-xs text-[#64748B] leading-relaxed">
              서울특별시 종로구 세종대로 175 법정교육빌딩 6층 · 대표전화 02-1544-2026 (평일 09:00~18:00)
              <br />
              사업자등록번호 211-88-40291 · 원격평생교육시설 신고 제2026-서울종로-0184호
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-[#475569]">
            <button
              type="button"
              onClick={() => handleNavigateSection('catalog')}
              className="hover:text-[#0F172A] cursor-pointer"
            >
              교육과정
            </button>
            <button
              type="button"
              onClick={() => handleNavigateSection('compliance-finder')}
              className="hover:text-[#0F172A] cursor-pointer"
            >
              의무대상 진단
            </button>
            <button
              type="button"
              onClick={() => setActiveView('classroom')}
              className="hover:text-[#0F172A] cursor-pointer"
            >
              나의 강의실
            </button>
            <span className="text-[#94A3B8]">© 2026 바른법정교육원</span>
          </div>
        </div>
      </footer>

      {/* Course Detail Modal */}
      <CourseDetailModal
        course={inspectedCourse}
        isInCart={inspectedCourse ? cartIds.includes(inspectedCourse.id) : false}
        onClose={() => setInspectedCourse(null)}
        onToggleCart={handleToggleCart}
        onProceedEnrollment={handleProceedEnrollmentFromDetail}
      />

      {/* Enrollment Sheet Modal */}
      <EnrollmentModal
        isOpen={enrollmentOpen}
        cartIds={cartIds}
        onClose={() => setEnrollmentOpen(false)}
        onToggleCart={handleToggleCart}
        onSubmitSuccess={handleSubmitApplication}
        onGoToClassroom={() => {
          setActiveView('classroom');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Subtle Bottom-Right Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#0F172A] text-white text-xs sm:text-sm font-medium px-4 py-3 rounded-lg shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
