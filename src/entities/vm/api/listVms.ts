import { ApiRequestError, callApi, collectPages, type ApiResult } from '../../../shared/api';

export type VmSummary = ApiResult<'listVms'>['items'][number];

export async function listVms(owner: string, signal?: AbortSignal) {
  if (!owner.trim()) throw new TypeError('VM owner is required');
  const items = await collectPages(query => callApi('listVms', { query: { owner, ...query }, signal }));
  for (const vm of items) {
    if (!vm?.grn || typeof vm.name !== 'string' || !Number.isFinite(Date.parse(vm.expires_at)) ||
      ![vm.spec?.vcpu, vm.spec?.ram_gb, vm.spec?.ssd_gb].every(Number.isFinite)) {
      throw new ApiRequestError(200, 'INVALID_RESPONSE');
    }
  }
  return items;
}

export function vmStatusLabel(vm: VmSummary) {
  if (vm.status === 'active') {
    return { running: '실행 중', stopped: '중지됨', unknown: '전원 상태 미확인' }[vm.power_state];
  }
  return { creating: '생성 중', suspended: '정지됨', deleting: '삭제 중', failed: '오류' }[vm.status];
}

export function vmNetworkPath(grn: string, teamId?: string) {
  const scope = teamId ? `/teams/${encodeURIComponent(teamId)}` : '';
  return `${scope}/vms/${encodeURIComponent(grn)}/network`;
}
