import type { MyQuota, QuotaAmount, VmQuotaAmount } from '../../../entities/quota';
import type { DatabaseSummary } from '../../../entities/database';
import type { TeamRole } from '../../../entities/team';
import type { DemoVmQuota } from '../../../entities/vm';

export interface Loadable<T> {
  value: T | null;
  loading: boolean;
  error: boolean;
}

export const initialLoadable = <T,>(): Loadable<T> => ({ value: null, loading: true, error: false });

export type DemoLoadState = 'loading' | 'error' | 'ready';

export type CancelDialogState = { phase: 'confirm'; id: string; name: string } | { phase: 'started' };

export interface GraduationNotice {
  date: string;
  vmCount: number;
  functionCount: number;
}

function parseGraduationDate(value: string) {
  const match = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(value);
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null;
}

export function formatGraduationDate(value: string) {
  const date = parseGraduationDate(value);
  return date ? `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일` : value;
}

/** 관리자가 등록한 졸업일 30일 전부터 졸업일까지 안내한다(관리자 화면의 D-30·D-7 안내 기준). */
export function isGraduationNoticeDue(value: string, now = new Date()) {
  const date = parseGraduationDate(value);
  if (!date) return false;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((date.getTime() - today.getTime()) / 86_400_000);
  return days >= 0 && days <= 30;
}

export function withPersonalVmQuota(current: MyQuota['vm'], quota: DemoVmQuota): MyQuota['vm'] {
  return {
    ...current,
    vcpu: { used: quota.cpu, limit: quota.cpuLimit },
    ram_gb: { used: quota.memory, limit: quota.memoryLimit },
    ssd_gb: { used: quota.disk, limit: quota.diskLimit },
  };
}

export const teamRoleLabel: Record<TeamRole, string> = {
  leader: '팀장',
  devops: 'DevOps 엔지니어',
  member: '일반 팀원',
};

export function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeZone: 'Asia/Seoul' }).format(date);
}

/** Figma 03(48:16) 날짜 표기: 2026. 10. 06. */
export function formatPaddedDate(value: string) {
  const plain = /^(\d{4})[.-]\s?(\d{2})[.-]\s?(\d{2})\.?$/.exec(value.trim());
  if (plain) return `${plain[1]}. ${plain[2]}. ${plain[3]}.`;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const parts = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Seoul' }).formatToParts(date);
  const part = (type: string) => parts.find(item => item.type === type)?.value ?? '';
  return `${part('year')}. ${part('month')}. ${part('day')}.`;
}

/** 개인 VM 데모 기준 시각(2026-09-29 14:00 KST). 홈 만료 배너의 "만료까지 4일"과 같은 기준이다. */
const personalVmReferenceTime = Date.UTC(2026, 8, 29, 5);

export function formatVmDaysRemaining(expiresAt: string) {
  const match = /^(\d{4})\.(\d{2})\.(\d{2})(?: (\d{2}):(\d{2}))?/.exec(expiresAt);
  if (!match) return { label: '—', soon: false };
  const expiry = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), Number(match[4] ?? 14) - 9, Number(match[5] ?? 0));
  const days = Math.max(0, Math.ceil((expiry - personalVmReferenceTime) / 86_400_000));
  return { label: `${days}일`, soon: days <= 7 };
}

export function formatVmQuotaSummary(vm: MyQuota['vm']) {
  const amount = (value: VmQuotaAmount, unit = '') => `${value.used}/${value.limit ?? '∞'}${unit}`;
  const left = (value: VmQuotaAmount) => value.limit === null ? 0 : Math.max(0, value.limit - value.used);
  const remaining = [
    left(vm.vcpu) > 0 ? `vCPU ${left(vm.vcpu)}` : '',
    left(vm.ram_gb) > 0 ? `RAM ${left(vm.ram_gb)}GB` : '',
    left(vm.ssd_gb) > 0 ? `SSD ${left(vm.ssd_gb)}GB` : '',
  ].filter(Boolean);
  const exhausted = left(vm.vcpu) === 0 || left(vm.ram_gb) === 0;
  return `개인 할당량 vCPU ${amount(vm.vcpu)} · RAM ${amount(vm.ram_gb, 'GB')} · SSD ${amount(vm.ssd_gb, 'GB')} · ${exhausted || remaining.length === 0 ? '남은 할당량 없음' : `남은 할당량 ${remaining.join(' · ')}`}`;
}

export function formatCount(value: QuotaAmount) {
  return `${value.used}/${value.limit}`;
}

export function formatQuota(value: QuotaAmount | VmQuotaAmount) {
  return `${value.used} / ${value.limit === null ? '개인 한도 없음' : value.limit}`;
}

export function formatRemaining(value: VmQuotaAmount) {
  return value.limit === null ? '제한 없음' : String(Math.max(0, value.limit - value.used));
}

export function appStatus(status: string) {
  return status === 'deleting'
    ? { label: '삭제 중', tone: 'warning' as const }
    : { label: '상태 확인 중', tone: undefined };
}

export function databaseStatus(database: DatabaseSummary) {
  if (database.write_locked && database.status === 'active') return { label: '쓰기 잠김', tone: 'warning' as const };
  switch (database.status) {
    case 'active': return { label: '사용 중', tone: 'primary' as const };
    case 'creating': return { label: '생성 중', tone: 'warning' as const };
    case 'suspended': return { label: '중지됨', tone: 'danger' as const };
    case 'restoring': return { label: '복원 중', tone: 'warning' as const };
    case 'deleting': return { label: '삭제 중', tone: 'warning' as const };
    case 'failed': return { label: '실패', tone: 'danger' as const };
  }
}
