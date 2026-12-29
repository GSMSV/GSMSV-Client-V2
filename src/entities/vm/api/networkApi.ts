import { callApi, collectPages } from '../../../shared/api';
import { isDemoMode } from '../../../shared/demo';
import type { CreateFirewallRuleRequest } from '../model/network/types';

export async function listPortForwards(vmGrn: string, signal?: AbortSignal) {
  if (isDemoMode()) {
    const demo = await import('../model/network/demoNetworkStore');
    return demo.demoPortList(vmGrn);
  }
  return callApi('listPortForwards', { path: { vm_grn: vmGrn }, signal });
}

export async function createPortForward(
  vmGrn: string,
  input: { internal_port: number; protocol: 'tcp' | 'udp'; allowed_source?: string; description?: string },
  signal?: AbortSignal,
) {
  if (isDemoMode()) {
    const demo = await import('../model/network/demoNetworkStore');
    return demo.demoCreatePort(vmGrn, input);
  }
  return callApi('createPortForward', { path: { vm_grn: vmGrn }, body: input, signal });
}

export async function deletePortForward(vmGrn: string, portId: string, signal?: AbortSignal) {
  if (isDemoMode()) {
    const demo = await import('../model/network/demoNetworkStore');
    demo.demoDeletePort(vmGrn, portId);
    return;
  }
  await callApi('deletePortForward', { path: { vm_grn: vmGrn, port_id: portId }, signal });
}

export async function restoreDefaultPortForwards(vmGrn: string, signal?: AbortSignal) {
  if (isDemoMode()) {
    const demo = await import('../model/network/demoNetworkStore');
    return demo.demoRestorePorts(vmGrn);
  }
  return callApi('restoreDefaultPortForwards', { path: { vm_grn: vmGrn }, signal });
}

export async function listDomains(vmGrn: string, signal?: AbortSignal) {
  if (isDemoMode()) {
    const demo = await import('../model/network/demoNetworkStore');
    return demo.demoDomainList(vmGrn);
  }
  return callApi('listDomains', { path: { vm_grn: vmGrn }, signal });
}

export async function createDomain(vmGrn: string, input: { subdomain: string; internal_port: number }, signal?: AbortSignal) {
  if (isDemoMode()) {
    const demo = await import('../model/network/demoNetworkStore');
    return demo.demoCreateDomain(vmGrn, input);
  }
  return callApi('createDomain', { path: { vm_grn: vmGrn }, body: input, signal });
}

export async function updateDomain(vmGrn: string, domainId: string, input: { subdomain?: string; internal_port?: number }, signal?: AbortSignal) {
  if (isDemoMode()) {
    const demo = await import('../model/network/demoNetworkStore');
    return demo.demoUpdateDomain(vmGrn, domainId, input);
  }
  return callApi('updateDomain', { path: { vm_grn: vmGrn, domain_id: domainId }, body: input, signal });
}

export async function deleteDomain(vmGrn: string, domainId: string, signal?: AbortSignal) {
  if (isDemoMode()) {
    const demo = await import('../model/network/demoNetworkStore');
    demo.demoDeleteDomain(vmGrn, domainId);
    return;
  }
  await callApi('deleteDomain', { path: { vm_grn: vmGrn, domain_id: domainId }, signal });
}

export async function listFirewallRules(vmGrn: string, signal?: AbortSignal) {
  if (isDemoMode()) {
    const demo = await import('../model/network/demoNetworkStore');
    return demo.demoFirewallList(vmGrn);
  }
  let enabled = false;
  let perVmLimit = 0;
  const items = await collectPages(async query => {
    const page = await callApi('listFirewallRules', { path: { vm_grn: vmGrn }, query, signal });
    enabled = page.enabled;
    perVmLimit = page.limits.per_vm;
    return page;
  });
  return { enabled, items, limits: { per_vm: perVmLimit } };
}

export async function setFirewallEnabled(vmGrn: string, enabled: boolean) {
  if (!isDemoMode()) throw new Error('방화벽 켜기/끄기 API를 사용할 수 없습니다.');
  const demo = await import('../model/network/demoNetworkStore');
  if (!demo.demoSetFirewallEnabled(vmGrn, enabled)) throw new Error('방화벽 상태를 저장하지 못했습니다.');
}

export async function createFirewallRule(vmGrn: string, input: CreateFirewallRuleRequest, signal?: AbortSignal) {
  if (isDemoMode()) {
    const demo = await import('../model/network/demoNetworkStore');
    return demo.demoCreateFirewallRule(vmGrn, {
      action: input.action ?? 'accept',
      direction: input.direction ?? 'in',
      protocol: input.protocol ?? 'tcp',
      dport: input.dport ?? null,
      source: input.source ?? null,
    });
  }
  return callApi('createFirewallRule', { path: { vm_grn: vmGrn }, body: input, signal });
}

export async function deleteFirewallRule(vmGrn: string, ruleId: string, signal?: AbortSignal) {
  if (isDemoMode()) {
    const demo = await import('../model/network/demoNetworkStore');
    demo.demoDeleteFirewallRule(vmGrn, ruleId);
    return;
  }
  await callApi('deleteFirewallRule', { path: { vm_grn: vmGrn, fwrule_id: ruleId }, signal });
}
