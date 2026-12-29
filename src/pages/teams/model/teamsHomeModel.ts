import { getSessionUser, type SessionUser } from '../../../entities/session';
import type { TeamDetail, TeamMember, TeamQuota, TeamQuotaUsage, TeamRole } from '../../../entities/team';

export type TeamVmQuota = TeamQuota['vm'];

/** 팀원 목록의 '(나)' 표시: 역할이 아니라 로그인한 사용자 ID로 본인을 찾는다. */
export function isCurrentUserMember(member: Pick<TeamMember, 'member_id'>, user: SessionUser | null = getSessionUser()) {
  return Boolean(user && member.member_id === user.id);
}

export function formatKoreanDate(value: string | null | undefined, withTime: boolean) {
  if (!value) return null;
  const date = new Date(value.length === 10 ? `${value}T00:00:00+09:00` : value);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
  const part = (type: string) => parts.find(item => item.type === type)?.value ?? '';
  const day = `${part('year')}년 ${part('month')}월 ${part('day')}일`;
  return withTime && value.length > 10 ? `${day} ${part('hour')}:${part('minute')}` : day;
}

export function formatDotDate(value: string | null | undefined) {
  if (!value) return '—';
  const date = new Date(value.length === 10 ? `${value}T00:00:00+09:00` : value);
  if (Number.isNaN(date.getTime())) return '—';
  const parts = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const part = (type: string) => parts.find(item => item.type === type)?.value ?? '';
  return `${part('year')}.${part('month')}.${part('day')}`;
}

export function formatMonthDay(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric' }).format(date);
}

export interface Loadable<T> { value: T | null; loading: boolean; error: boolean; }
export const initialLoadable = <T,>(): Loadable<T> => ({ value: null, loading: true, error: false });

export const roleLabel: Record<TeamRole, string> = {
  leader: '팀장',
  devops: 'DevOps 엔지니어',
  member: '일반 팀원',
};

export function quotaState(quota: TeamQuotaUsage | undefined) {
  if (!quota) return { value: '—', percent: 0, tone: 'primary' as const, unavailable: true };
  const percent = quota.limit > 0 ? quota.used / quota.limit * 100 : quota.used > 0 ? 100 : 0;
  // Figma 32: 한도를 모두 쓴 vCPU(4/4)는 경고색, 한도를 넘었을 때만 위험색이다.
  const tone = percent > 100 ? 'danger' as const : percent >= 100 ? 'warning' as const : 'primary' as const;
  return { value: `${quota.used} / ${quota.limit}`, percent, tone, unavailable: false };
}

export function quotaTierLabel(vcpuLimit: number | undefined) {
  if (vcpuLimit === 4) return '소형';
  if (vcpuLimit === 8) return '중형';
  if (vcpuLimit === 16) return '대형';
  return '맞춤';
}

export function getStatusMessage(team: TeamDetail) {
  if (team.status === 'dissolution_requested') return { tone: 'warning' as const, title: '팀 해체 요청을 보냈습니다', description: '관리자 검토를 기다리고 있습니다.' };
  if (team.status === 'dissolving') return { tone: 'warning' as const, title: '팀 해체 중입니다', description: '팀 자원을 정리하고 있습니다.' };
  if (team.status === 'dissolved') return { tone: 'warning' as const, title: '해체된 팀입니다', description: '팀 목록에서 다른 팀을 선택해 주세요.' };
  if (team.status === 'pending') return { tone: 'warning' as const, title: '팀 승인 대기 중입니다', description: '팀 승인이 완료되면 팀 Resources를 사용할 수 있습니다.' };
  if (team.status === 'rejected') return { tone: 'danger' as const, title: '팀 승인이 거절되었습니다', description: team.rejection_reason || '팀 설정에서 거절 사유를 확인해 주세요.' };
  return null;
}
