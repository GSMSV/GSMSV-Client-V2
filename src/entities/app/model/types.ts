import type { ApiResult } from '../../../shared/api';

export interface AppPermissions {
  view: boolean;
  update: boolean;
  extend: boolean;
  delete: boolean;
  [permission: string]: boolean;
}

export interface AppOwner {
  type: 'user' | 'team';
  id: string;
  name: string;
}

export interface AppSummary {
  grn: string;
  id: string;
  name: string;
  owner: AppOwner;
  status: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  expires_at: string;
  permissions: AppPermissions;
}

export interface AppEnvironment {
  id: string;
  name: string;
}

export interface AppDetail extends AppSummary {
  envs: AppEnvironment[];
  services: string[];
  domains: string[];
  deployments: string[];
}

export type AppPage = ApiResult<'listPersonalApps'>;

export interface AppListItem extends AppSummary {
  demoDetails?: {
    repository: string;
    branch: string;
    serviceCount: number;
    environmentCount: number;
    memoryMb: number;
  };
}
