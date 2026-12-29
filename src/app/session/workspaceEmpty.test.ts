import { afterEach, describe, expect, it, vi } from 'vitest';
import { visitDemo } from '../../shared/testing';
import { getDemoVmDraft, getDemoVmState, isDemoVmSharedPoolBlocked, makeDemoVm, resetDemoVmDraft, saveDemoVmState } from '../../entities/vm';
import { createDemoServerlessFunction, extendDemoServerlessFunction, getDemoServerlessState, loadDemoServerlessState } from '../../entities/serverless';
import { getDemoDatabaseState } from '../../entities/database';
import { addDemoApp, demoPersonalAppOwner, getDemoAppSummaries, getDemoApps } from '../../entities/app';
import { getDemoProfile } from '../../entities/profile';
import { getDemoPersonalAppQuota, isDemoWorkspaceFirstVisit } from '../../features/demo-workspace';
import { selectDemoRole } from '../../features/auth/select-demo-role';
import { listDemoTeams, findDemoStudentAccount, getDemoTeam, setDemoTeamApproval } from '../../entities/team';
import { createDemoTeamRequest } from '../../features/team/create-team';
import { getDefaultDemoAppSourceDraft, getDemoInstalledRepositories, installDemoRepository } from '../../features/app/create-app';
import { getDemoAccountRecords, getDemoAccounts, getDemoInquiries, getDemoDbRequests, getDemoTeamRequests, getDemoAdminVms, getDemoAdminGrantCandidates } from '../../entities/demo-workflows';
import { deleteDemoAdminVm, getDemoInfraSnapshot, setDemoAdminVmPower, updateDemoAdminVmDetails } from '../../entities/infra-node';
import { listNotifications } from '../../entities/notification';

afterEach(() => { vi.unstubAllGlobals(); });

describe('fresh interactive workspace', () => {
  it('starts VM drafts without example names or purposes and resets them the same way', () => {
    visitDemo();
    expect(getDemoVmDraft('personal')).toMatchObject({ name: '', purpose: '' });
    expect(getDemoVmDraft('team', 'my-team')).toMatchObject({ name: '', purpose: '' });
    resetDemoVmDraft('personal');
    expect(getDemoVmDraft('personal')).toMatchObject({ name: '', purpose: '' });
  });
  it('has no precreated personal or team resources or requests', async () => {
    visitDemo();
    expect(getDemoVmState().vms).toEqual([]);
    expect(isDemoVmSharedPoolBlocked(getDemoVmState(), 2)).toBe(false);
    expect(getDemoServerlessState().functions).toEqual([]);
    expect(getDemoDatabaseState().databases).toEqual([]);
    expect(getDemoApps()).toEqual([]);
    expect(getDemoProfile()?.github).toBeNull();
    expect(getDemoProfile()?.cliDevices).toEqual([]);
    expect(listDemoTeams()).toEqual([]);
    expect(getDemoInquiries()).toEqual([]);
    expect(getDemoDbRequests()).toEqual([]);
    expect(getDemoTeamRequests()).toEqual([]);
    expect(getDemoAdminVms()).toEqual([]);
    expect(getDemoAdminGrantCandidates()).toEqual([]);
    expect(getDemoInfraSnapshot().resources).toEqual([]);
    expect((await listNotifications()).items).toEqual([]);
  });

  it('shows mock SSH access after VM setup', () => {
    visitDemo();
    const draft = { name: 'my-vm', purpose: 'test', cpu: 1, memory: 1, disk: 10, os: 'Linux Ubuntu 22.04 LTS' as const };
    const created = makeDemoVm(getDemoVmState(), draft, 'personal');
    expect(created.vm.sshPort).toBe(0);
    created.vm.requestedAtMs = Date.now() - 30_000;
    expect(saveDemoVmState(created.state)).toBe(true);
    const ready = getDemoVmState().vms[0];
    expect(ready.sshPort).toBe(32201);
    expect(ready.sshUser).toBe('ubuntu');
    expect(ready.internalIp).toBe('');
    expect(ready.password).toMatch(/^gsvm-demo-/);
    expect(getDemoInfraSnapshot().vmDetails[ready.grn].initialPassword).toBe(ready.password);
  });

  it('shows a user-created VM in the admin inventory', () => {
    visitDemo();
    const state = getDemoVmState();
    const created = makeDemoVm(state, { name: 'my-vm', purpose: 'study', cpu: 1, memory: 1, disk: 10, os: 'Linux Ubuntu 22.04 LTS' }, 'personal');
    expect(saveDemoVmState(created.state)).toBe(true);
    expect(getDemoInfraSnapshot().resources.map(vm => vm.name)).toEqual(['my-vm']);
    expect(getDemoAdminVms().map(vm => vm.name)).toEqual(['my-vm']);
    expect(setDemoAdminVmPower(created.vm.grn, 'running')).toBe(true);
    expect(getDemoVmState().vms.find(vm => vm.id === created.vm.id)?.status).toBe('running');
    expect(getDemoInfraSnapshot().resources[0].power_state).toBe('running');
  });

  it('keeps admin VM detail edits after the admin inventory is rebuilt from the VM store', () => {
    visitDemo();
    const created = makeDemoVm(getDemoVmState(), { name: 'my-vm', purpose: 'study', cpu: 1, memory: 1, disk: 10, os: 'Linux Ubuntu 22.04 LTS' }, 'personal');
    expect(saveDemoVmState(created.state)).toBe(true);
    const { grn } = created.vm;
    expect(updateDemoAdminVmDetails(grn, { purpose: '수업 실습', autoSnapshot: true, retainedSnapshots: 3 })).toBe(true);
    expect(getDemoVmState().vms.find(vm => vm.grn === grn)).toMatchObject({ purpose: '수업 실습', autoSnapshots: true, snapshotRetention: 3 });
    expect(getDemoInfraSnapshot().vmDetails[grn]).toMatchObject({ purpose: '수업 실습', autoSnapshot: true, retainedSnapshots: 3 });
    expect(updateDemoAdminVmDetails('grn:missing', { purpose: 'x' })).toBe(false);

    expect(deleteDemoAdminVm(grn)).toBe(true);
    expect(getDemoVmState().vms.some(vm => vm.grn === grn)).toBe(false);
    expect(getDemoInfraSnapshot().resources.some(vm => vm.grn === grn)).toBe(false);
    expect(getDemoInfraSnapshot().vmDetails[grn]).toBeUndefined();
    expect(deleteDemoAdminVm(grn)).toBe(false);
  });

  it('carries a user-created team from request to admin approval', () => {
    visitDemo();
    const team = createDemoTeamRequest('영상제작팀', '영상 서비스 운영');
    expect(getDemoTeamRequests().map(request => request.teamId)).toContain(team.id);
    expect(getDemoTeam(team.id)?.status).toBe('pending');
    expect(setDemoTeamApproval(team.id, 'approved')).toBe(true);
    expect(getDemoTeam(team.id)?.status).toBe('approved');
    expect(listDemoTeams().map(item => item.name)).toContain('영상제작팀');
    expect(getDemoProfile()?.teamName).toBe('영상제작팀');
    expect(findDemoStudentAccount('guest@example.com')?.email).toBe('guest@example.com');
    expect(findDemoStudentAccount('bad-address')).toBeUndefined();
  });

  it('starts without a GitHub repository and accepts the one the user enters', () => {
    visitDemo();
    expect(getDemoInstalledRepositories()).toEqual([]);
    expect(getDefaultDemoAppSourceDraft().repository).toBe('');
    expect(installDemoRepository('my-account/video-service')).toBe(true);
    expect(getDemoInstalledRepositories()).toEqual(['my-account/video-service']);
  });

  it('shows a user-created app with its actual creation date', () => {
    visitDemo();
    expect(getDemoPersonalAppQuota().count.used).toBe(0);
    const id = addDemoApp({
      name: 'video-service', repository: 'my-account/video-service', branch: 'main', sourceType: 'github', folder: '/', owner: demoPersonalAppOwner,
      service: { name: 'web', type: '웹', subdomain: 'video-service', memoryMb: 256, cpu: 0.25 },
    });
    expect(id).toBeTruthy();
    expect(getDemoPersonalAppQuota()).toMatchObject({ count: { used: 1 }, memory_mb: { used: 256 } });
    const summary = getDemoAppSummaries(demoPersonalAppOwner).find(app => app.id === id)!;
    expect(Math.abs(Date.parse(summary.created_at) - Date.now())).toBeLessThan(60_000);
    expect(isDemoWorkspaceFirstVisit()).toBe(false);
  });

  it('adds only identities chosen in the role selector to admin accounts', () => {
    visitDemo();
    expect(getDemoAccountRecords()).toEqual([]);
    expect(selectDemoRole('user')).toBe('/');
    expect(getDemoAccountRecords().map(account => account.id)).toEqual(['demo-student']);
    expect(selectDemoRole('admin')).toBe('/admin/infra');
    expect(getDemoAccountRecords().map(account => account.id)).toEqual(['demo-student', 'demo-admin']);
    const team = createDemoTeamRequest('영상제작팀', '영상 서비스 운영');
    expect(getDemoAccounts().find(account => account.id === 'demo-student')?.team).toContain(team.name);
  });

  it('uses current dates for a newly created and extended function', async () => {
    visitDemo();
    const id = await createDemoServerlessFunction({ name: 'my-api', description: '', runtime: 'javascript', timeoutSeconds: 30, memoryMb: 128, code: 'export default () => 1' });
    const initial = getDemoServerlessState().functions.find(fn => fn.id === id)!;
    expect(initial.expiresAt).toMatch(/^\d{4}\. \d{1,2}\. \d{1,2}\.$/);
    expect(initial.expiresAt).not.toBe('생성 후 7일');
    await extendDemoServerlessFunction(id);
    const extended = getDemoServerlessState().functions.find(fn => fn.id === id)!;
    expect(extended.expiresAt).not.toBe('2026. 10. 20.');
    expect(extended.expiresAt).not.toBe(initial.expiresAt);
  });

  it('keeps IndexedDB function data separate between workspace and fixture', async () => {
    visitDemo();
    const id = await createDemoServerlessFunction({ name: 'workspace-api', description: '', runtime: 'javascript', timeoutSeconds: 30, memoryMb: 128, code: 'export default () => 1' });
    window.location.search = '?demo=fixture';
    const fixture = await loadDemoServerlessState();
    expect(fixture.functions.some(fn => fn.id === 'welcome-api')).toBe(true);
    expect(fixture.functions.some(fn => fn.id === id)).toBe(false);
    window.location.search = '?demo=1';
    const restored = await loadDemoServerlessState();
    expect(restored.functions.some(fn => fn.id === id)).toBe(true);
    expect(restored.functions.some(fn => fn.id === 'welcome-api')).toBe(false);
  });
});
