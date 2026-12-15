import type { TeamDetail } from '../../entities/team';
import type { DemoTeamDetail } from '../../entities/team/demo';
import { AccountDialog } from '../../features/settings/demo-account/ui/AccountDialog';
import { TeamQuotaRequestDialog } from '../../features/team/request-quota';
import { Button } from '../../shared/ui/controls';
import { Octicon } from '../../shared/ui/icons';
import { quotaTierLabel } from './teamsHomeModel';

export interface TeamHomeDialogsProps {
  currentTeam: TeamDetail;
  demoMode: boolean;
  showQuotaRequest: boolean;
  onDismissQuotaRequest: () => void;
  onSubmitQuotaRequest: (tier: '소형' | '중형' | '대형', reason: string) => Promise<boolean>;
  decision: DemoTeamDetail['demoDecisionNotice'];
  onDismissDecision: (teamIdToDismiss: string) => void;
  navigate: (to: string) => void;
}

export function TeamHomeDialogs({ currentTeam, demoMode, showQuotaRequest, onDismissQuotaRequest, onSubmitQuotaRequest, decision, onDismissDecision, navigate }: TeamHomeDialogsProps) {
  return (
    <>
      {demoMode && showQuotaRequest && <TeamQuotaRequestDialog onDismiss={onDismissQuotaRequest} onSubmit={onSubmitQuotaRequest} />}
      {decision === 'approved' && <AccountDialog title={`${currentTeam.name} 팀이 승인됐습니다`} icon="check-circle"
        description={`· 할당량 · ${quotaTierLabel(currentTeam.quota?.vm.vcpu.limit)} · vCPU ${currentTeam.quota?.vm.vcpu.limit ?? '—'} · RAM ${currentTeam.quota?.vm.ram_gb.limit ?? '—'}GB · SSD ${currentTeam.quota?.vm.ssd_gb.limit ?? '—'}GB\n· 이제 팀장과 DevOps가 팀 VM을 만들 수 있습니다.`}
        onDismiss={() => onDismissDecision(currentTeam.id)}
        actions={<Button icon={<Octicon name="plus" size={16} />} onClick={() => { onDismissDecision(currentTeam.id); navigate(`/teams/${encodeURIComponent(currentTeam.id)}/vms/new`); }}>팀 VM 만들기</Button>} />}
      {decision === 'rejected' && <AccountDialog title="팀 승인이 거절됐습니다" icon="alert"
        description={`${currentTeam.rejection_reason ? `사유: ${currentTeam.rejection_reason}\n` : ''}· 팀원과 보낸 초대가 해제됐고, 팀은 7일 뒤 삭제됩니다.`}
        onDismiss={() => onDismissDecision(currentTeam.id)}
        actions={<Button icon={<Octicon name="people" size={16} />} onClick={() => { onDismissDecision(currentTeam.id); navigate('/teams/new'); }}>새 팀 만들기</Button>} />}
    </>
  );
}
