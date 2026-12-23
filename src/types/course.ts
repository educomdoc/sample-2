export type CourseCategory = 'all' | 'core5' | 'safety' | 'specialized';

export interface CourseChapter {
  id: string;
  number: string;
  title: string;
  durationMinutes: number;
  summary: string;
  keyPoints: string[];
  legalNote: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StatutoryCourse {
  id: string;
  code: string;
  category: Exclude<CourseCategory, 'all'>;
  categoryLabel: string;
  title: string;
  subtitle: string;
  legalBasis: string;
  mandatoryCycle: string;
  hoursLabel: string;
  durationHours: number;
  targetAudience: string;
  penaltySummary: string;
  pricePerPerson: number;
  instructor: {
    name: string;
    role: string;
    credentials: string;
  };
  imageUrl?: string;
  editorialMotif?: 'pension' | 'welfare';
  completionRule: string;
  popularityRank: number;
  chapters: CourseChapter[];
  quiz: QuizQuestion[];
}

export type ApplicantType = 'individual' | 'corporate';

export interface EnrollmentApplication {
  id: string;
  createdAt: string;
  applicantType: ApplicantType;
  courseIds: string[];
  learnerCount: number;
  applicantName: string;
  phone: string;
  email: string;
  startDate: string;
  companyName?: string;
  businessNumber?: string;
  needsTaxInvoice?: boolean;
  paymentMethod: 'card' | 'transfer' | 'corporate_bill';
  subtotal: number;
  discountRate: number;
  totalAmount: number;
  status: '수강 가능' | '입금 확인 중' | '신청 취소';
}

export interface CourseProgress {
  courseId: string;
  completedChapterIds: string[];
  quizScore: number | null;
  quizPassed: boolean;
  completedAt: string | null;
  certificateNo: string | null;
  lastStudiedAt: string | null;
}

export type CompanySizeOption = 'under5' | '5to49' | '50plus';
export type IndustryOption = 'office' | 'manufacturing' | 'welfare';
