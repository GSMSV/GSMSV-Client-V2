import type { TeamDetail, TeamQuotaUsage } from '../../../entities/team';
import { Button } from '../../../shared/ui/controls';
import { Octicon } from '../../../shared/ui/icons';
import { SectionTitle } from '../../../shared/ui/typography';
import { quotaState, quotaTierLabel, type TeamVmQuota } from '../model/teamsHomeModel';
import { MeterFill, MeterTrack, QuotaFoot, QuotaPanel, QuotaRow, QuotaRows, QuotaValue } from './teamsHomeStyles';

function QuotaLine({ label, usage, suffix = '' }: { label: string; usage: TeamQuotaUsage | undefined; suffix?: string }) {
  const state = quotaState(usage);
  return (
    <QuotaRow>
      <span>{label}</span>
      <QuotaValue $tone={state.tone === 'danger' ? 'danger' : state.tone === 'warning' ? 'warning' : undefined}>
        {state.unavailable ? '—' : `${state.value}${suffix}`}
      </QuotaValue>
      <MeterTrack aria-label={`${label} 사용량`}>
        {usage && <MeterFill $value={state.percent} $tone={state.tone} />}
      </MeterTrack>
    </QuotaRow>
  );
}

export interface TeamQuotaSectionProps {
  currentTeam: TeamDetail;
  quota: TeamVmQuota | undefined;
  demoMode: boolean;
  quotaRequestSent: boolean | null;
  onOpenQuotaRequest: () => void;
  navigate: (to: string) => void;
}

export function TeamQuotaSection({ currentTeam, quota, demoMode, quotaRequestSent, onOpenQuotaRequest, navigate }: TeamQuotaSectionProps) {
  return (
    <QuotaPanel aria-label="팀 할당량">
      <SectionTitle>팀 할당량{quota?.vcpu.limit ? ` · ${quotaTierLabel(quota.vcpu.limit)}` : ''}</SectionTitle>
      <QuotaRows>
        <QuotaLine label="vCPU" usage={quota?.vcpu} />
        <QuotaLine label="RAM" usage={quota?.ram_gb} suffix=" GB" />
        <QuotaLine label="SSD" usage={quota?.ssd_gb} suffix=" GB" />
      </QuotaRows>
      <QuotaFoot>
        <span>{quota ? (quota.vcpu.used >= quota.vcpu.limit ? (demoMode ? 'vCPU를 모두 쓰고 있습니다. 더 필요하면 팀 설정에서 할당량 늘리기를 요청하세요.' : 'vCPU를 모두 쓰고 있습니다.') : 'VM 할당량 사용량') : '승인된 팀의 VM 할당량이 표시됩니다.'}</span>
        {currentTeam.status === 'approved' && currentTeam.my_role === 'leader' && (
          <Button variant="secondary" icon={<Octicon name="graph" size={16} />} disabled={demoMode && quotaRequestSent !== false}
            onClick={() => demoMode ? onOpenQuotaRequest() : navigate(`/teams/${encodeURIComponent(currentTeam.id)}/settings`)}>
            {!demoMode ? '팀 사용량 보기' : quotaRequestSent ? '요청 검토 중' : '할당량 늘리기 요청'}
          </Button>
        )}
      </QuotaFoot>
    </QuotaPanel>
  );
}
