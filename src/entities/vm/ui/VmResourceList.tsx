import { useCallback, useState } from 'react';
import styled from 'styled-components';
import { useRequest } from '../../../shared/lib';
import { Button } from '../../../shared/ui/controls';
import { LoadingCard } from '../../../shared/ui/feedback';
import { listVms, vmNetworkPath, vmStatusLabel, type VmSummary } from '../api/listVms';

const Row = styled.li`
  display: grid;
  grid-template-columns: minmax(120px, 2fr) minmax(80px, 1fr) minmax(160px, 2fr) auto auto;
  gap: 16px;
  align-items: center;
  overflow-wrap: anywhere;
  padding: 16px 0;
  border-top: 1px solid ${({ theme }) => theme.colors.border};

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    justify-items: start;
    gap: 8px;
  }
`;

const List = styled.ul`
  padding: 0;
  margin: 0;
  list-style: none;
`;

const expiry = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeZone: 'Asia/Seoul' });

export function VmResourceList({ teamId, navigate }: { teamId?: string; navigate: (path: string) => void }) {
  const [vms, setVms] = useState<VmSummary[] | null>(null);
  const [error, setError] = useState(false);
  const load = useCallback(async (signal: AbortSignal) => {
    setError(false);
    setVms(null);
    try {
      const result = await listVms(teamId ?? 'me', signal);
      if (!signal.aborted) setVms(result);
    } catch {
      if (!signal.aborted) setError(true);
    }
  }, [teamId]);
  const retry = useRequest(load);

  if (error) return (
    <div role="alert">
      VM 목록을 불러오지 못했습니다.
      <Button variant="ghost" onClick={retry}>VM 다시 불러오기</Button>
    </div>
  );
  if (!vms) return <LoadingCard height={96} />;
  if (!vms.length) return <p>{teamId ? '팀 VM이 없습니다.' : '개인 VM이 없습니다.'}</p>;

  return <List aria-label={teamId ? '팀 VM 목록' : '내 VM 목록'}>
    {vms.map(vm => (
      <Row key={vm.grn}>
        <strong>{vm.name}</strong>
        <span>{vmStatusLabel(vm)}</span>
        <span>{vm.spec.vcpu} vCPU · RAM {vm.spec.ram_gb} GB · SSD {vm.spec.ssd_gb} GB</span>
        <time dateTime={vm.expires_at}>{expiry.format(new Date(vm.expires_at))} 만료</time>
        <Button variant="ghost" aria-label={`${vm.name} 네트워크`} onClick={() => navigate(vmNetworkPath(vm.grn, teamId))}>네트워크</Button>
      </Row>
    ))}
  </List>;
}
