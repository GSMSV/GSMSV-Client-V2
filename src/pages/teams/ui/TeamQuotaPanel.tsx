import { useTeamUsage, type TeamDetail, type TeamQuotaUsage } from '../../../entities/team';
import { isDemoMode } from '../../../shared/demo';
import { VisuallyHidden } from '../../../shared/ui/a11y';
import { Button } from '../../../shared/ui/controls';
import { Octicon } from '../../../shared/ui/icons';
import { SectionTitle } from '../../../shared/ui/typography';
import { quotaState, quotaTierLabel } from '../model/teamsHomeModel';
import { Meter, MeterFill, Muted, Panel, QuotaFooter, QuotaLabel, QuotaRow, QuotaRows } from './teamSettingsStyles';

function QuotaMeter({ label, amount, unit = '' }: { label: string; amount: TeamQuotaUsage; unit?: string }) {
  const { used, limit } = amount;
  const { value, percent } = quotaState(amount);
  const text = `${value}${unit}`;
  return (
    <QuotaRow>
      <QuotaLabel><span>{label}</span><span>{text}</span></QuotaLabel>
      <Meter>
        <VisuallyHidden as="meter" aria-label={`${label} 할당량`} min={0} max={Math.max(limit, 1)}
          value={Math.min(used, limit)} aria-valuetext={text} />
        <MeterFill $percent={Math.min(100, percent)} $warning={percent >= 100} />
      </Meter>
    </QuotaRow>
  );
}

const measuredAt = new Intl.DateTimeFormat('ko-KR', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Seoul',
});

interface TeamQuotaPanelProps {
  team: TeamDetail;
  quotaRequestSent: boolean;
  onRequest: () => void;
}

export function TeamQuotaPanel({ team, quotaRequestSent, onRequest }: TeamQuotaPanelProps) {
  const demoMode = isDemoMode();
  const approved = team.status === 'approved';
  const { usage, loading, error, reload } = useTeamUsage(team);
  const vm = usage?.vm ?? team.quota?.vm;

  return (
    <Panel aria-labelledby="team-quota-title">
      <SectionTitle id="team-quota-title">팀 할당량 · {approved ? vm ? quotaTierLabel(vm.vcpu.limit) : 'VM' : '승인 대기'}</SectionTitle>
      {vm ? (
        <QuotaRows>
          <QuotaMeter label="vCPU" amount={vm.vcpu} />
          <QuotaMeter label="RAM" amount={vm.ram_gb} unit=" GB" />
          <QuotaMeter label="SSD" amount={vm.ssd_gb} unit=" GB" />
        </QuotaRows>
      ) : !approved && <Muted>팀이 승인되면 VM 할당량이 표시됩니다.</Muted>}
      {usage && (
        <>
          <QuotaRows>
            <QuotaMeter label="Database 개수" amount={usage.db.count} />
            <QuotaMeter label="전용형 Database 개수" amount={usage.db.dedicated} />
            <QuotaMeter label="공유형 DB 저장 용량" amount={usage.db.storage_gb} unit=" GB" />
            {usage.db.write_locked && <Muted role="alert">공유형 DB 쓰기가 제한되어 있습니다. 저장 용량을 확인해 주세요.</Muted>}
            <QuotaMeter label="앱 개수" amount={usage.app.count} />
            <QuotaMeter label="앱 메모리" amount={usage.app.memory_mb} unit=" MB" />
            <QuotaMeter label="상시 실행 앱" amount={usage.app.always_on} />
          </QuotaRows>
          <Muted>{usage.updated_at
            ? `DB 용량 측정 시각 · ${measuredAt.format(new Date(usage.updated_at))} (한국 시간)`
            : 'DB 용량 측정 시각이 아직 없습니다.'}</Muted>
        </>
      )}
      {demoMode ? (
        <QuotaFooter>
          <Muted role={quotaRequestSent ? 'status' : undefined}>
            {quotaRequestSent ? '할당량 요청을 보냈습니다. 관리자가 승인하면 팀원 전원에게 알립니다.' : '할당량 늘리기는 관리자가 승인합니다.'}
          </Muted>
          <Button variant="secondary" disabled={!approved || (team.my_role !== 'leader' && team.my_role !== 'devops') || quotaRequestSent}
            onClick={onRequest} icon={<Octicon name="graph" size={16} />}>
            {quotaRequestSent ? '요청 검토 중' : '할당량 늘리기 요청'}
          </Button>
        </QuotaFooter>
      ) : approved && (
        <QuotaFooter>
          <Muted role={error ? 'alert' : 'status'}>
            {error ? '팀 사용량을 불러오지 못했습니다.' : loading ? '팀 사용량을 불러오는 중입니다.' : '현재 사용량과 팀 한도입니다.'}
          </Muted>
          <Button variant="secondary" onClick={reload} disabled={loading} icon={<Octicon name="sync" size={16} />}>
            {error ? '사용량 다시 불러오기' : '사용량 새로고침'}
          </Button>
        </QuotaFooter>
      )}
    </Panel>
  );
}
