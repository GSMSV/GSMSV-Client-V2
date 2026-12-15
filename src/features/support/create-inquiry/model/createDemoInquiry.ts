import { getDemoProfile, type DemoProfile } from '../../../../entities/profile';
import { createId } from '../../../../shared/lib';
import { getDemoInquiries, saveDemoInquiries, type Inquiry } from '../../../../entities/demo-workflows';

const seoulDateTime = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** 문의 작성·답변 시각 표기. 브라우저 시간대와 관계없이 한국 시간 `YYYY.MM.DD HH:mm`. */
export function formatDemoInquiryTime(date: Date = new Date()): string {
  const parts = seoulDateTime.formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(item => item.type === type)?.value ?? '';
  return `${part('year')}.${part('month')}.${part('day')} ${part('hour')}:${part('minute')}`;
}

/** 프로필의 학년·반·번호로 만든 학번(예: 2학년 1반 7번 → 2107). */
export function getDemoStudentId(profile: Pick<DemoProfile, 'grade' | 'classNumber' | 'studentNumber'>): string {
  return `${profile.grade}${profile.classNumber}${String(profile.studentNumber).padStart(2, '0')}`;
}

export interface DemoInquiryInput {
  content: string;
  vmName?: string;
  source?: Inquiry['source'];
  /** 프로필이 없을 때 쓸 작성자 이름(로그인 세션 이름). */
  fallbackAuthor?: string;
  now?: Date;
}

/** 새 문의 하나를 만든다. 작성자는 현재 프로필에서, 작성 시각은 한국 시간으로 정한다. */
export function createDemoInquiry({ content, vmName = '', source, fallbackAuthor = '—', now = new Date() }: DemoInquiryInput): Inquiry {
  const text = content.trim();
  const profile = getDemoProfile();
  return {
    id: `inquiry-${createId()}`,
    title: text.length > 48 ? `${text.slice(0, 48)}…` : text,
    author: profile?.name ?? fallbackAuthor,
    studentId: profile ? getDemoStudentId(profile) : '—',
    createdAt: formatDemoInquiryTime(now),
    vmName,
    content: text,
    ...(source ? { source } : {}),
    reply: '',
    status: '대기 중',
    isMine: true,
  };
}

/** 새 문의를 목록 맨 앞에 저장한다. 저장하지 못하면 null. */
export function submitDemoInquiry(input: DemoInquiryInput): Inquiry[] | null {
  const updated = [createDemoInquiry(input), ...getDemoInquiries()];
  return saveDemoInquiries(updated) ? updated : null;
}
