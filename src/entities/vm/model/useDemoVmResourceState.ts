import { useEffect, useState } from 'react';
import { isDemoMode } from '../../../shared/demo';
import { getDemoVmState, subscribeDemoVmState } from './demoVmStore';

export function useDemoVmResourceState(identifier?: string) {
  const [state, setState] = useState(getDemoVmState);
  const enabled = isDemoMode();
  const target = state.vms.find(vm => vm.id === identifier || vm.grn === identifier);
  const scheduled = target?.requestedAtMs !== undefined;
  const queued = target?.status === 'queued';

  useEffect(() => {
    if (!enabled) return;
    const refresh = () => setState({ ...getDemoVmState() });
    // 저장이 일어나면(다른 탭 포함) 다시 읽고, 생성 대기처럼 시간이 지나면 바뀌는 상태는 주기적으로 확인한다.
    const unsubscribe = subscribeDemoVmState(refresh);
    const timer = scheduled ? window.setInterval(refresh, queued ? 1_000 : 30_000) : undefined;
    return () => {
      unsubscribe();
      window.clearInterval(timer);
    };
  }, [enabled, queued, scheduled]);

  return [state, setState] as const;
}
