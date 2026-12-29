import type { ApiResult } from '../../../shared/api';

export type InfraNodeList = ApiResult<'listInfraNodes'>;
export type InfraNode = InfraNodeList['items'][number];
export type InfraAllocation = InfraNode['allocation']['vcpu'];

export interface AdminResource {
  grn: string;
  type: 'vm' | 'fn' | 'db' | 'app';
  name: string;
  node: string | null;
  vmid: number | null;
  owner_email: string;
  status: string;
  power_state: string | null;
}

export type AdminResourcePage = ApiResult<'listAdminResources'>;

export interface NodeVm {
  vmid: number;
  proxmox_name: string;
  classification: 'managed' | 'orphan' | 'unmanaged';
  grn: string | null;
}

export interface NodeVmList {
  items: NodeVm[];
}
