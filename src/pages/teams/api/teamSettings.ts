import { getTeam, listWorkspaceTeams, type DemoStudentAccount, type TeamDetail, type TeamSummary } from '../../../entities/team';
import { isDemoMode, simulateDemoRequest } from '../../../shared/demo';
import { cancelTeamInvitation, inviteTeamMember, listTeamInvitations, type TeamInvitation } from './teamInvitations';

export interface TeamSettings {
  team: TeamDetail;
  disbandPending: boolean;
  teams: TeamSummary[];
  invitations: TeamInvitation[];
  inviteLoadError: boolean;
  quotaRequestSent: boolean;
  findStudent?: (email: string) => DemoStudentAccount | undefined;
}

async function loadDemoSettings(teamId: string, signal: AbortSignal): Promise<TeamSettings> {
  await simulateDemoRequest('team-settings', signal);
  const [demo, vm, teams] = await Promise.all([
    import('../../../entities/team'),
    import('../../../entities/vm'),
    listWorkspaceTeams(signal),
  ]);
  signal.throwIfAborted();
  const team = demo.getDemoTeam(teamId);
  if (!team) throw new Error('TEAM_NOT_FOUND');
  const quota = vm.getDemoVmQuota(vm.getDemoVmState(), teamId);
  return {
    team: team.quota ? { ...team, quota: { vm: {
      vcpu: { used: quota.cpu, limit: quota.cpuLimit },
      ram_gb: { used: quota.memory, limit: quota.memoryLimit },
      ssd_gb: { used: quota.disk, limit: quota.diskLimit },
    } } } : team,
    teams,
    disbandPending: Boolean(team.demoDisbandPending),
    invitations: demo.listDemoTeamInvitations(teamId),
    inviteLoadError: false,
    quotaRequestSent: demo.listDemoTeamQuotaRequests(teamId).length > 0,
    findStudent: demo.findDemoStudentAccount,
  };
}

export async function loadTeamSettings(teamId: string, signal: AbortSignal): Promise<TeamSettings> {
  if (isDemoMode()) return loadDemoSettings(teamId, signal);
  const [team, teams] = await Promise.all([getTeam(teamId, signal), listWorkspaceTeams(signal)]);
  signal.throwIfAborted();
  const settings: TeamSettings = { team, teams, disbandPending: false, invitations: [], inviteLoadError: false, quotaRequestSent: false };
  if (team.permissions.invite_member) {
    try {
      settings.invitations = await listTeamInvitations(teamId, signal);
    } catch {
      // 팀 상세는 유효하므로 초대 목록에만 오류를 표시한다.
      signal.throwIfAborted();
      settings.inviteLoadError = true;
    }
  }
  return settings;
}

export async function sendInvitation(teamId: string, email: string) {
  if (isDemoMode()) {
    const { inviteDemoTeamMember } = await import('../../../entities/team');
    inviteDemoTeamMember(teamId, email);
  } else {
    await inviteTeamMember(teamId, email);
  }
}

export async function cancelInvitation(teamId: string, invitationId: string) {
  if (isDemoMode()) {
    const { cancelDemoTeamInvitation } = await import('../../../entities/team');
    cancelDemoTeamInvitation(teamId, invitationId);
  } else {
    await cancelTeamInvitation(teamId, invitationId);
  }
}
