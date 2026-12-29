import type { InfraNode } from '../../../entities/infra-node';
import type { DemoInfraSnapshot } from '../../../entities/infra-node';
import { Button } from '../../../shared/ui/controls';
import { Description, SectionTitle } from '../../../shared/ui/typography';
import { formatPercent, formatUptime, icon, summarizeMemory, type LoadState, type NodeVmState } from '../model/infrastructureModel';
import {
  CardFooter,
  GapMessage,
  IconBox,
  NodeCard,
  NodeCardTop,
  NodeGrid,
  NodeName,
  NodeState,
  NodeVmListArea,
  NodeVmRow,
  Section,
  SummaryEmphasis,
} from './infrastructureStyles';

type InfrastructureNodeSectionProps = {
  state: LoadState;
  nodes: InfraNode[];
  demoSnapshot: DemoInfraSnapshot | null;
  nodeVmStates: Record<string, NodeVmState>;
  expandedNode: string | null;
  toggleNodeVms: (node: string) => void;
  loadNodeVms: (node: string) => Promise<void>;
  refresh: () => void;
};

export function InfrastructureNodeSection({
  state,
  nodes,
  demoSnapshot,
  nodeVmStates,
  expandedNode,
  toggleNodeVms,
  loadNodeVms,
  refresh,
}: InfrastructureNodeSectionProps) {
  return (
    <Section>
      <SectionTitle>Node</SectionTitle>
      {state.kind === 'ready' && nodes.length === 0 ? <GapMessage>조회된 Node가 없습니다.</GapMessage> : (
        <NodeGrid>
          {nodes.map(node => (
            <NodeCard key={node.node}>
              <NodeCardTop>
                <IconBox>{icon('server')}</IconBox>
                <NodeState>{node.online ? `온라인${demoSnapshot?.nodeKinds[node.node] ? ` · ${demoSnapshot.nodeKinds[node.node]}` : ''}` : '오프라인 · 조회 실패'}</NodeState>
              </NodeCardTop>
              <NodeName>{node.node}</NodeName>
              {node.online ? (
                <>
                  <Description>CPU {node.usage ? formatPercent(node.usage.cpu_percent) : '—'} · 메모리 {summarizeMemory(node)}</Description>
                  <Description>{node.usage ? formatUptime(node.usage.uptime_sec) : '가동 시간 확인 불가'}</Description>
                  <Description>VM <SummaryEmphasis>{nodeVmStates[node.node]?.items.length ?? 0}개</SummaryEmphasis></Description>
                  <CardFooter>
                    <span />
                    <Button variant="secondary" icon={icon('arrow-right')} onClick={() => toggleNodeVms(node.node)} aria-expanded={expandedNode === node.node}>{demoSnapshot ? `VM ${nodeVmStates[node.node]?.items.length ?? 0}개 보기` : 'VM 목록 보기'}</Button>
                  </CardFooter>
                </>
              ) : (
                <>
                  <Description>CPU — · 메모리 —</Description>
                  <Description>가동 시간 확인 불가</Description>
                  <Description>마지막 조회 실패</Description>
                  <CardFooter>
                    <span />
                    <Button variant="secondary" icon={icon('sync')} onClick={refresh} disabled={state.kind === 'loading'}>다시 확인</Button>
                  </CardFooter>
                </>
              )}
              {expandedNode === node.node && (
                <NodeVmListArea aria-live="polite">
                  {nodeVmStates[node.node]?.loading ? <Description>VM 목록을 불러오는 중입니다.</Description>
                    : nodeVmStates[node.node]?.error ? <Description>VM 목록을 불러오지 못했습니다. <Button variant="ghost" onClick={() => void loadNodeVms(node.node)}>다시 시도</Button></Description>
                      : nodeVmStates[node.node]?.items.length ? nodeVmStates[node.node].items.map(vm => (
                        <NodeVmRow key={vm.vmid}><span>{vm.proxmox_name} · VMID {vm.vmid}</span><span>{vm.classification === 'managed' ? '관리 중' : vm.classification === 'orphan' ? '고아 VM' : '미관리'}</span></NodeVmRow>
                      )) : <Description>해당 노드의 VM이 없습니다.</Description>}
                </NodeVmListArea>
              )}
            </NodeCard>
          ))}
        </NodeGrid>
      )}
    </Section>
  );
}
