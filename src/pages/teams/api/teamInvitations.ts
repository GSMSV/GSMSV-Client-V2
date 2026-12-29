import { callApi, collectPages, type ApiResult } from '../../../shared/api';

export type TeamInvitation = ApiResult<'listInvitations'>['items'][number];

export async function listTeamInvitations(teamId: string, signal?: AbortSignal): Promise<TeamInvitation[]> {
  return collectPages(query => callApi('listInvitations', { path: { team_id: teamId }, query, signal }));
}

export function inviteTeamMember(teamId: string, email: string, signal?: AbortSignal) {
  return callApi('inviteMember', { path: { team_id: teamId }, body: { email }, signal });
}

export function cancelTeamInvitation(teamId: string, invitationId: string, signal?: AbortSignal): Promise<void> {
  return callApi('cancelInvitation', { path: { team_id: teamId, invitation_id: invitationId }, signal });
}
