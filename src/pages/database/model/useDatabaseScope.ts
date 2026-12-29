import { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { teamRoleLabel, useWorkspaceTeams, type TeamDetail } from '../../../entities/team';

export function useDatabaseOwner() {
  const [params] = useSearchParams();
  const owner = params.get('owner') ?? 'me';
  const teamId = owner.startsWith('team-') || owner === 'demo-team' ? owner : undefined;
  const isTeamScope = owner !== 'me';
  return { owner, teamId, isTeamScope, invalidOwner: isTeamScope && !teamId };
}

export function useDatabaseScope(path: '/databases' | '/databases/new', owner: string, detail: TeamDetail | null) {
  const navigate = useNavigate();
  const [teams, reloadTeams] = useWorkspaceTeams();
  const current = detail?.id === owner ? detail : null;
  const currentTeamName = current?.name ?? teams.value?.find(team => team.id === owner)?.name;
  const scopeLabel = current
    ? `${current.name} · ${current.my_role ? teamRoleLabel[current.my_role] : '관리자'}`
    : owner === 'me' ? '내 Resources' : '팀 Resources';

  const scopeOptions = useMemo(() => {
    const option = (id: string, label: string) => ({
      id: id === 'me' ? 'personal' : id,
      label,
      selected: id === owner,
      onSelect: () => navigate(id === 'me' ? path : `${path}?owner=${encodeURIComponent(id)}`),
    });
    const items = (teams.value ?? []).map(team => option(team.id, `${team.name} · ${teamRoleLabel[team.my_role]}`));
    if (current && !items.some(item => item.id === owner)) items.push(option(owner, scopeLabel));
    return [option('me', '내 Resources'), ...items];
  }, [current, navigate, owner, path, scopeLabel, teams.value]);

  return { scopeOptions, scopeLabel, currentTeamName, teamsError: teams.error, reloadTeams };
}
