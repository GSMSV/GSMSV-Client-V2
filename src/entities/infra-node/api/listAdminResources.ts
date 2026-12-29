import { callApi, collectPages } from '../../../shared/api';

export async function listAdminResources(signal?: AbortSignal) {
  const resources = await collectPages(query => callApi('listAdminResources', { query: { type: 'vm', ...query }, signal }));
  return resources.map(resource => ({
    ...resource,
    node: resource.node ?? null,
    vmid: resource.vmid ?? null,
    power_state: resource.power_state ?? null,
  }));
}
