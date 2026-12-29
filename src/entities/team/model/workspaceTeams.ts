import { isDemoMode } from '../../../shared/demo';
import { useLoadable } from '../../../shared/lib';
import { getTeam } from '../api/getTeam';
import { listMyTeams } from '../api/listMyTeams';
import type { TeamDetail, TeamSummary } from './types';

/** 메뉴와 팀 화면이 공유하는 목록. 화면마다 데모 여부를 따로 판단하지 않는다. */
export async function listWorkspaceTeams(signal: AbortSignal): Promise<TeamSummary[]> {
  signal.throwIfAborted();
  if (!isDemoMode()) return listMyTeams(signal);
  const { listDemoTeams } = await import('../demo');
  signal.throwIfAborted();
  return listDemoTeams();
}

export function useWorkspaceTeams(enabled = true) {
  return useLoadable(listWorkspaceTeams, enabled);
}

export async function getWorkspaceTeam(teamId: string, signal: AbortSignal): Promise<TeamDetail> {
  signal.throwIfAborted();
  if (!isDemoMode()) return getTeam(teamId, signal);
  const { getDemoTeam } = await import('../demo');
  signal.throwIfAborted();
  const team = getDemoTeam(teamId);
  if (!team) throw new Error('TEAM_NOT_FOUND');
  return team;
}
