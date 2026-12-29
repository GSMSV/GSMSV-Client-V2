import type {
  Domain,
  FirewallAction,
  FirewallDirection,
  FirewallProtocol,
  FirewallRule,
  listDomains,
  listFirewallRules,
  listPortForwards,
  NetworkProtocol,
  PortForward,
} from '../../../../entities/vm';
import { ApiRequestError } from '../../../../shared/api';

export type Loadable<T> = { value: T | null; loading: boolean; error: boolean };
export type ActionKind =
  | 'port' | 'rule' | 'domain' | 'restore'
  | 'firewall-confirm' | 'firewall-loading' | 'firewall-error'
  | 'firewall-disable-confirm' | 'firewall-enable-loading' | 'firewall-enable-error'
  | 'firewall-disable-loading' | 'firewall-disable-error'
  | null;
export type ConfirmTarget = { kind: 'port'; value: PortForward } | { kind: 'rule'; value: FirewallRule } | { kind: 'domain'; value: Domain } | null;

export type PortList = Awaited<ReturnType<typeof listPortForwards>>;
export type RuleList = Awaited<ReturnType<typeof listFirewallRules>>;
export type DomainList = Awaited<ReturnType<typeof listDomains>>;

export type PortFormState = { internalPort: string; protocol: NetworkProtocol; allowedSource: string; description: string };
export type RuleFormState = { action: FirewallAction; direction: FirewallDirection; protocol: FirewallProtocol; dport: string; source: string };
export type DomainFormState = { subdomain: string; internalPort: string };

export const initial = <T,>(): Loadable<T> => ({ value: null, loading: true, error: false });

export function apiMessage(error: unknown, action: string) {
  if (!(error instanceof ApiRequestError)) return `${action} 중 문제가 생겼습니다. 잠시 후 다시 시도해 주세요.`;
  switch (error.code) {
    case 'ACCESS_DENIED': return '이 작업을 수행할 권한이 없습니다.';
    case 'CONFLICT': return '외부 포트가 사용 중입니다. 다시 시도해 주세요.';
    case 'ALREADY_EXISTS': return '이미 사용 중인 서브도메인입니다.';
    case 'VM_NO_INTERNAL_IP': return 'VM 내부 주소가 준비된 뒤 다시 시도해 주세요.';
    case 'QUOTA_EXCEEDED': return 'VM의 네트워크 항목 한도에 도달했습니다.';
    case 'GATEWAY_SYNC_FAILED': return '게이트웨이 반영에 실패했습니다. 저장된 변경은 되돌려졌습니다.';
    case 'NO_FREE_PORT': return '사용 가능한 외부 포트가 없습니다.';
    case 'UPSTREAM_UNAVAILABLE': return '가상화 서버가 응답하지 않습니다. 잠시 후 다시 시도해 주세요.';
    case 'NETWORK_ERROR': return '네트워크에 연결할 수 없습니다. 연결을 확인한 뒤 다시 시도해 주세요.';
    default: return `${action} 요청을 처리하지 못했습니다. (${error.code})`;
  }
}

export function portLabel(port: PortForward) {
  if (port.kind === 'ssh') return 'SSH · 기본';
  if (port.kind === 'http') return 'HTTP · 기본';
  if (port.kind === 'svc') return 'SVC · 기본';
  return port.description || '사용자 지정';
}

export function ruleActionLabel(action: FirewallAction) {
  return action === 'accept' ? '허용' : action === 'drop' ? '차단' : '거부';
}

export function syncLabel(status: Domain['sync_status']) {
  if (status === 'synced') return '동기화됨';
  if (status === 'failed') return '실패';
  return '동기화 중';
}
