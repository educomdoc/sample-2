import type { CourseProgress, EnrollmentApplication } from '../types/course';

const ENROLLMENTS_KEY = 'bareun_edu_enrollments_v1';
const PROGRESS_KEY = 'bareun_edu_progress_v1';
const CART_KEY = 'bareun_edu_cart_v1';

export function loadEnrollments(): EnrollmentApplication[] {
  try {
    const raw = localStorage.getItem(ENROLLMENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveEnrollments(items: EnrollmentApplication[]): void {
  try {
    localStorage.setItem(ENROLLMENTS_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export function loadProgressMap(): Record<string, CourseProgress> {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveProgressMap(map: Record<string, CourseProgress>): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function loadCartIds(): string[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return ['harassment-prevention', 'privacy-protection'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return ['harassment-prevention', 'privacy-protection'];
  }
}

export function saveCartIds(ids: string[]): void {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage quota errors
  }
}

export function formatKRW(amount: number): string {
  return `${new Intl.NumberFormat('ko-KR').format(amount)}원`;
}

export function getBulkDiscountRate(learnerCount: number): number {
  if (learnerCount >= 50) return 0.3;
  if (learnerCount >= 30) return 0.2;
  if (learnerCount >= 10) return 0.1;
  return 0;
}

export function formatPhoneNumber(input: string): string {
  const digits = input.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

export function formatBusinessNumber(input: string): string {
  const digits = input.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5)}`;
}

export function generateEnrollmentId(): string {
  const random = Math.floor(10000 + Math.random() * 90000);
  return `EDU-2026-${random}`;
}

export function generateCertificateNo(courseCode: string): string {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `CERT-${courseCode.replace('LAW-', '')}-${random}`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
