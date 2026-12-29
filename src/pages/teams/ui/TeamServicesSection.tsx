import { useCallback } from 'react';
import type { TeamDetail, useTeamUsage } from '../../../entities/team';
import { useLoadable } from '../../../shared/lib';
import { Button } from '../../../shared/ui/controls';
import { listTeamApps } from '../../../entities/app';
import { listDatabases, type DatabaseSummary } from '../../../entities/database';
import { isDemoMode } from '../../../shared/demo';
import { Octicon } from '../../../shared/ui/icons';
import { Caption, SectionTitle } from '../../../shared/ui/typography';
import { DatabaseUsageCard, ServiceCard, ServiceCardLabel, ServiceCards, ServiceCount, ServiceSection } from './teamsHomeStyles';

interface TeamDatabaseUsage {
  count: number;
  storageGb: number;
  dedicatedCount: number;
}

function summarizeDatabaseUsage(databases: DatabaseSummary[]): TeamDatabaseUsage {
  return {
    count: databases.length,
    storageGb: databases.reduce((total, database) => total + database.storage.used_gb, 0),
    dedicatedCount: databases.filter(database => database.isolation === 'dedicated').length,
  };
}

const databaseStorageFormat = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 });

interface TeamServicesSectionProps {
  team: Pick<TeamDetail, 'id' | 'name'>;
  state: ReturnType<typeof useTeamUsage>;
}

export function TeamServicesSection({ team, state }: TeamServicesSectionProps) {
  const { id: teamId, name: teamName } = team;
  const { usage, error, loading, unavailable, reload } = state;
  const fromList = isDemoMode() || unavailable;
  const loadDatabases = useCallback(async (signal: AbortSignal) => {
    if (!isDemoMode()) return summarizeDatabaseUsage(await listDatabases({ owner: teamId, signal }));
    const { listDemoDatabases } = await import('../../../entities/database');
    return summarizeDatabaseUsage(listDemoDatabases(teamId));
  }, [teamId]);
  const loadApps = useCallback(async (signal: AbortSignal) => {
    if (!isDemoMode()) return (await listTeamApps({ teamId, signal })).length;
    const { getDemoAppSummaries } = await import('../../../entities/app');
    return getDemoAppSummaries({ type: 'team', id: teamId, name: teamName }).length;
  }, [teamId, teamName]);
  const [databases] = useLoadable(loadDatabases, fromList);
  const [apps] = useLoadable(loadApps, fromList);
  const dbLoading = loading || (fromList && databases.loading);
  const appLoading = loading || (fromList && apps.loading);
  const summary = fromList ? databases.value : null;
  const appCount = usage?.app.count.used ?? (fromList ? apps.value : null);
  const dbCount = usage?.db.count.used ?? summary?.count;
  const storageGb = usage?.db.storage_gb.used ?? summary?.storageGb;
  const dedicated = usage?.db.dedicated.used ?? summary?.dedicatedCount;

  const dbCaption = storageGb !== undefined
    ? `용량 ${databaseStorageFormat.format(storageGb)} / ${usage?.db.storage_gb.limit ?? '—'} GB · 전용형 ${dedicated}개`
    : dbLoading ? '사용량을 불러오는 중…' : '사용량 정보 없음';
  const appCaption = usage
    ? `메모리 ${usage.app.memory_mb.used} / ${usage.app.memory_mb.limit} MB · 상시 실행 ${usage.app.always_on.used}개`
    : appLoading ? '사용량을 불러오는 중…' : appCount === null ? '사용량 정보 없음' : '등록된 Apps · 전체 한도 정보 없음';

  return (
    <ServiceSection>
      <SectionTitle>팀 서비스</SectionTitle>
      {error && (
        <Caption as="div" role="alert">
          {unavailable ? '서비스 한도를 확인할 수 없어 목록에서 사용량을 집계합니다.' : '팀 사용량을 불러오지 못했습니다.'}
          <Button variant="ghost" onClick={reload}>사용량 다시 불러오기</Button>
        </Caption>
      )}
      <ServiceCards>
        <DatabaseUsageCard
          label="Database"
          icon={<Octicon name="database" size={16} />}
          value={<span aria-busy={dbLoading}>{dbCount ?? '—'} / {usage?.db.count.limit ?? '—'}</span>}
          caption={<output>{dbCaption}{usage?.db.write_locked && ' · 쓰기 제한'}</output>}
        />
        <ServiceCard><ServiceCardLabel><Octicon name="zap" size={16} />Serverless</ServiceCardLabel><ServiceCount>— / —</ServiceCount><Caption>사용량 정보 없음</Caption></ServiceCard>
        <ServiceCard>
          <ServiceCardLabel><Octicon name="code" size={16} />Apps</ServiceCardLabel>
          <ServiceCount aria-busy={appLoading}>{appCount ?? '—'} / {usage?.app.count.limit ?? '—'}</ServiceCount>
          <Caption as="output">{appCaption}</Caption>
        </ServiceCard>
      </ServiceCards>
    </ServiceSection>
  );
}
