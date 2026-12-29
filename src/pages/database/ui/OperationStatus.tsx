import { useEffect, useState } from 'react';
import { callApi, type ApiResult } from '../../../shared/api';
import { Button } from '../../../shared/ui/controls';

type Status = ApiResult<'getOperation'>['status'];
const labels: Record<Status, string> = {
  queued: '대기 중',
  running: '진행 중',
  succeeded: '완료',
  failed: '실패',
  canceled: '취소됨',
};

const pollInterval = 3_000;
const maxChecks = 40;

export function OperationStatus({ id, label }: { id: string; label: string }) {
  const [status, setStatus] = useState<Status>();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const controller = new AbortController();
    const { signal } = controller;
    let timer: ReturnType<typeof setTimeout>;
    let checks = 0;

    async function check() {
      try {
        const result = await callApi('getOperation', { path: { operation_id: id }, signal });
        if (signal.aborted) return;
        if (result.id !== id || !Object.hasOwn(labels, result.status)) throw new Error('Invalid operation');
        setStatus(result.status);
        if (result.status !== 'queued' && result.status !== 'running') return;
        if (++checks < maxChecks) timer = setTimeout(check, pollInterval);
        else setPaused(true);
      } catch {
        if (!signal.aborted) setPaused(true);
      }
    }

    void check();
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [id, paused]);

  return (
    <div>
      <output>
        <strong>{label} {status ? labels[status] : paused ? '상태 확인 불가' : '상태 확인 중'}</strong>
      </output>
      <div>작업 ID {id}</div>
      {paused && <>
        <span>자동 조회를 중지했습니다. 작업은 서버에서 계속될 수 있습니다.</span>
        <Button variant="ghost" onClick={() => setPaused(false)}>상태 다시 확인</Button>
      </>}
    </div>
  );
}
