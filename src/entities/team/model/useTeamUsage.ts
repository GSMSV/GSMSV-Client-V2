import { useCallback } from 'react';
import { ApiRequestError } from '../../../shared/api';
import { isDemoMode } from '../../../shared/demo';
import { useLoadable } from '../../../shared/lib';
import { getTeamUsage } from '../api/getTeamUsage';
import type { TeamDetail } from './types';

/** 팀 상세와 별도로 갱신한다. 승인 전이거나 데모이면 사용량 API를 호출하지 않는다. */
export function useTeamUsage(team: Pick<TeamDetail, 'id' | 'status'> | null) {
  const teamId = !isDemoMode() && team?.status === 'approved' ? team.id : undefined;
  const load = useCallback(async (signal: AbortSignal) => {
    if (!teamId) return null;
    try {
      return await getTeamUsage(teamId, signal);
    } catch (cause) {
      // 사용량 경로가 없는 서버만 목록 조회로 대체한다. 권한 오류는 재요청하지 않는다.
      if (cause instanceof ApiRequestError && cause.status === 404) return null;
      throw cause;
    }
  }, [teamId]);
  const [state, reload] = useLoadable(load, Boolean(teamId));
  const usage = state.value?.team_id === teamId ? state.value : null;
  const unavailable = Boolean(teamId) && !state.loading && !state.error && state.value === null;
  return {
    usage, unavailable, reload,
    loading: Boolean(teamId) && state.loading,
    error: Boolean(teamId) && (state.error || unavailable),
  };
}
