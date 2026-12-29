import { useDatabaseOwner, useDatabaseScope } from '../model/useDatabaseScope';
import { useLoadable } from '../../../shared/lib';
import { useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import styled from 'styled-components';
import { listDatabases, type DatabaseStatus, type DatabaseSummary } from '../../../entities/database';
import { getMyDatabaseQuota } from '../../../entities/quota';
import { getSessionUser } from '../../../entities/session';
import { getWorkspaceTeam } from '../../../entities/team';
import { consumeDemoFailure, DEMO_DATABASE_STATE_CHANGE_EVENT, isDemoMode, waitForDemoLatency } from '../../../shared/demo';
import { Button } from '../../../shared/ui/controls';
import { UsageCard } from '../../../shared/ui/data-display';
import { ErrorCard, LoadingCard } from '../../../shared/ui/feedback';
import { Octicon } from '../../../shared/ui/icons';
import { ResourceListCards, ResourceListHeading, ResourceListPage, ResourceListSummary, ResourceListGuide } from '../../../shared/ui/layout';
import { StudentShell } from '../../../widgets/student-shell';
import { font } from '../../../shared/theme';
import { Breadcrumb, Description as Metadata, Lead, PageTitle, SectionTitle, TitleGroup } from '../../../shared/ui/typography';

const HeadingGroup = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
`;

const FlexibleUsageCard = styled(UsageCard)`
  width: auto;
  min-width: 0;
  flex: 1 1 0;
`;

const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
`;

const DatabaseCard = styled.article`
  display: flex;
  width: calc((100% - 32px) / 3);
  min-width: 300px;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
`;

const CardActions = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 42px;
`;

const DatabaseIcon = styled.span`
  display: inline-flex;
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  align-items: center;
  justify-content: center;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.raised};
  color: ${({ theme }) => theme.colors.text};
`;

const DatabaseName = styled.h3`
  overflow: hidden;
  width: 100%;
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  ${font('h2')}
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const DatabaseDescription = styled.p`
  min-height: 22px;
  margin: 0;
  color: ${({ theme }) => theme.colors.muted};
  ${font('bodySmall')}
`;

const CardFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 22px;
`;

const Expiry = styled.span`
  overflow: hidden;
  color: ${({ theme }) => theme.colors.muted};
  ${font('bodySmall')}
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const StatusText = styled.span<{ $tone: 'primary' | 'warning' | 'danger' | 'neutral' }>`
  flex: 0 0 auto;
  color: ${({ theme, $tone }) =>
    $tone === 'primary' ? theme.colors.primary :
    $tone === 'warning' ? theme.colors.warning :
    $tone === 'danger' ? theme.colors.danger : theme.colors.muted};
  ${font('label')}
`;

const SummaryLoading = styled(LoadingCard)`
  min-width: 0;
  flex: 1 1 0;
`;

const DatabaseListError = styled(ErrorCard)`
  width: min(371px, 100%);
`;

const InlineRetry = styled.button`
  margin-left: 8px;
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.primary};
  font: inherit;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 2px;
  }
`;

const QuietValue = styled.span`
  color: ${({ theme }) => theme.colors.faint};
`;

const ConnectionCaption = styled.span`
  color: ${({ theme }) => theme.colors.faint};
`;

const ScopeError = styled.p`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: ${({ theme }) => theme.colors.warning};
  ${font('caption')}
`;

const BannerDescription = styled.span`
  display: block;
`;

const DatabaseActions = styled.div`
  display: flex;
  min-width: 0;
  flex-wrap: wrap;
  gap: 8px;
`;

function formatNumber(value: number) {
  return new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format(value);
}

function formatExpiry(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const [year, month, day] = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Seoul',
  }).format(date).split('-');
  return `만료 ${year}. ${month}. ${day}.`;
}

function getStatus(status: DatabaseStatus, writeLocked: boolean) {
  if (writeLocked && status === 'active') return { label: '쓰기 잠김', tone: 'warning' as const };
  switch (status) {
    case 'active': return { label: '사용 중', tone: 'primary' as const };
    case 'creating': return { label: '생성 중', tone: 'warning' as const };
    case 'suspended': return { label: '중지됨', tone: 'danger' as const };
    case 'restoring': return { label: '복원 중', tone: 'warning' as const };
    case 'deleting': return { label: '삭제 중', tone: 'warning' as const };
    case 'failed': return { label: '실패', tone: 'danger' as const };
  }
}

function DatabaseResourceCard({ database, demoMode, onOpen }: { database: DatabaseSummary; demoMode: boolean; onOpen: () => void }) {
  const status = getStatus(database.status, database.write_locked);
  const description = demoMode && database.name === 'welcome-db' ? 'welcome-api 함수가 연결해 쓰는 Database입니다.' : undefined;
  return (
    <DatabaseCard>
      <CardActions>
        <DatabaseIcon aria-hidden="true"><Octicon name="database" size={20} /></DatabaseIcon>
        <Button variant="secondary" icon={<Octicon name="arrow-right" size={16} />} onClick={onOpen}>열기</Button>
      </CardActions>
      <DatabaseName title={database.name}>{database.name}</DatabaseName>
      <DatabaseDescription aria-label={description ? undefined : 'Database 설명을 제공하는 API 필드가 없습니다.'}>{description}</DatabaseDescription>
      <Metadata>{database.engine === 'mysql' ? 'MySQL' : 'PostgreSQL'} · {database.isolation === 'shared' ? '공유형' : '전용형'} · {formatNumber(database.storage.used_gb)} GB</Metadata>
      <CardFooter>
        <Expiry>{formatExpiry(database.expires_at)}</Expiry>
        <StatusText $tone={status.tone}>{status.label}</StatusText>
      </CardFooter>
    </DatabaseCard>
  );
}

export default function DatabaseListPage() {
  const navigate = useNavigate();
  const { owner, teamId, isTeamScope } = useDatabaseOwner();
  const user = getSessionUser();
  const demoMode = isDemoMode();
  // ?demoError=database-list: 목록과 사용량 카드가 함께 실패하는 42-02 상태를 만든다.
  const demoListFailedRef = useRef(false);

  const openDatabase = (database: DatabaseSummary) => navigate(`/databases/${encodeURIComponent(database.grn)}`);

  const loadList = useCallback(async (signal: AbortSignal) => {
    if (!demoMode) return listDatabases({ owner, signal });
    await waitForDemoLatency(signal);
    signal.throwIfAborted();
    if (consumeDemoFailure('database-list')) {
      demoListFailedRef.current = owner === 'me';
      throw new Error('DEMO_DATABASE_LIST_FAILED');
    }
    const { listDemoDatabases } = await import('../../../entities/database');
    return listDemoDatabases(owner);
  }, [demoMode, owner]);

  const loadQuota = useCallback(async (signal: AbortSignal) => {
    if (!demoMode) return getMyDatabaseQuota(signal);
    await waitForDemoLatency(signal);
    signal.throwIfAborted();
    if (demoListFailedRef.current) {
      demoListFailedRef.current = false;
      throw new Error('DEMO_DATABASE_LIST_FAILED');
    }
    const { getDemoDatabaseQuota } = await import('../../../entities/database');
    return getDemoDatabaseQuota();
  }, [demoMode]);

  const [databases, reloadData] = useLoadable(loadList);
  const [quota, reloadQuota] = useLoadable(loadQuota, !isTeamScope);

  useEffect(() => {
    if (!demoMode) return;
    const refresh = () => {
      reloadData();
      reloadQuota();
    };
    window.addEventListener(DEMO_DATABASE_STATE_CHANGE_EVENT, refresh);
    return () => window.removeEventListener(DEMO_DATABASE_STATE_CHANGE_EVENT, refresh);
  }, [demoMode, reloadData, reloadQuota]);

  const loadCurrentTeam = useCallback(async (signal: AbortSignal) =>
    teamId ? getWorkspaceTeam(teamId, signal) : null, [teamId]);
  const [currentTeam] = useLoadable(loadCurrentTeam);
  const { scopeOptions, scopeLabel, currentTeamName, teamsError, reloadTeams } =
    useDatabaseScope('/databases', owner, currentTeam.value);

  const count = isTeamScope ? undefined : quota.value?.db.count;
  const storage = isTeamScope ? undefined : quota.value?.db.shared_storage_gb;
  const countOver = Boolean(count && count.used > count.limit);
  const countPercent = count && count.limit > 0 ? Math.min(100, count.used / count.limit * 100) : 0;
  const storageOver = Boolean(storage && storage.used > storage.limit);
  const storagePercent = storage && storage.limit > 0 ? Math.min(100, storage.used / storage.limit * 100) : 0;

  return (
    <StudentShell
      activeItem="database"
      scopeLabel={scopeLabel}
      scopeOptions={scopeOptions}
      teamScopeId={teamId}
      userName={user?.name ?? '사용자'}
    >
      <ResourceListPage>
        <Breadcrumb>Database</Breadcrumb>
        <HeadingGroup>
          <ResourceListHeading>
            <TitleGroup>
              <PageTitle>Database</PageTitle>
              <Lead>VM에 설치하지 않고 발급받아 쓰는 데이터베이스입니다.</Lead>
            </TitleGroup>
            {isTeamScope ? (
              <DatabaseActions>
                {demoMode && teamId && (currentTeam.value?.my_role === 'leader' || currentTeam.value?.my_role === 'devops') && (
                  <Button variant="secondary" icon={<Octicon name="people" size={16} />} onClick={() => navigate('/teams/' + encodeURIComponent(teamId) + '/databases/dedicated/new')}>전용형 신청</Button>
                )}
              <Button
                variant="primary"
                icon={<Octicon name="plus" size={16} />}
                disabled={!teamId}
                title={!teamId ? '팀 범위를 확인할 수 없습니다.' : undefined}
                onClick={() => {
                  if (!teamId) return;
                  void navigate(`/databases/new?owner=${encodeURIComponent(teamId)}`);
                }}
              >새 Database</Button>
              </DatabaseActions>
            ) : <Button variant="primary" icon={<Octicon name="plus" size={16} />} onClick={() => navigate('/databases/new')}>새 Database</Button>}
          </ResourceListHeading>
        </HeadingGroup>

        {!isTeamScope && <ResourceListSummary aria-label="Database 사용량">
          {quota.loading && !quota.value ? (
            <><SummaryLoading height={174} /><SummaryLoading height={174} /><SummaryLoading height={174} /></>
          ) : quota.error ? (
            <><ErrorCard onRetry={reloadQuota} /><ErrorCard onRetry={reloadQuota} /><ErrorCard onRetry={reloadQuota} /></>
          ) : (
            <>
              <FlexibleUsageCard
                label="내 Database"
                icon={<Octicon name="database" size={16} />}
                value={count ? `${formatNumber(count.used)} / ${formatNumber(count.limit)}` : <QuietValue>— / —</QuietValue>}
                meter={count ? { value: countPercent, tone: countOver ? 'danger' : 'primary', label: 'Database 개수 사용량' } : undefined}
                caption={count ? `Database ${formatNumber(Math.max(0, count.limit - count.used))}개를 더 발급할 수 있습니다` : quota.error ? <>사용량을 불러오지 못했습니다<InlineRetry type="button" onClick={reloadQuota}>다시 시도</InlineRetry></> : '사용량 정보 없음'}
              />
              <FlexibleUsageCard
                label="사용 용량"
                icon={<Octicon name="graph" size={16} />}
                value={storage ? `${formatNumber(storage.used)} / ${formatNumber(storage.limit)} GB` : <QuietValue>— / — GB</QuietValue>}
                meter={storage ? { value: storagePercent, tone: storageOver ? 'danger' : 'primary', label: 'Database 용량 사용량' } : undefined}
                caption={storage ? '내 Database 크기를 모두 합해 세요' : quota.error ? <>사용량을 불러오지 못했습니다<InlineRetry type="button" onClick={reloadQuota}>다시 시도</InlineRetry></> : '사용량 정보 없음'}
              />
              <FlexibleUsageCard
                label="동시 연결"
                icon={<Octicon name="link" size={16} />}
                value={demoMode ? '계정당 10개' : <QuietValue>—</QuietValue>}
                caption={<ConnectionCaption>{demoMode ? '넘는 연결은 거절됩니다' : '연결 한도 정보 없음'}</ConnectionCaption>}
              />
            </>
          )}
        </ResourceListSummary>}

        <Section>
          <SectionTitle>{isTeamScope ? `${currentTeamName ?? '팀'} Database` : '내 Database'}</SectionTitle>
          {teamsError && <ScopeError role="alert">팀 범위를 불러오지 못했습니다.<Button variant="ghost" onClick={reloadTeams}>다시 시도</Button></ScopeError>}
          {currentTeam.error && <ScopeError role="alert">팀 정보를 불러오지 못했습니다. 팀 접근 권한을 확인해 주세요.</ScopeError>}
          {databases.loading && !databases.value ? (
            <ResourceListCards><LoadingCard width="calc((100% - 32px) / 3)" height={254} /></ResourceListCards>
          ) : databases.error ? (
            <DatabaseListError onRetry={reloadData} />
          ) : (
            <ResourceListCards>
              {databases.value?.map(database => (
                <DatabaseResourceCard key={database.grn} database={database} demoMode={demoMode} onOpen={() => openDatabase(database)} />
              ))}
            </ResourceListCards>
          )}
        </Section>

        <ResourceListGuide
          title="인터넷에서는 바로 접속할 수 없습니다"
          description={<BannerDescription>{demoMode
            ? '내 VM에서 접속하거나 Database 상세의 쿼리 콘솔을 쓰세요. PC의 DB 도구는 VM을 거치는 SSH 터널로 연결합니다.'
            : 'VM에서 Database에 연결하세요. PC의 DB 도구는 VM을 거치는 SSH 터널로 연결할 수 있습니다.'}</BannerDescription>}
          tone="neutral"
          icon={<Octicon name="info" size={20} />}
          action={<Button variant="secondary" icon={<Octicon name="book" size={16} />} onClick={() => navigate('/docs')}>접속 방법 Docs</Button>}
        />
      </ResourceListPage>
    </StudentShell>
  );
}
