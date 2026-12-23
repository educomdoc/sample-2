import {
  ArrowLeft,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  FileText,
  Play,
  Printer,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { STATUTORY_COURSES } from '../data/courses';
import type { CourseProgress, EnrollmentApplication, StatutoryCourse } from '../types/course';
import { formatKRW, generateCertificateNo } from '../utils/storage';

interface MyClassroomProps {
  enrollments: EnrollmentApplication[];
  progressMap: Record<string, CourseProgress>;
  onUpdateProgress: (courseId: string, next: CourseProgress) => void;
  onCancelApplication: (applicationId: string) => void;
  onBackToCatalog: () => void;
  onOpenEnrollment: () => void;
}

export function MyClassroom({
  enrollments,
  progressMap,
  onUpdateProgress,
  onCancelApplication,
  onBackToCatalog,
  onOpenEnrollment,
}: MyClassroomProps) {
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState<number>(0);
  const [quizMode, setQuizMode] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [certificateCourseId, setCertificateCourseId] = useState<string | null>(null);

  const activeEnrollments = useMemo(
    () => enrollments.filter((e) => e.status !== '신청 취소'),
    [enrollments],
  );

  const enrolledCourseEntries = useMemo(() => {
    const map = new Map<
      string,
      { course: StatutoryCourse; application: EnrollmentApplication }
    >();
    for (const app of activeEnrollments) {
      for (const cid of app.courseIds) {
        if (!map.has(cid)) {
          const course = STATUTORY_COURSES.find((c) => c.id === cid);
          if (course) {
            map.set(cid, { course, application: app });
          }
        }
      }
    }
    return Array.from(map.values());
  }, [activeEnrollments]);

  const activeEntry = enrolledCourseEntries.find((e) => e.course.id === activeCourseId) ?? null;
  const certEntry = enrolledCourseEntries.find((e) => e.course.id === certificateCourseId) ?? null;

  const getProgress = (courseId: string): CourseProgress => {
    return (
      progressMap[courseId] ?? {
        courseId,
        completedChapterIds: [],
        quizScore: null,
        quizPassed: false,
        completedAt: null,
        certificateNo: null,
        lastStudiedAt: null,
      }
    );
  };

  const openPlayer = (courseId: string) => {
    setActiveCourseId(courseId);
    setActiveChapterIdx(0);
    setQuizMode(false);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const handleToggleChapterComplete = (course: StatutoryCourse, chapterId: string) => {
    const current = getProgress(course.id);
    const exists = current.completedChapterIds.includes(chapterId);
    const completedChapterIds = exists
      ? current.completedChapterIds.filter((id) => id !== chapterId)
      : [...current.completedChapterIds, chapterId];

    const allChaptersDone = course.chapters.every((ch) => completedChapterIds.includes(ch.id));
    const newlyCompleted = allChaptersDone && current.quizPassed;

    onUpdateProgress(course.id, {
      ...current,
      completedChapterIds,
      completedAt: newlyCompleted
        ? current.completedAt ?? new Date().toISOString()
        : current.completedAt,
      certificateNo: newlyCompleted
        ? current.certificateNo ?? generateCertificateNo(course.code)
        : current.certificateNo,
      lastStudiedAt: new Date().toISOString(),
    });
  };

  const handleGradeQuiz = (course: StatutoryCourse) => {
    const total = course.quiz.length;
    let correct = 0;
    for (const q of course.quiz) {
      if (quizAnswers[q.id] === q.correctIndex) {
        correct += 1;
      }
    }
    const score = Math.round((correct / total) * 100);
    const passed = score >= 60;
    const current = getProgress(course.id);
    const allChaptersDone = course.chapters.every((ch) =>
      current.completedChapterIds.includes(ch.id),
    );
    const completed = passed && allChaptersDone;

    onUpdateProgress(course.id, {
      ...current,
      quizScore: score,
      quizPassed: passed,
      completedAt: completed ? current.completedAt ?? new Date().toISOString() : current.completedAt,
      certificateNo: completed
        ? current.certificateNo ?? generateCertificateNo(course.code)
        : current.certificateNo,
      lastStudiedAt: new Date().toISOString(),
    });
    setQuizSubmitted(true);
  };

  // Interactive Lecture Player View
  if (activeEntry) {
    const { course } = activeEntry;
    const progress = getProgress(course.id);
    const currentChapter = course.chapters[activeChapterIdx] ?? course.chapters[0];
    const allChaptersCompleted = course.chapters.every((ch) =>
      progress.completedChapterIds.includes(ch.id),
    );
    const progressPercent = Math.round(
      (progress.completedChapterIds.length / course.chapters.length) * 100,
    );

    return (
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
          <div>
            <button
              type="button"
              onClick={() => setActiveCourseId(null)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>나의 강의실 목록으로 돌아가기</span>
            </button>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">{course.title}</h1>
            <p className="text-xs text-[#64748B] mt-1">
              {course.legalBasis} · {course.instructor.name} · 진도율{' '}
              <span className="font-mono font-semibold text-[#1D4ED8] tabular-nums">
                {progressPercent}%
              </span>
            </p>
          </div>

          {progress.certificateNo && (
            <button
              type="button"
              onClick={() => setCertificateCourseId(course.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#047857] hover:bg-[#065F46] rounded-lg transition-colors cursor-pointer"
            >
              <Award className="w-4 h-4" />
              <span>수료증 발급·인쇄</span>
            </button>
          )}
        </div>

        {/* Two-zone Educational Sandbox Layout */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main learning stage */}
          <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            {!quizMode ? (
              <div>
                {/* Lecture header bar */}
                <div className="bg-[#0F172A] text-white p-6 sm:p-8">
                  <div className="flex items-center justify-between text-xs text-slate-300 font-mono">
                    <span>
                      {currentChapter.number}차시 / 총 {course.chapters.length}차시
                    </span>
                    <span className="tabular-nums">권장 학습 {currentChapter.durationMinutes}분</span>
                  </div>
                  <h2 className="mt-3 text-xl sm:text-2xl font-bold tracking-tight leading-snug">
                    {currentChapter.title}
                  </h2>
                  <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                    {currentChapter.summary}
                  </p>
                </div>

                {/* Structured statutory study material */}
                <div className="p-6 sm:p-8 space-y-6">
                  <div>
                    <h3 className="text-sm font-bold text-[#0F172A] mb-3">핵심 법령 및 실무 학습 포인트</h3>
                    <ol className="space-y-3">
                      {currentChapter.keyPoints.map((point, idx) => (
                        <li
                          key={point}
                          className="flex items-start gap-3 text-sm text-[#334155] leading-relaxed"
                        >
                          <span className="font-mono text-xs font-semibold text-[#1D4ED8] mt-0.5 tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
                    <p className="text-xs font-semibold text-[#475569]">관련 법조문 근거</p>
                    <p className="mt-1 text-sm font-mono text-[#0F172A]">
                      {currentChapter.legalNote}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleChapterComplete(course, currentChapter.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                        progress.completedChapterIds.includes(currentChapter.id)
                          ? 'bg-[#047857] text-white hover:bg-[#065F46]'
                          : 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                      <span>
                        {progress.completedChapterIds.includes(currentChapter.id)
                          ? '이 차시 학습 완료됨'
                          : '이 차시 학습 완료 체크'}
                      </span>
                    </button>

                    <div className="flex items-center gap-2">
                      {activeChapterIdx < course.chapters.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (!progress.completedChapterIds.includes(currentChapter.id)) {
                              handleToggleChapterComplete(course, currentChapter.id);
                            }
                            setActiveChapterIdx((prev) => prev + 1);
                          }}
                          className="px-4 py-2.5 text-sm font-semibold text-[#0F172A] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg transition-colors cursor-pointer"
                        >
                          다음 차시로 이동
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            if (!progress.completedChapterIds.includes(currentChapter.id)) {
                              handleToggleChapterComplete(course, currentChapter.id);
                            }
                            setQuizMode(true);
                          }}
                          className="px-4 py-2.5 text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg transition-colors cursor-pointer"
                        >
                          수료 평가 시험 응시하기
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Statutory Completion Quiz */
              <div className="p-6 sm:p-8 space-y-6">
                <div className="pb-4 border-b border-[#E2E8F0]">
                  <p className="text-xs font-semibold text-[#1D4ED8]">최종 수료 평가</p>
                  <h2 className="mt-1 text-xl font-bold text-[#0F172A]">
                    {course.title} 이해도 확인 평가 (3문항)
                  </h2>
                  <p className="mt-1 text-sm text-[#475569]">
                    전 차시 학습 완료 및 평가 60점(2문항 이상 정답) 획득 시 공식 수료증이 즉시 발급됩니다.
                  </p>
                </div>

                {!allChaptersCompleted && (
                  <div className="p-4 bg-[#FFFBEB] border border-[#FDE68A] rounded-lg text-sm text-[#92400E]">
                    아직 완료 체크하지 않은 차시가 있습니다. 우측 목차에서 전 차시 학습을 완료해야 수료증이 발급됩니다.
                  </div>
                )}

                <div className="space-y-6">
                  {course.quiz.map((q, qIdx) => {
                    const selected = quizAnswers[q.id];
                    const isCorrect = selected === q.correctIndex;
                    return (
                      <div key={q.id} className="space-y-3 pb-5 border-b border-[#E2E8F0] last:border-b-0">
                        <p className="text-sm sm:text-base font-semibold text-[#0F172A]">
                          <span className="font-mono text-[#1D4ED8] mr-2">Q{qIdx + 1}.</span>
                          {q.question}
                        </p>
                        <div className="space-y-2">
                          {q.options.map((opt, oIdx) => (
                            <label
                              key={opt}
                              className={`flex items-start gap-3 p-3 rounded-lg border text-sm cursor-pointer transition-colors ${
                                selected === oIdx
                                  ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#0F172A]'
                                  : 'border-[#E2E8F0] hover:border-[#CBD5E1] text-[#334155]'
                              }`}
                            >
                              <input
                                type="radio"
                                name={q.id}
                                checked={selected === oIdx}
                                onChange={() => {
                                  setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                                  setQuizSubmitted(false);
                                }}
                                className="mt-0.5 text-[#1D4ED8]"
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                        {quizSubmitted && (
                          <p
                            className={`text-xs leading-relaxed ${
                              isCorrect ? 'text-[#047857]' : 'text-[#B45309]'
                            }`}
                          >
                            {isCorrect ? '정답입니다. ' : '오답입니다. '}
                            {q.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                {quizSubmitted && progress.quizScore !== null && (
                  <div className="p-5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-[#0F172A] tabular-nums">
                        평가 결과: {progress.quizScore}점 ({progress.quizPassed ? '합격' : '재응시 필요'})
                      </p>
                      <p className="text-xs text-[#475569] mt-1">
                        {progress.certificateNo
                          ? `수료번호 ${progress.certificateNo}가 발급되었습니다.`
                          : !allChaptersCompleted
                            ? '평가에 합격했습니다. 남은 차시 학습을 모두 완료해 주세요.'
                            : '60점 이상 획득 시 수료 처리됩니다. 문항을 다시 확인해 재응시해 주세요.'}
                      </p>
                    </div>
                    {progress.certificateNo && (
                      <button
                        type="button"
                        onClick={() => setCertificateCourseId(course.id)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#047857] hover:bg-[#065F46] rounded-lg transition-colors cursor-pointer"
                      >
                        <Award className="w-4 h-4" />
                        <span>수료증 확인 및 인쇄</span>
                      </button>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setQuizMode(false)}
                    className="px-4 py-2.5 text-sm font-semibold text-[#475569] hover:text-[#0F172A] cursor-pointer"
                  >
                    강의 내용 다시 보기
                  </button>
                  <button
                    type="button"
                    disabled={Object.keys(quizAnswers).length < course.quiz.length}
                    onClick={() => handleGradeQuiz(course)}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-[#94A3B8] disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
                  >
                    평가 답안 제출하기
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right curriculum & progress deck */}
          <aside className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-5">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#334155]">
                <span>전체 학습 진도율</span>
                <span className="font-mono text-[#1D4ED8] tabular-nums">{progressPercent}%</span>
              </div>
              <div className="mt-2 h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1D4ED8] transition-all duration-200"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="divide-y divide-[#E2E8F0] border-t border-[#E2E8F0]">
              {course.chapters.map((ch, idx) => {
                const done = progress.completedChapterIds.includes(ch.id);
                const selected = !quizMode && activeChapterIdx === idx;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      setQuizMode(false);
                      setActiveChapterIdx(idx);
                    }}
                    className={`w-full py-3.5 text-left flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                      selected ? 'text-[#1D4ED8]' : 'text-[#334155] hover:text-[#0F172A]'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block text-xs font-mono text-[#64748B]">
                        {ch.number}차시 · {ch.durationMinutes}분
                      </span>
                      <span className="mt-0.5 block text-sm font-semibold leading-snug">
                        {ch.title}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-medium shrink-0 mt-1 ${
                        done ? 'text-[#047857]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {done ? '완료' : '미수강'}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setQuizMode(true)}
                className={`w-full py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer ${
                  quizMode ? 'text-[#1D4ED8]' : 'text-[#334155] hover:text-[#0F172A]'
                }`}
              >
                <div>
                  <span className="block text-xs font-mono text-[#64748B]">최종 평가 · 3문항</span>
                  <span className="mt-0.5 block text-sm font-semibold">수료 이해도 평가</span>
                </div>
                <span
                  className={`text-xs font-medium shrink-0 ${
                    progress.quizPassed ? 'text-[#047857]' : 'text-[#64748B]'
                  }`}
                >
                  {progress.quizScore !== null ? `${progress.quizScore}점` : '미응시'}
                </span>
              </button>
            </div>
          </aside>
        </div>

        {/* Certificate Modal when opened from player */}
        {certEntry && (
          <CertificateModal
            course={certEntry.course}
            application={certEntry.application}
            progress={getProgress(certEntry.course.id)}
            onClose={() => setCertificateCourseId(null)}
          />
        )}
      </section>
    );
  }

  // Classroom Overview Dashboard
  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 py-12 space-y-12">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <button
            type="button"
            onClick={onBackToCatalog}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>교육과정 안내로 돌아가기</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            나의 강의실 및 수강신청 내역
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            신청 완료된 법정교육 과정을 온라인으로 학습하고, 평가 통과 즉시 법정 증빙용 수료증을 발급할 수 있습니다.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenEnrollment}
          className="px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
        >
          과정 추가 수강신청
        </button>
      </div>

      {/* Enrolled Courses */}
      <div>
        <h2 className="text-lg font-bold text-[#0F172A] mb-4">
          수강 중인 법정교육 과정 ({enrolledCourseEntries.length})
        </h2>

        {enrolledCourseEntries.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center space-y-4">
            <BookOpen className="w-8 h-8 text-[#94A3B8] mx-auto" />
            <div>
              <p className="text-base font-semibold text-[#0F172A]">
                현재 수강신청 완료된 과정이 없습니다
              </p>
              <p className="mt-1 text-sm text-[#64748B]">
                원하시는 법정의무교육 과정을 담고 수강신청을 완료하면 바로 온라인 학습을 시작할 수 있습니다.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={onBackToCatalog}
                className="px-4 py-2 text-sm font-semibold text-[#334155] bg-[#F8FAFC] border border-[#CBD5E1] hover:border-[#94A3B8] rounded-lg cursor-pointer"
              >
                교육과정 둘러보기
              </button>
              <button
                type="button"
                onClick={onOpenEnrollment}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
              >
                바로 수강신청하기
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {enrolledCourseEntries.map(({ course, application }) => {
              const progress = getProgress(course.id);
              const pct = Math.round(
                (progress.completedChapterIds.length / course.chapters.length) * 100,
              );
              const isCompleted = Boolean(progress.certificateNo);

              return (
                <div
                  key={course.id}
                  className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                      <span>
                        {course.legalBasis} · {course.hoursLabel}
                      </span>
                      <span
                        className={`font-semibold ${
                          isCompleted ? 'text-[#047857]' : 'text-[#1D4ED8]'
                        }`}
                      >
                        {isCompleted ? '수료 완료' : '수강 진행 중'}
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-[#0F172A]">{course.title}</h3>
                    <p className="mt-1 text-xs text-[#64748B]">
                      신청인:{' '}
                      {application.applicantType === 'corporate'
                        ? `${application.companyName} (${application.learnerCount}명)`
                        : application.applicantName}{' '}
                      · 시작일 {application.startDate}
                    </p>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs text-[#475569] tabular-nums">
                        <span>
                          학습 진도 ({progress.completedChapterIds.length}/{course.chapters.length}차시)
                        </span>
                        <span className="font-mono font-semibold text-[#0F172A]">{pct}%</span>
                      </div>
                      <div className="mt-1.5 h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-200 ${
                            isCompleted ? 'bg-[#047857]' : 'bg-[#1D4ED8]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#F1F5F9]">
                    <span className="text-xs text-[#64748B] tabular-nums">
                      수료 평가: {progress.quizScore !== null ? `${progress.quizScore}점` : '미응시'}
                    </span>
                    <div className="flex items-center gap-2">
                      {isCompleted && (
                        <button
                          type="button"
                          onClick={() => setCertificateCourseId(course.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#047857] bg-[#ECFDF5] hover:bg-[#D1FAE5] rounded-lg transition-colors cursor-pointer"
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>수료증 발급</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openPlayer(course.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg transition-colors cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>{isCompleted ? '복습하기' : '강의실 입장'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Application History Table */}
      {enrollments.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-[#0F172A] mb-4">
            수강신청 접수 이력 ({enrollments.length})
          </h2>
          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                  <th className="py-3.5 px-5 whitespace-nowrap">접수번호</th>
                  <th className="py-3.5 px-5 whitespace-nowrap">신청 유형 / 소속</th>
                  <th className="py-3.5 px-5 whitespace-nowrap">신청 과정</th>
                  <th className="py-3.5 px-5 whitespace-nowrap">인원</th>
                  <th className="py-3.5 px-5 whitespace-nowrap">결제 금액</th>
                  <th className="py-3.5 px-5 whitespace-nowrap">상태</th>
                  <th className="py-3.5 px-5 text-right whitespace-nowrap">관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {enrollments.map((app) => {
                  const names = app.courseIds
                    .map((id) => STATUTORY_COURSES.find((c) => c.id === id)?.title)
                    .filter(Boolean);
                  return (
                    <tr key={app.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-4 px-5 font-mono text-xs text-[#334155] whitespace-nowrap">
                        {app.id}
                      </td>
                      <td className="py-4 px-5">
                        <p className="font-medium text-[#0F172A]">
                          {app.applicantType === 'corporate'
                            ? `${app.companyName} (단체)`
                            : `${app.applicantName} (개인)`}
                        </p>
                        <p className="text-xs text-[#64748B]">{app.email}</p>
                      </td>
                      <td className="py-4 px-5 max-w-xs">
                        <p className="text-[#334155] truncate">
                          {names[0]}
                          {names.length > 1 ? ` 외 ${names.length - 1}개 과정` : ''}
                        </p>
                        <p className="text-xs text-[#64748B]">시작일 {app.startDate}</p>
                      </td>
                      <td className="py-4 px-5 tabular-nums whitespace-nowrap text-[#334155]">
                        {app.learnerCount}명
                      </td>
                      <td className="py-4 px-5 font-semibold tabular-nums whitespace-nowrap text-[#0F172A]">
                        {formatKRW(app.totalAmount)}
                      </td>
                      <td className="py-4 px-5 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            app.status === '신청 취소'
                              ? 'text-[#64748B]'
                              : app.status === '수강 가능'
                                ? 'text-[#047857]'
                                : 'text-[#B45309]'
                          }`}
                        >
                          {app.status}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        {app.status !== '신청 취소' ? (
                          <button
                            type="button"
                            onClick={() => onCancelApplication(app.id)}
                            className="text-xs font-medium text-[#64748B] hover:text-[#DC2626] transition-colors cursor-pointer"
                          >
                            신청 취소
                          </button>
                        ) : (
                          <span className="text-xs text-[#94A3B8]">취소됨</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Certificate Modal */}
      {certEntry && (
        <CertificateModal
          course={certEntry.course}
          application={certEntry.application}
          progress={getProgress(certEntry.course.id)}
          onClose={() => setCertificateCourseId(null)}
        />
      )}
    </section>
  );
}

function CertificateModal({
  course,
  application,
  progress,
  onClose,
}: {
  course: StatutoryCourse;
  application: EnrollmentApplication;
  progress: CourseProgress;
  onClose: () => void;
}) {
  const issueDate = progress.completedAt
    ? new Date(progress.completedAt).toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : new Date().toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="법정의무교육 수료증"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
            <FileText className="w-4 h-4 text-[#1D4ED8]" />
            <span>법정의무교육 수료증 미리보기</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>인쇄 / PDF 저장</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="수료증 닫기"
              className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable official certificate area */}
        <div id="printable-certificate" className="p-8 sm:p-10 bg-white">
          <div className="border-2 border-[#0F172A] p-6 sm:p-8">
            <div className="flex items-center justify-between text-xs font-mono text-[#475569]">
              <span>발급번호: {progress.certificateNo}</span>
              <span>원격훈련 법정증빙용</span>
            </div>

            <div className="text-center my-8">
              <p className="text-xs font-semibold tracking-widest text-[#1D4ED8]">
                STATUTORY EDUCATION CERTIFICATE
              </p>
              <h3 className="mt-2 text-3xl font-bold tracking-[0.25em] text-[#0F172A]">수 료 증</h3>
            </div>

            <dl className="space-y-3 border-y border-[#CBD5E1] py-6 text-sm">
              <div className="grid grid-cols-3 gap-4">
                <dt className="text-[#64748B] font-medium">성명 (대표 수료자)</dt>
                <dd className="col-span-2 font-semibold text-[#0F172A]">
                  {application.applicantName}
                </dd>
              </div>
              {application.companyName && (
                <div className="grid grid-cols-3 gap-4">
                  <dt className="text-[#64748B] font-medium">소속 사업장</dt>
                  <dd className="col-span-2 font-semibold text-[#0F172A]">
                    {application.companyName}{' '}
                    {application.businessNumber ? `(${application.businessNumber})` : ''}
                  </dd>
                </div>
              )}
              <div className="grid grid-cols-3 gap-4">
                <dt className="text-[#64748B] font-medium">이수 과정명</dt>
                <dd className="col-span-2 font-semibold text-[#0F172A]">{course.title}</dd>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <dt className="text-[#64748B] font-medium">관계 법령</dt>
                <dd className="col-span-2 text-[#334155]">{course.legalBasis}</dd>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <dt className="text-[#64748B] font-medium">교육 시간 및 평가</dt>
                <dd className="col-span-2 text-[#334155] tabular-nums">
                  {course.hoursLabel} · 수료 평가 {progress.quizScore ?? 100}점 합격
                </dd>
              </div>
            </dl>

            <p className="mt-7 text-center text-sm text-[#334155] leading-relaxed">
              위 사람은 관계 법령에 따른 법정의무교육 온라인 과정을 성실히 이수하고 소정의 평가를
              통과하였으므로 이 증서를 수여합니다.
            </p>

            <div className="mt-8 text-center">
              <p className="text-sm text-[#475569]">{issueDate}</p>
              <div className="mt-4 inline-flex items-center justify-center gap-3">
                <span className="text-xl font-bold tracking-wider text-[#0F172A]">
                  바른법정교육원 원장
                </span>
                <span
                  aria-hidden="true"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-sm border-2 border-[#B91C1C] text-[#B91C1C] text-[10px] font-bold leading-tight text-center select-none"
                >
                  바른법정
                  <br />
                  교육원인
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[#64748B]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#047857]" />
            <span>본 수료증은 관계 법령에 따라 3년간 사업장 보관용 증빙 자료로 활용 가능합니다.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
