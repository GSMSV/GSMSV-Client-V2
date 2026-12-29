import { initialLoadable, loadInto, type Loadable, useRequest } from '../../../shared/lib';
import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import styled from 'styled-components';
import { AppResourceCard, listTeamApps, type AppListItem } from '../../../entities/app';
import { getSessionUser } from '../../../entities/session';
import { getWorkspaceTeam, useTeamUsage, useWorkspaceTeams, type TeamDetail, teamRoleLabel } from '../../../entities/team';
import { Button } from '../../../shared/ui/controls';
import { UsageCard } from '../../../shared/ui/data-display';
import { ErrorCard, LoadingCard } from '../../../shared/ui/feedback';
import { Octicon } from '../../../shared/ui/icons';
import { ResourceListCards, ResourceListHeading, ResourceListPage, ResourceListSummary } from '../../../shared/ui/layout';
import { StudentShell } from '../../../widgets/student-shell';
import { isDemoMode, simulateDemoRequest } from '../../../shared/demo';
import { font } from '../../../shared/theme';
import { Breadcrumb, Description, Description as EmptyCopy, PageTitle, SectionTitle, TitleGroup } from '../../../shared/ui/typography';

const DEMO_TEAM_APP_LIMIT = 4;

const CreateNote = styled.p`
  margin: -12px 0 0;
  color: ${({ theme }) => theme.colors.faint};
  ${font('caption')}
`;

const TeamUsageCard = styled(UsageCard)`
  width: auto;
  min-width: 0;
  flex: 1 1 0;
`;

const Section = styled.section`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 16px;
`;

const EmptySurface = styled.div`
  display: flex;
  min-height: 180px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.muted};
  text-align: center;
`;

const EmptyTitle = styled.strong`
  color: ${({ theme }) => theme.colors.text};
  ${font('title')}
`;

const ScopeError = styled.p`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: ${({ theme }) => theme.colors.warning};
  ${font('caption')}
`;

export default function TeamAppsListPage({ teamId }: { teamId: string }) {
  const navigate = useNavigate();
  const user = getSessionUser();
  const demoMode = isDemoMode();
  const [team, setTeam] = useState<Loadable<TeamDetail>>(initialLoadable);
  const [apps, setApps] = useState<Loadable<AppListItem[]>>(initialLoadable);
  const [teams, reloadTeams] = useWorkspaceTeams();

  const load = useCallback(async (signal: AbortSignal) => {
    const detail = async () => {
      if (demoMode) await simulateDemoRequest('apps', signal);
      return getWorkspaceTeam(teamId, signal);
    };
    const currentTeam = detail();
    await Promise.all([
      loadInto(signal, () => currentTeam, setTeam),
      loadInto(signal, async () => {
        if (!demoMode) return listTeamApps({ teamId, signal });
        const [team, app] = await Promise.all([currentTeam, import('../../../entities/app')]);
        return app.getDemoAppSummaries({ type: 'team', id: teamId, name: team.name });
      }, setApps),
    ]);
  }, [demoMode, teamId]);

  const retry = useRequest(load);

  const scopeOptions = useMemo(() => {
    const availableTeams = (teams.value ?? []).map(option => ({
      id: option.id,
      label: `${option.name} · ${option.id === team.value?.id && team.value.my_role === null ? '관리자' : teamRoleLabel[option.my_role]}`,
    }));
    if (team.value && !availableTeams.some(option => option.id === team.value?.id)) {
      availableTeams.push({
        id: team.value.id,
        label: `${team.value.name} · ${team.value.my_role ? teamRoleLabel[team.value.my_role] : '관리자'}`,
      });
    }

    return [
      { id: 'personal', label: '내 Resources', selected: false, onSelect: () => navigate('/apps') },
      ...availableTeams.map(option => ({
        id: option.id,
        label: option.label,
        selected: option.id === teamId,
        onSelect: () => navigate(`/teams/${encodeURIComponent(option.id)}/apps`),
      })),
    ];
  }, [navigate, team.value, teamId, teams.value]);

  const teamScope = team.value;
  const scopeLabel = teamScope
    ? `${teamScope.name} · ${teamScope.my_role ? teamRoleLabel[teamScope.my_role] : '관리자'}`
    : '팀 Resources';
  const { usage, loading: usageLoading, error: usageError, reload: reloadUsage } = useTeamUsage(teamScope);
  const appCount = usage?.app.count.used ?? apps.value?.length;
  const limit = demoMode ? DEMO_TEAM_APP_LIMIT : usage?.app.count.limit;
  const limitReached = limit !== undefined && appCount !== undefined && appCount >= limit;
  const canCreate = teamScope && (teamScope.status === 'approved' || (demoMode && teamScope.status === 'pending'))
    && !(demoMode && teamScope.my_role === 'member') && !apps.loading && !apps.error && apps.value
    && !usageLoading && !limitReached;
  const meter = appCount !== undefined && limit !== undefined && limit > 0
    ? { value: Math.min(100, (appCount / limit) * 100), tone: limitReached ? 'warning' as const : 'primary' as const, label: '팀 Apps 사용량' }
    : undefined;

  return (
    <StudentShell
      activeItem="apps"
      scopeLabel={scopeLabel}
      scopeOptions={scopeOptions}
      teamScopeId={teamId}
      userName={user?.name ?? '사용자'}
    >
      <ResourceListPage>
        <Breadcrumb>{teamScope?.name ?? '팀'} / Apps</Breadcrumb>
        <ResourceListHeading as="section">
          <TitleGroup>
            <PageTitle>Apps</PageTitle>
            <Description>{teamScope ? `${teamScope.name} 팀에서 관리하는 Apps입니다.` : '팀 Apps를 불러오고 있습니다.'}</Description>
          </TitleGroup>
          <Button
            variant="primary"
            icon={<Octicon name="plus" size={16} />}
            disabled={!canCreate}
            onClick={() => navigate(`/teams/${encodeURIComponent(teamId)}/apps/new`)}
            title={teamScope && teamScope.status !== 'approved' ? '팀이 승인되면 앱을 만들 수 있어요'
              : limitReached ? '팀 Apps 생성 한도에 도달했습니다.' : undefined}
          >
            새 앱
          </Button>
        </ResourceListHeading>
        {team.value && team.value.status !== 'approved' && <CreateNote role="note">팀이 승인되면 앱을 만들 수 있어요</CreateNote>}
        {limitReached && <CreateNote role="note">팀 Apps는 최대 {limit}개까지 만들 수 있습니다.</CreateNote>}

        {teams.error && (
          <ScopeError role="alert">
            팀 범위 목록을 불러오지 못했습니다.
            <Button variant="ghost" onClick={reloadTeams}>다시 시도</Button>
          </ScopeError>
        )}

        <ResourceListSummary aria-label="팀 Apps 사용량">
          {(apps.loading && !apps.value) || usageLoading ? <LoadingCard width="371px" height={174} /> : (
            <TeamUsageCard
              label="팀 Apps"
              value={limit === undefined ? (appCount === undefined ? '—' : `${appCount}개`) : `${appCount ?? '—'} / ${limit}`}
              caption={appCount === undefined ? '팀 Apps 사용량을 확인할 수 없습니다.'
                : demoMode ? `팀 Apps 최대 ${limit}개 · 목록 응답 기준`
                : usage ? '팀 사용량 기준' : '앱 목록 기준 · 한도 확인 불가'}
              icon={<Octicon name="code" size={16} />}
              meter={meter}
            />
          )}
        </ResourceListSummary>
        {usageError && (
          <ScopeError role="alert">
            팀 앱 한도를 불러오지 못했습니다.
            <Button variant="ghost" onClick={reloadUsage}>사용량 다시 불러오기</Button>
          </ScopeError>
        )}

        {team.loading && !team.value ? <LoadingCard width="100%" height={416} /> : team.error || !team.value ? (
          <ErrorCard onRetry={retry} />
        ) : (
          <Section>
            <SectionTitle>{team.value.name} Apps</SectionTitle>
            {apps.loading && !apps.value ? (
              <ResourceListCards><LoadingCard width="calc((100% - 32px) / 3)" height={180} /></ResourceListCards>
            ) : apps.error || !apps.value ? (
              <ErrorCard onRetry={retry} />
            ) : apps.value.length ? (
              <ResourceListCards>
                {apps.value.map(app => (
                  <AppResourceCard key={app.grn} app={app} onOpen={() => navigate(demoMode
                    ? `/apps/${encodeURIComponent(app.id)}/demo`
                    : `/apps/${encodeURIComponent(app.grn)}`)} />
                ))}
              </ResourceListCards>
            ) : (
              <EmptySurface>
                <EmptyTitle>아직 팀 Apps가 없습니다</EmptyTitle>
                <EmptyCopy>팀에서 사용할 Apps가 이곳에 표시됩니다.</EmptyCopy>
              </EmptySurface>
            )}
          </Section>
        )}
      </ResourceListPage>
    </StudentShell>
  );
}
