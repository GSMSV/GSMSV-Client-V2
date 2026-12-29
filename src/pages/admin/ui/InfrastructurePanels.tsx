import type { NavigateFunction } from 'react-router';
import type { DemoInfraSnapshot } from '../../../entities/infra-node';
import { Button } from '../../../shared/ui/controls';
import { SectionTitle, TitleGroup as FailureCopy } from '../../../shared/ui/typography';
import { icon } from '../model/infrastructureModel';
import {
  CardFooter,
  FailureActions,
  FailureDetail,
  FailureIcon,
  FailureItem,
  FailureList,
  FailureMeta,
  FailureName,
  GapMessage,
  Panel,
  PanelRow,
  PanelRows,
  PanelValue,
  TwoColumns,
} from './infrastructureStyles';

type InfrastructurePanelsProps = {
  demoSnapshot: DemoInfraSnapshot | null;
  navigate: NavigateFunction;
};

export function InfrastructurePanels({ demoSnapshot, navigate }: InfrastructurePanelsProps) {
  return (
    <TwoColumns>
      <Panel>
        <SectionTitle>최근 생성 실패</SectionTitle>
        {demoSnapshot ? <FailureList>{demoSnapshot.recentFailures.map((failure, index) => (
          <FailureItem key={`${failure.name}-${failure.occurredAt}`}>
            <FailureIcon>{icon('alert')}</FailureIcon>
            <FailureCopy>
              <FailureName>{failure.name}</FailureName><FailureDetail>{failure.reason}</FailureDetail><FailureMeta>{failure.occurredAt}</FailureMeta>
              {index === 0 && <FailureActions><Button variant="secondary" icon={icon('arrow-right')} onClick={() => navigate('/admin/vms')}>전체 VM 보기</Button></FailureActions>}
            </FailureCopy>
          </FailureItem>
        ))}</FailureList> : <GapMessage>실패 이력 조회 API가 없어 최근 생성 실패 정보를 표시할 수 없습니다.</GapMessage>}
      </Panel>
      <Panel>
        <SectionTitle>오늘의 만료 요약</SectionTitle>
        <PanelRows>
          <PanelRow><span>오늘 만료</span><PanelValue>{demoSnapshot?.expiringToday ?? '—'}개</PanelValue></PanelRow>
          <PanelRow><span>3일 이내 만료</span><PanelValue>{demoSnapshot?.expiringWithinThreeDays ?? '—'}개</PanelValue></PanelRow>
          <PanelRow><span>삭제 유예 중</span><PanelValue>{demoSnapshot?.deletionGrace ?? '—'}개</PanelValue></PanelRow>
        </PanelRows>
        {demoSnapshot ? <CardFooter><span /><Button variant="secondary" icon={icon('calendar')} onClick={() => navigate('/admin/vms?expires=soon')}>만료 임박 VM 보기</Button></CardFooter> : <GapMessage>자원 만료 집계 API가 없어 수량을 표시할 수 없습니다.</GapMessage>}
      </Panel>
    </TwoColumns>
  );
}
