import type { NavigateFunction } from 'react-router';
import type { MyQuota } from '../../entities/quota';
import type { DemoVm } from '../../entities/vm';
import { Button } from '../../shared/ui/controls';
import { LoadingCard } from '../../shared/ui/feedback';
import { Octicon } from '../../shared/ui/icons';
import { Description as CardDescription, SectionTitle } from '../../shared/ui/typography';
import { formatQuota, formatRemaining, formatVmDaysRemaining, formatVmQuotaSummary, type Loadable } from './homeModel';
import {
  CardActions,
  CardName,
  QuotaLabel,
  QuotaMetric,
  QuotaMetrics,
  QuotaPanel,
  QuotaValue,
  ResourceLink,
  ResourceTable,
  ResourceTableEmpty,
  ResourceTableHeader,
  Section,
  VmActions,
  VmCell,
  VmCellLabel,
  VmNameCell,
  VmPanel,
  VmTable,
  VmTableHeader,
  VmTableRow,
} from './styles';

interface VmSectionProps {
  demoMode: boolean;
  quota: Loadable<MyQuota>;
  activePersonalVms: DemoVm[];
  personalVmCreateDisabled: boolean;
  personalVmCreateReason: string | undefined;
  navigate: NavigateFunction;
}

/** 데모에서는 내 VM 표를, 실제 모드에서는 개인 VM 할당량과 목록 안내를 보여 준다. */
export function VmSection({ demoMode, quota, activePersonalVms, personalVmCreateDisabled, personalVmCreateReason, navigate }: VmSectionProps) {
  return demoMode ? <VmPanel as="section" aria-labelledby="home-vm-title">
    <SectionTitle id="home-vm-title">내 VM{quota.value ? ` · ${formatVmQuotaSummary(quota.value.vm)}` : ''}</SectionTitle>
    {activePersonalVms.length ? <VmTable role="table" aria-label="내 VM 목록">
      <VmTableHeader role="row"><span role="columnheader">VM</span><span role="columnheader">상태</span><span role="columnheader">Resources</span><span role="columnheader">가동 시간</span><span role="columnheader">남은 기간</span><span role="columnheader">관리</span></VmTableHeader>
      {activePersonalVms.map(vm => {
        const remaining = formatVmDaysRemaining(vm.expiresAt);
        return <VmTableRow key={vm.id} role="row">
          <VmNameCell role="cell"><Octicon name="server" size={16} aria-hidden="true" /><ResourceLink onClick={() => navigate(`/vms/${encodeURIComponent(vm.id)}`)}>{vm.name}</ResourceLink></VmNameCell>
          <VmCell role="cell" $tone={vm.status === 'running' ? 'primary' : undefined}><VmCellLabel>상태</VmCellLabel>{vm.status === 'running' ? '실행 중' : '중지됨'}</VmCell>
          <VmCell role="cell"><VmCellLabel>Resources</VmCellLabel>{vm.cpu} vCPU · {vm.memory} GB · {vm.disk} GB</VmCell>
          <VmCell role="cell"><VmCellLabel>가동 시간</VmCellLabel>{vm.status === 'running' ? '2일 19시간' : '정지 상태'}</VmCell>
          <VmCell role="cell" $tone={remaining.soon ? 'primary' : undefined}><VmCellLabel>남은 기간</VmCellLabel>{remaining.label}</VmCell>
          <VmActions role="cell">
            <Button variant="ghost" aria-label={`${vm.name} 관리`} icon={<Octicon name="chevron-right" size={16} />} onClick={() => navigate(`/vms/${encodeURIComponent(vm.id)}`)} />
            <Button variant="ghost" aria-label={`${vm.name} 전원`} onClick={() => navigate(`/vms/${encodeURIComponent(vm.id)}`)}>전원</Button>
          </VmActions>
        </VmTableRow>;
      })}
    </VmTable> : <ResourceTableEmpty>아직 생성한 VM이 없습니다. VM 만들기를 눌러 첫 VM을 만들어 보세요.</ResourceTableEmpty>}
  </VmPanel> : <Section>
    <SectionTitle>VM</SectionTitle>
    <QuotaPanel>
      <CardActions>
        <CardName>개인 할당량</CardName>
        <Button variant="primary" disabled={personalVmCreateDisabled} title={personalVmCreateReason ?? (!demoMode ? 'VM 생성 API 계약이 아직 없습니다' : undefined)} onClick={() => navigate('/vms/new')}>VM 만들기</Button>
      </CardActions>
      {quota.value ? <QuotaMetrics>
        <QuotaMetric><QuotaLabel>vCPU</QuotaLabel><QuotaValue>{formatQuota(quota.value.vm.vcpu)}</QuotaValue><CardDescription>최대 생성 {quota.value.vm.max_creatable.vcpu ?? '—'} vCPU · 잔여 {formatRemaining(quota.value.vm.vcpu)}</CardDescription></QuotaMetric>
        <QuotaMetric><QuotaLabel>RAM</QuotaLabel><QuotaValue>{formatQuota(quota.value.vm.ram_gb)} GB</QuotaValue><CardDescription>최대 생성 {quota.value.vm.max_creatable.ram_gb ?? '—'} GB · 잔여 {formatRemaining(quota.value.vm.ram_gb)} GB</CardDescription></QuotaMetric>
        <QuotaMetric><QuotaLabel>SSD</QuotaLabel><QuotaValue>{formatQuota(quota.value.vm.ssd_gb)} GB</QuotaValue><CardDescription>최대 생성 {quota.value.vm.max_creatable.ssd_gb ?? '—'} GB · 잔여 {formatRemaining(quota.value.vm.ssd_gb)} GB</CardDescription></QuotaMetric>
      </QuotaMetrics> : quota.loading ? <LoadingCard height={96} /> : <CardDescription>개인 할당량을 불러오지 못했습니다. 새로고침을 눌러 다시 시도해 주세요.</CardDescription>}
    </QuotaPanel>
    <ResourceTable aria-label="내 VM 목록">
      <ResourceTableHeader><span>이름</span><span>상태</span><span>자원</span><span>만료일</span></ResourceTableHeader>
      <ResourceTableEmpty>VM 목록 계약이 공개되면 실제 상태와 만료일을 표시합니다. 현재 확인 가능한 VM 목록 API는 없습니다.</ResourceTableEmpty>
    </ResourceTable>
  </Section>;
}
