import { canManageDemoVm, isDemoVmExpired, type DemoVmState } from './demoVmStore';

/** 전원 요청은 30초에 3번까지 받는다. */
export const demoVmPowerRequestWindowMs = 30_000;
export const demoVmPowerRequestLimit = 3;

export type DemoVmPowerRequestResult =
  | { allowed: true; powerRequestTimes: number[] }
  | { allowed: false; availableAt: number };

/** 최근 전원 요청 기록에 이번 요청을 더한다. 한도를 넘으면 다시 요청할 수 있는 시각을 돌려준다. */
export function requestDemoVmPower(previous: readonly number[] | undefined, now: number): DemoVmPowerRequestResult {
  const recent = (previous ?? []).filter(time => time > now - demoVmPowerRequestWindowMs);
  if (recent.length >= demoVmPowerRequestLimit) return { allowed: false, availableAt: recent[0] + demoVmPowerRequestWindowMs };
  return { allowed: true, powerRequestTimes: [...recent, now] };
}

export type DemoVmStartResult =
  | { kind: 'started'; state: DemoVmState }
  | { kind: 'unavailable' }
  | { kind: 'rate-limited'; availableAt: number };

/** 정지된 VM을 시작한 다음 상태를 만든다. 저장은 호출하는 쪽에서 한다. */
export function startDemoVm(state: DemoVmState, vmId: string, now: number): DemoVmStartResult {
  const target = state.vms.find(item => item.id === vmId);
  if (!target || target.status !== 'stopped' || !canManageDemoVm(target) || isDemoVmExpired(target)) return { kind: 'unavailable' };
  const request = requestDemoVmPower(target.powerRequestTimes, now);
  if (!request.allowed) return { kind: 'rate-limited', availableAt: request.availableAt };
  return {
    kind: 'started',
    state: {
      ...state,
      vms: state.vms.map(item => item.id === target.id
        ? { ...item, powerRequestTimes: request.powerRequestTimes, status: 'running' as const, lastRestartedAt: new Date(now).toISOString() }
        : item),
    },
  };
}
