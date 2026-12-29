import type { AdminResource, InfraNode, NodeVm } from '../../../entities/infra-node';
import type { NodeVmState } from './infrastructureModel';

export interface VmRow {
  key: string;
  node: string | null;
  name: string;
  ownerEmail: string;
  status: string;
  grn: string | null;
  vmid: number | null;
  resource?: AdminResource;
  nodeVm?: NodeVm;
}

export const pageSize = 4;

export function getStatusTone(status: string): 'neutral' | 'primary' | 'warning' | 'danger' {
  const normalized = status.trim().toLocaleLowerCase();
  if (['running', '실행 중'].includes(normalized)) return 'primary';
  if (normalized === 'expired' || normalized.startsWith('만료')) return 'danger';
  if (['pending', '대기'].includes(normalized)) return 'warning';
  return 'neutral';
}

export function getClassificationLabel(classification: NodeVm['classification']) {
  if (classification === 'managed') return '관리 중';
  if (classification === 'orphan') return '고아 VM';
  return '미관리 VM';
}

export function getResourceRows(resources: AdminResource[]): VmRow[] {
  return resources.map(resource => ({
    key: resource.grn,
    node: resource.node,
    name: resource.name,
    ownerEmail: resource.owner_email,
    status: resource.status,
    grn: resource.grn,
    vmid: resource.vmid,
    resource,
  }));
}

export function getNodeVmRows(nodes: InfraNode[], nodeVmStates: Record<string, NodeVmState>, resources: AdminResource[]): VmRow[] {
  const resourceByGrn = new Map(resources.map(resource => [resource.grn, resource]));
  return nodes.flatMap(node => (nodeVmStates[node.node]?.items ?? []).map(nodeVm => {
    const resource = nodeVm.grn ? resourceByGrn.get(nodeVm.grn) : undefined;
    return {
      key: `${node.node}:${nodeVm.vmid}`,
      node: node.node,
      name: nodeVm.proxmox_name,
      ownerEmail: resource?.owner_email ?? '—',
      status: resource?.status ?? getClassificationLabel(nodeVm.classification),
      grn: nodeVm.grn,
      vmid: nodeVm.vmid,
      resource,
      nodeVm,
    };
  }));
}

interface VmFilters {
  search: string;
  node: string;
  status: string;
  expiringGrns?: readonly string[];
  details?: Record<string, { purpose?: string | null }>;
}

export function filterVmRows(rows: VmRow[], filters: VmFilters) {
  const query = filters.search.trim().toLocaleLowerCase();
  const expiring = filters.expiringGrns && new Set(filters.expiringGrns);
  return rows.filter(row => {
    if (expiring && (!row.grn || !expiring.has(row.grn))) return false;
    if (filters.node !== 'all' && row.node !== filters.node) return false;
    if (filters.status !== 'all' && row.status !== filters.status) return false;
    if (!query) return true;
    const purpose = row.grn ? filters.details?.[row.grn]?.purpose : undefined;
    return [row.name, row.ownerEmail, row.grn, row.vmid?.toString(), purpose]
      .some(value => value?.toLocaleLowerCase().includes(query));
  });
}

export function paginateVmRows(rows: VmRow[], page: number, selectedKey: string | null) {
  const pageCount = Math.ceil(rows.length / pageSize);
  const safePage = Math.max(1, Math.min(page, pageCount));
  const visibleRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize);
  const selectedRow = visibleRows.find(row => row.key === selectedKey) ?? visibleRows[0] ?? null;
  return { pageCount, safePage, visibleRows, selectedRow };
}
