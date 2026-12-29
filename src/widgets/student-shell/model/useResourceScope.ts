import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { listDemoTeams, listMyTeams, type TeamRole, type TeamSummary } from '../../../entities/team';
import { isDemoMode } from '../../../shared/demo';
import { studentPaths } from './navigation';

const roleLabels: Record<TeamRole, string> = { leader: '팀장', devops: 'DevOps', member: '팀원' };

type ResourceOwner = { type: 'user' | 'team'; id: string; name: string };

/** 메뉴용 목록 조회가 실패해도 현재 자원은 계속 사용할 수 있다. */
export function useScopeTeams() {
  const [teams, setTeams] = useState<TeamSummary[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const load = async () => isDemoMode() ? listDemoTeams() : listMyTeams(signal);
    void load().then(
      value => { if (!signal.aborted) setTeams(value); },
      () => { if (!signal.aborted) setTeams([]); },
    );
    return () => controller.abort();
  }, []);

  return teams;
}

export function useResourceScope(section: 'apps' | 'database', owner?: ResourceOwner) {
  const navigate = useNavigate();
  const teams = useScopeTeams();

  return useMemo(() => {
    const teamId = owner?.type === 'team' ? owner.id : undefined;
    const option = (label: string, id?: string) => ({
      id: id ?? 'personal',
      label,
      selected: id === teamId,
      onSelect: () => void navigate(studentPaths(id, isDemoMode())[section]),
    });
    const options = [
      option('내 Resources'),
      ...teams.map(team => option(`${team.name} · ${roleLabels[team.my_role]}`, team.id)),
    ];
    // 관리자가 소속되지 않은 팀의 자원을 열었을 때도 현재 범위를 표시한다.
    if (owner?.type === 'team' && !teams.some(team => team.id === owner.id)) {
      options.push(option(`${owner.name} · 팀`, owner.id));
    }
    return options;
  }, [navigate, owner, section, teams]);
}
