import { describe, expect, it } from 'vitest';
import { requestDemoVmPower, startDemoVm } from './demoVmPower';
import type { DemoVm, DemoVmState } from './demoVmStore';

const quota = { cpu: 0, memory: 0, disk: 0, cpuLimit: 4, memoryLimit: 8, diskLimit: 100 };
const now = Date.UTC(2026, 9, 1, 3);

function makeState(vm: Partial<DemoVm>): DemoVmState {
  return {
    vms: [{ id: 'vm-1', owner: 'personal', role: 'leader', status: 'stopped', expiresAt: '2099.01.01', ...vm } as DemoVm],
    personalQuota: quota,
    teamQuota: quota,
    sequence: 1,
  };
}

describe('requestDemoVmPower', () => {
  it('30초 안의 요청이 3번 미만이면 이번 요청을 기록한다', () => {
    expect(requestDemoVmPower([now - 31_000, now - 10_000], now)).toEqual({ allowed: true, powerRequestTimes: [now - 10_000, now] });
  });

  it('30초 안에 3번 요청했으면 가장 오래된 요청 30초 뒤를 돌려준다', () => {
    expect(requestDemoVmPower([now - 20_000, now - 10_000, now - 5_000], now)).toEqual({ allowed: false, availableAt: now + 10_000 });
  });
});

describe('startDemoVm', () => {
  it('정지된 VM을 실행 상태로 바꾸고 요청 시각과 마지막 시작 시각을 남긴다', () => {
    const result = startDemoVm(makeState({}), 'vm-1', now);
    expect(result.kind).toBe('started');
    if (result.kind !== 'started') return;
    expect(result.state.vms[0]).toMatchObject({ status: 'running', powerRequestTimes: [now], lastRestartedAt: new Date(now).toISOString() });
  });

  it('요청 한도를 넘으면 시작하지 않는다', () => {
    expect(startDemoVm(makeState({ powerRequestTimes: [now - 3_000, now - 2_000, now - 1_000] }), 'vm-1', now))
      .toEqual({ kind: 'rate-limited', availableAt: now + 27_000 });
  });

  it('정지 상태가 아니거나 없는 VM은 시작할 수 없다', () => {
    expect(startDemoVm(makeState({ status: 'running' }), 'vm-1', now)).toEqual({ kind: 'unavailable' });
    expect(startDemoVm(makeState({}), 'missing', now)).toEqual({ kind: 'unavailable' });
  });
});
