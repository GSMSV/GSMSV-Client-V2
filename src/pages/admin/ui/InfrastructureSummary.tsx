import type { AdminResource, InfraNode } from '../../../entities/infra-node';
import type { DemoInfraSnapshot } from '../../../entities/infra-node';
import { Caption } from '../../../shared/ui/typography';
import { icon } from '../model/infrastructureModel';
import { Summary, SummaryCard, SummaryEmphasis, SummaryLabel, SummaryValue } from './infrastructureStyles';

type InfrastructureSummaryProps = {
  nodes: InfraNode[];
  onlineCount: number;
  offlineNodes: InfraNode[];
  vmResources: AdminResource[];
  runningVmCount: number;
  stoppedVmCount: number;
  unknownPowerStateCount: number;
  cloneQueue: number;
  demoSnapshot: DemoInfraSnapshot | null;
};

export function InfrastructureSummary({
  nodes,
  onlineCount,
  offlineNodes,
  vmResources,
  runningVmCount,
  stoppedVmCount,
  unknownPowerStateCount,
  cloneQueue,
  demoSnapshot,
}: InfrastructureSummaryProps) {
  return (
    <Summary aria-label="인프라 요약">
      <SummaryCard>
        <SummaryLabel>{icon('server')}온라인 Node</SummaryLabel>
        <SummaryValue>{onlineCount} / {nodes.length}</SummaryValue>
        <Caption>{offlineNodes.length > 0 ? `Node ${offlineNodes.length}개 확인 필요` : '모든 Node가 온라인입니다'}</Caption>
      </SummaryCard>
      <SummaryCard>
        <SummaryLabel>{icon('cpu')}전체 VM</SummaryLabel>
        <SummaryValue>{vmResources.length}</SummaryValue>
        <Caption>
          {unknownPowerStateCount === 0
            ? <>실행 중 <SummaryEmphasis>{runningVmCount}</SummaryEmphasis> · 정지 <SummaryEmphasis>{stoppedVmCount}</SummaryEmphasis></>
            : `전원 상태 확인 불가 ${unknownPowerStateCount}개`}
        </Caption>
      </SummaryCard>
      <SummaryCard>
        <SummaryLabel>{icon('clock')}생성 대기</SummaryLabel>
        <SummaryValue>{cloneQueue}</SummaryValue>
        <Caption>{demoSnapshot ? `현재 ${demoSnapshot.creationInProgress}건 생성 중` : 'Node별 clone queue 합계'}</Caption>
      </SummaryCard>
      <SummaryCard>
        <SummaryLabel>{icon('calendar')}만료 임박</SummaryLabel>
        <SummaryValue title={demoSnapshot ? undefined : '만료 집계 API가 제공되지 않습니다'}>{demoSnapshot?.expiringWithinThreeDays ?? '—'}</SummaryValue>
        <Caption>3일 이내 만료 예정</Caption>
      </SummaryCard>
    </Summary>
  );
}
