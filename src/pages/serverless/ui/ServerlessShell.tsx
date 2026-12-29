import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { getSessionUser } from '../../../entities/session';
import type { TeamSummary } from '../../../entities/team';
import { isDemoMode } from '../../../shared/demo';
import { StudentShell } from '../../../widgets/student-shell';

export function ServerlessShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const user = getSessionUser();
  const [teams, setTeams] = useState<TeamSummary[]>([]);
  useEffect(() => {
    if (!isDemoMode()) return;
    let cancelled = false;
    void import('../../../entities/team').then(({ listDemoTeams }) => {
      if (!cancelled) setTeams(listDemoTeams());
    });
    return () => { cancelled = true; };
  }, []);
  const scopeOptions = [
    { id: 'personal', label: '내 Resources', selected: true, onSelect: () => void navigate('/') },
    ...teams.map(team => ({
      id: team.id,
      label: `${team.name} · ${team.my_role === 'leader' ? '팀장' : team.my_role === 'devops' ? 'DevOps' : '멤버'}`,
      selected: false,
      onSelect: () => void navigate(`/teams/${encodeURIComponent(team.id)}`),
    })),
  ];

  return (
    <StudentShell
      activeItem="serverless"
      scopeLabel="내 Resources"
      scopeOptions={scopeOptions}
      userName={user?.name ?? '사용자'}
    >
      {children}
    </StudentShell>
  );
}
