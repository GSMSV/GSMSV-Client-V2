import type { AdminResource, InfraNode, NodeVm } from '../../../entities/infra-node';
import { Octicon, type OcticonName } from '../../../shared/ui/icons';

export type LoadState =
  | { kind: 'loading'; nodes: InfraNode[]; resources: AdminResource[]; checkedAt: Date | null }
  | { kind: 'ready'; nodes: InfraNode[]; resources: AdminResource[]; checkedAt: Date }
  | { kind: 'error'; nodes: InfraNode[]; resources: AdminResource[]; checkedAt: Date | null; status: number | null };

export const initialState: LoadState = { kind: 'loading', nodes: [], resources: [], checkedAt: null };

export type NodeVmState = { loading: boolean; error: boolean; unavailable: boolean; items: NodeVm[] };

export function formatPercent(value: number) {
  return `${new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 0 }).format(value)}%`;
}

export function formatUptime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '가동 시간 확인 불가';
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  return days > 0 ? `가동 시간 ${days}일 ${hours}시간` : `가동 시간 ${hours}시간`;
}

export function icon(name: OcticonName) {
  return <Octicon name={name} size={16} aria-hidden="true" />;
}

export function summarizeMemory(node: InfraNode) {
  if (!node.usage) return '—';
  const total = node.usage.memory_total_gb;
  if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(node.usage.memory_used_gb)) return '—';
  return formatPercent((node.usage.memory_used_gb / total) * 100);
}
