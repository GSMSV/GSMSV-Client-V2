import { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { getTeam, teamRoleLabel, useWorkspaceTeams, type TeamDetail } from '../../../entities/team';
import { isDemoMode, simulateDemoRequest } from '../../../shared/demo';
import { useLoadable } from '../../../shared/lib';

async function loadDemoCreation(teamId: string | undefined, signal: AbortSignal) {
  await simulateDemoRequest('apps-create', signal);
  const [profile, team, app, draft] = await Promise.all([
    import('../../../entities/profile'),
    import('../../../entities/team'),
    import('../../../entities/app'),
    import('../../../features/app/create-app'),
  ]);
  signal.throwIfAborted();
  return {
    modules: { profile, app, draft },
    currentTeam: teamId ? team.getDemoTeam(teamId) ?? null : null,
  };
}

export type DemoCreation = Awaited<ReturnType<typeof loadDemoCreation>>;
export type DemoAppDrafts = DemoCreation['modules']['draft'];

interface CreationScope {
  currentTeam: TeamDetail | null;
  modules: DemoCreation['modules'] | null;
}

export function useAppCreationScope(
  teamId: string | undefined,
  step: 'source' | 'service',
  onDemoReady: (data: DemoCreation) => void,
) {
  const navigate = useNavigate();
  const [teams] = useWorkspaceTeams();
  const load = useCallback(async (signal: AbortSignal): Promise<CreationScope> => {
    if (isDemoMode()) {
      const data = await loadDemoCreation(teamId, signal);
      signal.throwIfAborted();
      onDemoReady(data);
      return data;
    }
    return { currentTeam: teamId ? await getTeam(teamId, signal) : null, modules: null };
  }, [teamId, onDemoReady]);
  const [state, retry] = useLoadable(load);
  const currentTeam = state.value?.currentTeam ?? null;
  const teamStatus = !teamId ? 'approved' : state.loading ? 'loading' : currentTeam?.status ?? 'error';

  const scopeOptions = useMemo(() => {
    const path = step === 'source' ? '/apps/new' : '/apps/new/service';
    const option = (id: string | undefined, label: string) => ({
      id: id ?? 'personal',
      label,
      selected: id === teamId,
      onSelect: () => navigate(id ? `/teams/${encodeURIComponent(id)}${path}` : path),
    });
    const items = (teams.value ?? []).map(team =>
      option(team.id, `${team.name} · ${teamRoleLabel[team.my_role]}`));
    if (teamId && !items.some(item => item.id === teamId)) {
      const role = currentTeam?.my_role ? teamRoleLabel[currentTeam.my_role] : '관리자';
      items.push(option(teamId, currentTeam ? `${currentTeam.name} · ${role}` : '팀 Resources'));
    }
    return [option(undefined, '내 Resources'), ...items];
  }, [step, currentTeam, navigate, teamId, teams.value]);

  return { scopeOptions, currentTeam, teamStatus, demoModules: state.value?.modules, demoLoadError: state.error, retry };
}
