import { VmResourceList, type DemoVm } from '../../../entities/vm';
import { Button } from '../../../shared/ui/controls';
import { Octicon } from '../../../shared/ui/icons';
import { SectionTitle } from '../../../shared/ui/typography';
import { MemberCount, SectionHeading, VmCell, VmDataRow, VmNameButton, VmNotice, VmPanel, VmTable } from './teamsHomeStyles';

export interface TeamVmSectionProps {
  teamId: string;
  demoMode: boolean;
  demoTeamVms: DemoVm[];
  navigate: (to: string) => void;
}

export function TeamVmSection({ teamId, demoMode, demoTeamVms, navigate }: TeamVmSectionProps) {
  if (!demoMode) return (
    <VmPanel>
      <SectionHeading><SectionTitle>팀 VM</SectionTitle></SectionHeading>
      <VmResourceList key={teamId} teamId={teamId} navigate={navigate} />
    </VmPanel>
  );
  return (
    <VmPanel>
      <SectionHeading><SectionTitle>팀 VM · <MemberCount>{demoTeamVms.length}개</MemberCount></SectionTitle></SectionHeading>
      <VmTable aria-hidden="true"><span>VM</span><span>상태</span><span>Resources</span><span>만든 사람</span><span>만료</span><span>관리</span></VmTable>
      {demoTeamVms.length > 0
          ? demoTeamVms.map(vm => <VmDataRow key={vm.id}>
            <VmCell data-label="VM"><VmNameButton onClick={() => navigate(`/teams/${encodeURIComponent(teamId)}/vms/${encodeURIComponent(vm.id)}`)}>{vm.name}</VmNameButton></VmCell>
            <VmCell data-label="상태">{vm.status === 'running' ? <MemberCount as="span" style={{ fontWeight: 400 }}>실행 중</MemberCount> : vm.status === 'stopped' ? '정지됨' : '대기 중'}</VmCell>
            <VmCell data-label="리소스">{vm.cpu} vCPU · RAM {vm.memory} GB · SSD {vm.disk} GB</VmCell>
            <VmCell data-label="만든 사람">{vm.creator}</VmCell>
            <VmCell data-label="만료">{vm.expiresAt.split(' ')[0]}</VmCell>
            <VmCell data-label="관리"><Button variant="ghost" aria-label={`${vm.name} 관리`} onClick={() => navigate(`/teams/${encodeURIComponent(teamId)}/vms/${encodeURIComponent(vm.id)}`)}><Octicon name="chevron-right" size={16} /></Button></VmCell>
          </VmDataRow>)
          : <VmNotice>팀 VM이 없습니다.</VmNotice>}
    </VmPanel>
  );
}
