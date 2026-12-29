import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import type { NodeVmState } from '../model/infrastructureModel';
import {
  filterVmRows, getClassificationLabel, getNodeVmRows, getResourceRows, getStatusTone, pageSize, paginateVmRows,
} from '../model/adminVmRows';
import type { AdminResource, InfraNode, DemoVmDetails } from '../../../entities/infra-node';
import { Button, SelectField, TextField } from '../../../shared/ui/controls';
import { Pagination } from '../../../shared/ui/data-display';
import { StatusBadge } from '../../../shared/ui/feedback';
import { Octicon, type OcticonName } from '../../../shared/ui/icons';
import {
  Page,
  Tabs,
  Tab,
  Surface,
  Filters,
  FilterField,
  FilterActions,
  TabsAction,
  RowAction,
  TableViewport,
  Table,
  TableRow,
  HeaderCell,
  Cell,
  RowSelect,
  PaginationViewport,
  MissingValue,
  EmptyState,
  DetailGrid,
  DetailCard,
  DetailTitle,
  DetailRows,
  DetailRow,
  DetailValue,
  OrphanItem,
  OrphanIcon,
  OrphanCopy,
  OrphanName,
  OrphanText,
  DetailActions,
  Unsupported,
} from './adminAllVmsStyles';
import { Caption, SectionTitle } from '../../../shared/ui/typography';

export interface AdminAllVmsContentProps {
  resources: AdminResource[];
  nodes: InfraNode[];
  nodeVmStates: Record<string, NodeVmState>;
  expiringGrns?: string[];
  demoVmDetails?: Record<string, DemoVmDetails>;
  onDemoPowerAction?: (grn: string, powerState: 'running' | 'stopped') => void;
  onOpenDetails?: (grn: string) => void;
  onRefresh: () => void;
  refreshDisabled: boolean;
}

function getIcon(name: OcticonName) {
  return <Octicon name={name} size={16} aria-hidden="true" />;
}

export function AdminAllVmsContent({ resources, nodes, nodeVmStates, expiringGrns, demoVmDetails, onDemoPowerAction, onOpenDetails, onRefresh, refreshDisabled }: AdminAllVmsContentProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const expiringOnly = searchParams.get('expires') === 'soon' && expiringGrns !== undefined;
  const [searchDraft, setSearchDraft] = useState('');
  const [nodeDraft, setNodeDraft] = useState('all');
  const [statusDraft, setStatusDraft] = useState('all');
  const [search, setSearch] = useState('');
  const [nodeFilter, setNodeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [nodeMode, setNodeMode] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const allRows = useMemo(() => nodeMode ? getNodeVmRows(nodes, nodeVmStates, resources) : getResourceRows(resources), [nodeMode, nodes, nodeVmStates, resources]);
  const nodeOptions = useMemo(() => [
    { value: 'all', label: '모든 Node' },
    ...Array.from(new Set([...nodes.map(node => node.node), nodeDraft, nodeFilter].filter(value => value !== 'all')))
      .map(node => ({ value: node, label: node })),
  ], [nodeDraft, nodeFilter, nodes]);
  const statusOptions = useMemo(() => [
    { value: 'all', label: '모든 상태' },
    ...Array.from(new Set([...allRows.map(row => row.status), statusDraft, statusFilter].filter(value => value !== 'all')))
      .sort().map(status => ({ value: status, label: status })),
  ], [allRows, statusDraft, statusFilter]);
  const filteredRows = useMemo(() => filterVmRows(allRows, {
    search,
    node: nodeFilter,
    status: statusFilter,
    expiringGrns: expiringOnly ? expiringGrns : undefined,
    details: demoVmDetails,
  }), [allRows, demoVmDetails, expiringGrns, expiringOnly, nodeFilter, search, statusFilter]);
  const { pageCount, safePage, visibleRows, selectedRow } = paginateVmRows(filteredRows, page, selectedKey);
  const selectedDetails = selectedRow?.grn ? demoVmDetails?.[selectedRow.grn] : undefined;
  const selectedNodeState = selectedRow?.node ? nodeVmStates[selectedRow.node] : undefined;
  const selectedNodeVm = selectedRow?.nodeVm ?? selectedNodeState?.items.find(item => selectedRow.grn && item.grn === selectedRow.grn)
    ?? selectedNodeState?.items.find(item => selectedRow.vmid != null && item.vmid === selectedRow.vmid && !item.grn);
  const selectedNode = nodes.find(node => node.node === selectedRow?.node);
  const unownedNodeVms = nodes.flatMap(node => (nodeVmStates[node.node]?.items ?? [])
    .filter(item => item.classification !== 'managed')
    .map(item => ({ node: node.node, item })));
  const scopedNodes = nodeFilter === 'all' ? nodes : nodes.filter(node => node.node === nodeFilter);
  const nodeListsLoading = nodeMode && scopedNodes.some(node => node.online && nodeVmStates[node.node]?.loading);
  const nodeListsWithErrors = nodeMode ? scopedNodes.filter(node => !node.online || nodeVmStates[node.node]?.error || nodeVmStates[node.node]?.unavailable) : [];
  const nodeListsUnavailable = nodeMode && scopedNodes.length > 0 && nodeListsWithErrors.length === scopedNodes.length;

  const applyFilters = () => {
    setSearch(searchDraft);
    setNodeFilter(nodeDraft);
    setStatusFilter(statusDraft);
    setPage(1);
    setSelectedKey(null);
  };

  const changeViewMode = (nextNodeMode: boolean, node?: string | null, key?: string) => {
    setNodeMode(nextNodeMode);
    setNodeDraft(node ?? 'all');
    setNodeFilter(node ?? 'all');
    setStatusDraft('all');
    setStatusFilter('all');
    if (key) {
      setSearchDraft('');
      setSearch('');
      const targetIndex = getNodeVmRows(nodes, nodeVmStates, resources)
        .filter(row => row.node === node)
        .findIndex(row => row.key === key);
      setPage(targetIndex < 0 ? 1 : Math.floor(targetIndex / pageSize) + 1);
    } else {
      setPage(1);
    }
    setSelectedKey(key ?? null);
  };

  const changePage = (nextPage: number) => {
    setPage(nextPage);
    setSelectedKey(null);
  };

  const clearExpiringFilter = () => {
    setSearchParams(current => {
      const next = new URLSearchParams(current);
      next.delete('expires');
      return next;
    });
  };

  return (
    <Page>
      <Tabs aria-label="VM 보기 방식">
        <Tab type="button" $active={!nodeMode && !expiringOnly} aria-current={!nodeMode && !expiringOnly ? 'page' : undefined} onClick={() => { changeViewMode(false); clearExpiringFilter(); }}>
          전체 <span>{resources.length}</span>
        </Tab>
        <Tab
          type="button"
          $active={expiringOnly}
          aria-current={expiringOnly ? 'page' : undefined}
          disabled={expiringGrns === undefined}
          title={expiringGrns === undefined ? 'VM 만료일 API가 없어 만료 임박 항목을 계산할 수 없습니다.' : undefined}
          onClick={() => {
            changeViewMode(false);
            setSearchParams(current => {
              const next = new URLSearchParams(current);
              if (expiringOnly) next.delete('expires');
              else next.set('expires', 'soon');
              return next;
            });
            setPage(1);
            setSelectedKey(null);
          }}
        >
          만료 임박 <span>{expiringGrns?.length ?? '—'}</span>
        </Tab>
        <Tab type="button" $active={nodeMode} aria-current={nodeMode ? 'page' : undefined} onClick={() => { changeViewMode(true); clearExpiringFilter(); }}>
          Node별 보기
        </Tab>
        <TabsAction><Button variant="secondary" icon={getIcon('sync')} onClick={onRefresh} disabled={refreshDisabled}>새로고침</Button></TabsAction>
      </Tabs>

      <Surface>
        <SectionTitle>VM 찾기</SectionTitle>
        <Filters onSubmit={event => { event.preventDefault(); applyFilters(); }}>
          <FilterField>
            <TextField
              label="검색"
              value={searchDraft}
              placeholder="VM 이름, 소유자 이메일 또는 사용 목적"
              onChange={event => setSearchDraft(event.currentTarget.value)}
            />
          </FilterField>
          <FilterField>
            <SelectField label="Node" value={nodeDraft} options={nodeOptions} onChange={setNodeDraft} />
          </FilterField>
          <FilterField>
            <SelectField label="상태" value={statusDraft} options={statusOptions} onChange={setStatusDraft} />
          </FilterField>
          <FilterActions><Button type="submit" variant="secondary" icon={getIcon('filter')}>필터 적용</Button></FilterActions>
        </Filters>
      </Surface>

      <Surface>
        <SectionTitle>VM 목록</SectionTitle>
        {nodeListsWithErrors.length > 0 && nodeMode && (
          <Caption>일부 Node의 VM 목록을 확인할 수 없습니다. 표시된 결과는 확인이 끝난 Node 기준입니다.</Caption>
        )}
        {visibleRows.length > 0 ? (
          <TableViewport>
            <Table aria-label="전체 VM 목록">
              <thead>
                <TableRow $header>
                  <HeaderCell scope="col">VM / 소유자</HeaderCell>
                  <HeaderCell scope="col">Node</HeaderCell>
                  <HeaderCell scope="col">상태</HeaderCell>
                  <HeaderCell scope="col">만료일</HeaderCell>
                  <HeaderCell scope="col">사용 목적</HeaderCell>
                  <HeaderCell scope="col">관리</HeaderCell>
                </TableRow>
              </thead>
              <tbody>
                {visibleRows.map(row => (
                  <TableRow key={row.key} $selected={selectedRow?.key === row.key}>
                    <Cell><RowSelect type="button" aria-label={`${row.name}, ${row.ownerEmail} 선택`} aria-pressed={selectedRow?.key === row.key} onClick={() => setSelectedKey(row.key)}>{row.name} · {row.resource?.owner_email === 'GSM Connect' ? '팀 GSM Connect' : row.ownerEmail}</RowSelect></Cell>
                    <Cell $muted>{row.node ?? '—'}</Cell>
                    <Cell title={row.status} $primary={getStatusTone(row.status) === 'primary'} $danger={getStatusTone(row.status) === 'danger'} $muted={getStatusTone(row.status) === 'neutral'}>{row.status}</Cell>
                    <Cell $muted>{demoVmDetails?.[row.grn ?? '']?.expiresAt?.slice(0, 10) ?? <MissingValue title="현재 VM API 응답에 만료일이 없습니다">—</MissingValue>}</Cell>
                    <Cell $muted>{demoVmDetails?.[row.grn ?? '']?.purpose ?? <MissingValue title="현재 VM API 응답에 사용 목적이 없습니다">—</MissingValue>}</Cell>
                    <Cell $primary={selectedRow?.key === row.key}><RowAction type="button" onClick={() => {
                      setSelectedKey(row.key);
                      if (row.resource) onOpenDetails?.(row.resource.grn);
                    }}>{getIcon('arrow-right')}상세 열기</RowAction></Cell>
                  </TableRow>
                ))}
              </tbody>
            </Table>
          </TableViewport>
        ) : (
          <EmptyState>
            {nodeListsLoading ? 'Node별 VM 목록을 불러오는 중입니다.'
              : nodeMode && nodes.length === 0 ? '조회된 Node가 없습니다.'
                : nodeListsUnavailable ? '현재 Node의 VM 목록을 확인할 수 없습니다.'
                  : allRows.length === 0 ? '조회된 VM이 없습니다.' : '필터 결과가 없습니다.'}
          </EmptyState>
        )}
        {filteredRows.length > 0 && (
          <PaginationViewport><Pagination
            page={safePage}
            pageCount={pageCount}
            summary={`${filteredRows.length}개 중 ${(safePage - 1) * pageSize + 1}–${Math.min(safePage * pageSize, filteredRows.length)}`}
            onPageChange={changePage}
          /></PaginationViewport>
        )}
      </Surface>

      <DetailGrid>
        <DetailCard aria-label="선택한 VM">
          <DetailTitle>{selectedRow?.name ?? 'VM을 선택하세요'}</DetailTitle>
          {selectedRow ? (
            <>
              <DetailRows>
                <DetailRow><span>소유자</span><DetailValue>{selectedDetails ? selectedRow.ownerEmail.includes('@') ? `${selectedDetails.ownerName} · ${selectedRow.ownerEmail}` : selectedDetails.ownerName : selectedRow.ownerEmail}</DetailValue></DetailRow>
                <DetailRow><span>전원 상태</span><DetailValue>{selectedRow.resource?.power_state === 'running' ? '실행 중' : selectedRow.resource?.power_state === 'stopped' ? '정지' : selectedRow.resource?.power_state ?? '—'}{selectedRow.node ? ` · ${selectedRow.node}` : ''}</DetailValue></DetailRow>
                <DetailRow><span>Resources</span><DetailValue>{selectedDetails ? `${selectedDetails.vcpu} vCPU · RAM ${selectedDetails.ramGb} GB · SSD ${selectedDetails.diskGb} GB` : <Unsupported title="현재 관리자 VM API에서 리소스 사양을 제공하지 않습니다">API에서 제공하지 않음</Unsupported>}</DetailValue></DetailRow>
              </DetailRows>
              <DetailActions>
                <Button variant="secondary" icon={getIcon('server')} disabled={!selectedRow.resource || !onOpenDetails} title={!onOpenDetails ? '이 화면에서는 VM 상세 관리 기능을 아직 사용할 수 없습니다.' : undefined} onClick={() => { if (selectedRow.resource) onOpenDetails?.(selectedRow.resource.grn); }}>상세 관리</Button>
                <Button variant="secondary" icon={getIcon('stop')} disabled={!selectedRow.resource || !onDemoPowerAction || selectedRow.resource.power_state === 'stopped'} title={!onDemoPowerAction ? '이 화면에서는 VM 종료 기능을 아직 사용할 수 없습니다.' : undefined} onClick={() => selectedRow.grn && onDemoPowerAction?.(selectedRow.grn, 'stopped')}>종료</Button>
                <Button variant="secondary" icon={getIcon('sync')} disabled={!selectedRow.resource || !onDemoPowerAction} title={!onDemoPowerAction ? '이 화면에서는 VM 재시작 기능을 아직 사용할 수 없습니다.' : undefined} onClick={() => selectedRow.grn && onDemoPowerAction?.(selectedRow.grn, 'running')}>재시작</Button>
              </DetailActions>
            </>
          ) : <Caption>검색 조건에 맞는 VM을 선택하면 계약된 정보를 표시합니다.</Caption>}
        </DetailCard>

        <DetailCard aria-label="Node별 보기에서 확인">
          <DetailTitle>Node별 보기에서 확인</DetailTitle>
          {unownedNodeVms.length > 0 ? unownedNodeVms.map(({ node, item }) => (
            <OrphanItem key={`${node}:${item.vmid}`}>
              <OrphanIcon>{getIcon('alert')}</OrphanIcon>
              <OrphanCopy>
                <OrphanName>{item.proxmox_name} · {getClassificationLabel(item.classification)}</OrphanName>
                <OrphanText>{item.classification === 'orphan' ? '가상화 서버에는 있지만 서비스의 소유 정보가 없는 VM입니다.' : '가상화 서버에는 있지만 서비스에서 관리하지 않는 VM입니다.'}</OrphanText>
                <Caption>{node} · {item.grn ? `VMID ${item.vmid}` : 'Node별 보기에만 표시'}</Caption>
                <StatusBadge tone="neutral">{item.classification === 'orphan' ? '고아' : '미관리'}</StatusBadge>
                <FilterActions><Button variant="secondary" icon={getIcon('server')} onClick={() => { changeViewMode(true, node, `${node}:${item.vmid}`); clearExpiringFilter(); }}>Node별 보기</Button></FilterActions>
              </OrphanCopy>
            </OrphanItem>
          )) : !selectedRow ? <Caption>VM을 선택하면 해당 Node의 목록을 확인합니다.</Caption>
            : selectedNodeState?.unavailable ? <Caption>Node 정보를 확인할 수 없어 VM 목록을 불러오지 않았습니다.</Caption>
              : selectedNodeState?.loading ? <Caption>Node의 VM 목록을 불러오는 중입니다.</Caption>
                : selectedNodeState?.error ? <Caption>Node의 VM 목록을 불러오지 못했습니다. 새로고침 후 다시 확인해 주세요.</Caption>
                  : selectedNodeVm ? (
                    <>
                      <DetailRows>
                        <DetailRow><span>{selectedNodeVm.proxmox_name} · {selectedNodeVm.grn ? selectedNodeVm.grn : `VMID ${selectedNodeVm.vmid}`}</span><DetailValue>{getClassificationLabel(selectedNodeVm.classification)}</DetailValue></DetailRow>
                        <DetailRow><span>{selectedRow.node ?? 'Node'}</span><DetailValue>{selectedNode?.online ? '온라인' : selectedNode ? '오프라인' : '—'}</DetailValue></DetailRow>
                      </DetailRows>
                      <FilterActions><Button variant="secondary" icon={getIcon('server')} onClick={() => { changeViewMode(true, selectedRow.node, selectedNodeVm ? `${selectedRow.node}:${selectedNodeVm.vmid}` : undefined); clearExpiringFilter(); }}>Node별 보기</Button></FilterActions>
                    </>
                  ) : <Caption>이 VM의 Node 분류 정보를 찾을 수 없습니다.</Caption>}
        </DetailCard>
      </DetailGrid>
      {demoVmDetails ? null : <Caption>만료일·사용 목적·사양과 VM 조작은 현재 관리자 API 응답에 포함되지 않습니다.</Caption>}
    </Page>
  );
}
