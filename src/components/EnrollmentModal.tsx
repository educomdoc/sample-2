import { Building2, CheckCircle2, Trash2, User, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { STATUTORY_COURSES } from '../data/courses';
import type { ApplicantType, EnrollmentApplication } from '../types/course';
import {
  formatBusinessNumber,
  formatKRW,
  formatPhoneNumber,
  generateEnrollmentId,
  getBulkDiscountRate,
  getTodayIsoDate,
} from '../utils/storage';

interface EnrollmentModalProps {
  isOpen: boolean;
  cartIds: string[];
  onClose: () => void;
  onToggleCart: (courseId: string) => void;
  onSubmitSuccess: (application: EnrollmentApplication) => void;
  onGoToClassroom: () => void;
}

export function EnrollmentModal({
  isOpen,
  cartIds,
  onClose,
  onToggleCart,
  onSubmitSuccess,
  onGoToClassroom,
}: EnrollmentModalProps) {
  const [applicantType, setApplicantType] = useState<ApplicantType>('corporate');
  const [learnerCount, setLearnerCount] = useState<number>(10);
  const [applicantName, setApplicantName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [startDate, setStartDate] = useState(getTodayIsoDate());
  const [companyName, setCompanyName] = useState('');
  const [businessNumber, setBusinessNumber] = useState('');
  const [needsTaxInvoice, setNeedsTaxInvoice] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'transfer' | 'corporate_bill'>('card');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [completedApp, setCompletedApp] = useState<EnrollmentApplication | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setCompletedApp(null);
      setErrors({});
    }
  }, [isOpen]);

  const effectiveLearnerCount = applicantType === 'individual' ? 1 : Math.max(1, learnerCount);

  const selectedCourses = useMemo(
    () => STATUTORY_COURSES.filter((c) => cartIds.includes(c.id)),
    [cartIds],
  );

  const perPersonSum = useMemo(
    () => selectedCourses.reduce((acc, c) => acc + c.pricePerPerson, 0),
    [selectedCourses],
  );

  const subtotal = perPersonSum * effectiveLearnerCount;
  const discountRate = applicantType === 'corporate' ? getBulkDiscountRate(effectiveLearnerCount) : 0;
  const discountAmount = Math.round(subtotal * discountRate);
  const totalAmount = subtotal - discountAmount;

  if (!isOpen) return null;

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (selectedCourses.length === 0) {
      nextErrors.courses = '수강신청할 법정교육 과정을 1개 이상 선택해 주세요.';
    }
    if (!applicantName.trim()) {
      nextErrors.applicantName =
        applicantType === 'corporate' ? '교육 담당자 성명을 입력해 주세요.' : '수강생 성명을 입력해 주세요.';
    }
    if (phone.replace(/\D/g, '').length < 10) {
      nextErrors.phone = '유효한 휴대전화 번호를 입력해 주세요. (예: 010-1234-5678)';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = '수료증 및 안내 메일을 받을 정확한 이메일 주소를 입력해 주세요.';
    }
    if (!startDate) {
      nextErrors.startDate = '희망 수강 시작일을 선택해 주세요.';
    }
    if (applicantType === 'corporate') {
      if (!companyName.trim()) {
        nextErrors.companyName = '사업장(기업·기관)명을 입력해 주세요.';
      }
      if (businessNumber.replace(/\D/g, '').length !== 10) {
        nextErrors.businessNumber = '사업자등록번호 10자리를 정확히 입력해 주세요.';
      }
      if (learnerCount < 1 || learnerCount > 5000) {
        nextErrors.learnerCount = '수강 인원은 1명 이상 5,000명 이하로 입력해 주세요.';
      }
    }
    if (!agreedTerms) {
      nextErrors.agreedTerms = '개인정보 수집·이용 및 수강 규정에 동의해 주세요.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const application: EnrollmentApplication = {
      id: generateEnrollmentId(),
      createdAt: new Date().toISOString(),
      applicantType,
      courseIds: selectedCourses.map((c) => c.id),
      learnerCount: effectiveLearnerCount,
      applicantName: applicantName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      startDate,
      companyName: applicantType === 'corporate' ? companyName.trim() : undefined,
      businessNumber: applicantType === 'corporate' ? businessNumber.trim() : undefined,
      needsTaxInvoice: applicantType === 'corporate' ? needsTaxInvoice : false,
      paymentMethod,
      subtotal,
      discountRate,
      totalAmount,
      status: paymentMethod === 'transfer' ? '입금 확인 중' : '수강 가능',
    };

    onSubmitSuccess(application);
    setCompletedApp(application);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enrollment-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] bg-white border border-[#E2E8F0] rounded-2xl shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E2E8F0] flex items-center justify-between gap-4">
          <div>
            <h2
              id="enrollment-modal-title"
              className="text-xl font-bold tracking-tight text-[#0F172A]"
            >
              {completedApp ? '수강신청이 완료되었습니다' : '법정의무교육 온라인 수강신청'}
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              {completedApp
                ? '접수 완료 즉시 나의 강의실에서 온라인 수강 및 수료증 발급을 진행할 수 있습니다.'
                : '개인 수강 또는 기업·기관 단체 수강을 선택하고 신청 정보를 입력해 주세요.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="수강신청 창 닫기"
            className="p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {completedApp ? (
          <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-6 h-6 text-[#047857] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-mono text-[#047857] font-semibold">
                    접수번호 {completedApp.id} · {completedApp.status}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[#0F172A]">
                    {completedApp.applicantType === 'corporate'
                      ? `${completedApp.companyName} (${completedApp.learnerCount}명 단체)`
                      : `${completedApp.applicantName} 님 (개인 수강)`}
                  </h3>
                  <p className="mt-1 text-sm text-[#475569]">
                    안내 메일 및 수강 계정이 <span className="font-medium text-[#0F172A]">{completedApp.email}</span>로 준비되었습니다.
                  </p>
                </div>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <span className="block text-xs text-[#64748B]">최종 결제(정산) 예정액</span>
                <span className="text-xl font-bold text-[#0F172A] tabular-nums">
                  {formatKRW(completedApp.totalAmount)}
                </span>
              </div>
            </div>

            <div className="border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
              <div className="px-5 py-3.5 bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                신청 완료 과정 ({completedApp.courseIds.length}개 과정)
              </div>
              {completedApp.courseIds.map((cid) => {
                const course = STATUTORY_COURSES.find((c) => c.id === cid);
                if (!course) return null;
                return (
                  <div
                    key={cid}
                    className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-[#0F172A]">{course.title}</span>
                      <span className="ml-2 text-xs text-[#64748B]">
                        {course.legalBasis} · {course.hoursLabel}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-[#047857] shrink-0">강의실 개설됨</span>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-semibold text-[#334155] bg-white border border-[#CBD5E1] hover:border-[#94A3B8] rounded-lg transition-colors cursor-pointer"
              >
                교육과정 더 보기
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToClassroom();
                }}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
              >
                나의 강의실 바로 입장하기
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
            <div className="p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left column: Form inputs */}
              <div className="lg:col-span-7 space-y-6">
                {/* Applicant Type Segmented Control */}
                <div>
                  <span className="block text-sm font-semibold text-[#0F172A] mb-2.5">
                    신청 유형 선택
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F1F5F9] rounded-xl">
                    <button
                      type="button"
                      onClick={() => setApplicantType('corporate')}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        applicantType === 'corporate'
                          ? 'bg-white text-[#0F172A] shadow-sm'
                          : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      <Building2 className="w-4 h-4" />
                      <span>기업·기관 단체신청</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setApplicantType('individual')}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        applicantType === 'individual'
                          ? 'bg-white text-[#0F172A] shadow-sm'
                          : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      <User className="w-4 h-4" />
                      <span>개인 수강신청</span>
                    </button>
                  </div>
                </div>

                {/* Corporate fields */}
                {applicantType === 'corporate' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E2E8F0]">
                    <div>
                      <label
                        htmlFor="enroll-company"
                        className="block text-xs font-semibold text-[#334155] mb-1.5"
                      >
                        사업장(기업·기관)명 <span className="text-[#DC2626]">*</span>
                      </label>
                      <input
                        id="enroll-company"
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="(주)한국테크놀로지"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                      />
                      {errors.companyName && (
                        <p className="mt-1 text-xs text-[#DC2626]">{errors.companyName}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="enroll-bizno"
                        className="block text-xs font-semibold text-[#334155] mb-1.5"
                      >
                        사업자등록번호 <span className="text-[#DC2626]">*</span>
                      </label>
                      <input
                        id="enroll-bizno"
                        type="text"
                        inputMode="numeric"
                        value={businessNumber}
                        onChange={(e) => setBusinessNumber(formatBusinessNumber(e.target.value))}
                        placeholder="123-45-67890"
                        className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                      />
                      {errors.businessNumber && (
                        <p className="mt-1 text-xs text-[#DC2626]">{errors.businessNumber}</p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="enroll-learners"
                          className="text-xs font-semibold text-[#334155]"
                        >
                          단체 수강 인원수 <span className="text-[#DC2626]">*</span>
                        </label>
                        <span className="text-xs text-[#1D4ED8] font-medium tabular-nums">
                          10인 이상 10% · 30인 이상 20% · 50인 이상 30% 할인
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          id="enroll-learners"
                          type="number"
                          min={1}
                          max={5000}
                          value={learnerCount}
                          onChange={(e) => setLearnerCount(Math.max(1, Number(e.target.value) || 1))}
                          className="w-32 px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                        />
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {[5, 10, 30, 50, 100].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setLearnerCount(preset)}
                              className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors tabular-nums cursor-pointer ${
                                learnerCount === preset
                                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                                  : 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1] hover:border-[#94A3B8]'
                              }`}
                            >
                              {preset}명
                            </button>
                          ))}
                        </div>
                      </div>
                      {errors.learnerCount && (
                        <p className="mt-1 text-xs text-[#DC2626]">{errors.learnerCount}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Applicant contact fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E2E8F0]">
                  <div>
                    <label
                      htmlFor="enroll-name"
                      className="block text-xs font-semibold text-[#334155] mb-1.5"
                    >
                      {applicantType === 'corporate' ? '교육 담당자 성명' : '수강생 성명'}{' '}
                      <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      id="enroll-name"
                      type="text"
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="홍길동"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                    />
                    {errors.applicantName && (
                      <p className="mt-1 text-xs text-[#DC2626]">{errors.applicantName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="enroll-phone"
                      className="block text-xs font-semibold text-[#334155] mb-1.5"
                    >
                      휴대전화 번호 <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      id="enroll-phone"
                      type="tel"
                      inputMode="tel"
                      value={phone}
                      onChange={(e) => setPhone(formatPhoneNumber(e.target.value))}
                      placeholder="010-1234-5678"
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                    />
                    {errors.phone && <p className="mt-1 text-xs text-[#DC2626]">{errors.phone}</p>}
                  </div>

                  <div>
                    <label
                      htmlFor="enroll-email"
                      className="block text-xs font-semibold text-[#334155] mb-1.5"
                    >
                      이메일 주소 <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      id="enroll-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="hr@company.co.kr"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                    />
                    {errors.email && <p className="mt-1 text-xs text-[#DC2626]">{errors.email}</p>}
                  </div>

                  <div>
                    <label
                      htmlFor="enroll-date"
                      className="block text-xs font-semibold text-[#334155] mb-1.5"
                    >
                      희망 수강 시작일 <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      id="enroll-date"
                      type="date"
                      value={startDate}
                      min={getTodayIsoDate()}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                    />
                    {errors.startDate && (
                      <p className="mt-1 text-xs text-[#DC2626]">{errors.startDate}</p>
                    )}
                  </div>
                </div>

                {/* Payment Method */}
                <div className="pt-2 border-t border-[#E2E8F0]">
                  <span className="block text-xs font-semibold text-[#334155] mb-2">
                    결제 및 정산 방식
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'card', label: '신용·법인카드' },
                        { id: 'transfer', label: '실시간 계좌이체' },
                        { id: 'corporate_bill', label: '전자세금계산서 후불' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`px-3 py-2.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                          paymentMethod === m.id
                            ? 'bg-[#0F172A] text-white border-[#0F172A]'
                            : 'bg-white text-[#334155] border-[#CBD5E1] hover:border-[#94A3B8]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  {applicantType === 'corporate' && (
                    <label className="mt-3 flex items-center gap-2.5 text-xs text-[#475569] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={needsTaxInvoice}
                        onChange={(e) => setNeedsTaxInvoice(e.target.checked)}
                        className="w-4 h-4 rounded border-[#CBD5E1] text-[#1D4ED8] focus:ring-[#1D4ED8]"
                      />
                      <span>
                        전자세금계산서 및 교육 실시 결과보고서(수료자 명단 포함) 일괄 발급 요청
                      </span>
                    </label>
                  )}
                </div>

                {/* Agreement */}
                <div className="pt-2 border-t border-[#E2E8F0]">
                  <label className="flex items-start gap-2.5 text-xs text-[#334155] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreedTerms}
                      onChange={(e) => setAgreedTerms(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#CBD5E1] text-[#1D4ED8] focus:ring-[#1D4ED8]"
                    />
                    <span className="leading-relaxed">
                      수강신청 및 법정교육 수료증 발급을 위한 개인정보 수집·이용(성명, 연락처,
                      이메일, 소속기관 정보) 및 원격훈련 수강 규정에 동의합니다. (필수)
                    </span>
                  </label>
                  {errors.agreedTerms && (
                    <p className="mt-1.5 text-xs text-[#DC2626]">{errors.agreedTerms}</p>
                  )}
                </div>
              </div>

              {/* Right column: Selected courses & live tuition summary */}
              <div className="lg:col-span-5 flex flex-col bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                  <h3 className="text-sm font-bold text-[#0F172A]">
                    선택한 교육과정 ({selectedCourses.length})
                  </h3>
                  <span className="text-xs text-[#64748B] tabular-nums">
                    {effectiveLearnerCount}명 기준
                  </span>
                </div>

                {errors.courses && (
                  <p className="mt-3 text-xs font-medium text-[#DC2626]">{errors.courses}</p>
                )}

                <div className="mt-3 space-y-2.5 flex-1">
                  {selectedCourses.length === 0 ? (
                    <div className="py-6 text-center space-y-3">
                      <p className="text-sm text-[#64748B]">담긴 법정교육 과정이 없습니다.</p>
                      <div className="flex flex-wrap justify-center gap-1.5">
                        {STATUTORY_COURSES.slice(0, 3).map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => onToggleCart(c.id)}
                            className="px-2.5 py-1.5 text-xs font-medium bg-white border border-[#CBD5E1] hover:border-[#1D4ED8] text-[#334155] rounded-md cursor-pointer"
                          >
                            + {c.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    selectedCourses.map((course) => (
                      <div
                        key={course.id}
                        className="flex items-start justify-between gap-3 py-2.5 border-b border-[#E2E8F0] last:border-b-0"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0F172A] truncate">
                            {course.title}
                          </p>
                          <p className="text-xs text-[#64748B] tabular-nums">
                            {formatKRW(course.pricePerPerson)} × {effectiveLearnerCount}명
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-sm font-semibold text-[#0F172A] tabular-nums">
                            {formatKRW(course.pricePerPerson * effectiveLearnerCount)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onToggleCart(course.id)}
                            aria-label={`${course.title} 삭제`}
                            className="p-1 text-[#94A3B8] hover:text-[#DC2626] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Add unselected courses quick toggle */}
                {selectedCourses.length < STATUTORY_COURSES.length && (
                  <div className="mt-4 pt-3 border-t border-[#E2E8F0]">
                    <p className="text-xs font-medium text-[#64748B] mb-2">과정 추가 선택</p>
                    <div className="flex flex-wrap gap-1.5">
                      {STATUTORY_COURSES.filter((c) => !cartIds.includes(c.id)).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => onToggleCart(c.id)}
                          className="px-2.5 py-1 text-xs font-medium text-[#334155] bg-white border border-[#CBD5E1] hover:border-[#1D4ED8] hover:text-[#1D4ED8] rounded-md transition-colors cursor-pointer"
                        >
                          + {c.title}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Cost breakdown */}
                <dl className="mt-5 pt-4 border-t border-[#CBD5E1] space-y-2 text-sm tabular-nums">
                  <div className="flex justify-between text-[#475569]">
                    <dt>수강료 합계</dt>
                    <dd>{formatKRW(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between text-[#047857]">
                    <dt>
                      단체 수강 할인{' '}
                      {discountRate > 0 ? `(${Math.round(discountRate * 100)}%)` : '(미적용)'}
                    </dt>
                    <dd>-{formatKRW(discountAmount)}</dd>
                  </div>
                  <div className="flex justify-between items-baseline pt-2.5 border-t border-[#E2E8F0] text-[#0F172A]">
                    <dt className="font-bold">최종 결제 금액</dt>
                    <dd className="text-xl font-bold text-[#1D4ED8]">{formatKRW(totalAmount)}</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Submit footer */}
            <div className="px-6 py-4 bg-white border-t border-[#E2E8F0] flex items-center justify-between gap-4">
              <p className="text-xs text-[#64748B] hidden sm:block">
                접수 완료 즉시 나의 강의실에서 학습과 수료증 발급을 시작할 수 있습니다.
              </p>
              <div className="flex items-center gap-2.5 ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-semibold text-[#475569] hover:text-[#0F172A] rounded-lg transition-colors cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {formatKRW(totalAmount)} 수강신청 완료하기
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
