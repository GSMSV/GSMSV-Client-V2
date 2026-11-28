import { useEffect, useState } from 'react';
import { listTeamApps } from '../../entities/app';
import { listDatabases } from '../../entities/database';
import { isDemoMode } from '../../shared/demo';
import { Octicon } from '../../shared/ui/icons';
import { Caption, SectionTitle } from '../../shared/ui/typography';
import { DatabaseUsageCard, ServiceCard, ServiceCardLabel, ServiceCards, ServiceCount, ServiceSection } from './teamsHomeStyles';

interface TeamDatabaseUsage {
  count: number;
  storageGb: number;
  dedicatedCount: number;
}

const databaseStorageFormat = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 });

function TeamDatabaseCard({ teamId }: { teamId: string }) {
  const [usage, setUsage] = useState<TeamDatabaseUsage | null>();

  useEffect(() => {
    if (isDemoMode()) {
      setUsage(teamId === 'demo-team' ? { count: 1, storageGb: 3.2, dedicatedCount: 0 } : { count: 0, storageGb: 0, dedicatedCount: 0 });
      return;
    }
    const controller = new AbortController();
    void listDatabases({ owner: teamId, signal: controller.signal }).then(databases => {
      if (controller.signal.aborted) return;
      setUsage({
        count: databases.length,
        storageGb: databases.reduce((total, database) => total + database.storage.used_gb, 0),
        dedicatedCount: databases.filter(database => database.isolation === 'dedicated').length,
      });
    }).catch(() => {
      if (!controller.signal.aborted) setUsage(null);
    });
    return () => controller.abort();
  }, [teamId]);

  const loading = usage === undefined;
  const caption = usage
    ? `용량 ${databaseStorageFormat.format(usage.storageGb)} / — GB · 전용형 ${usage.dedicatedCount}개`
    : loading ? '사용량을 불러오는 중…' : '사용량 정보 없음';

  return (
    <DatabaseUsageCard
      label="Database"
      icon={<Octicon name="database" size={16} />}
      value={<span aria-busy={loading}>{usage?.count ?? '—'} / —</span>}
      caption={<span role="status">{caption}</span>}
    />
  );
}

function TeamAppsCard({ teamId }: { teamId: string }) {
  const [count, setCount] = useState<number | null>();

  useEffect(() => {
    if (isDemoMode()) {
      let cancelled = false;
      setCount(undefined);
      void import('../../entities/app/demo').then(({ getDemoAppSummaries }) => {
        if (!cancelled) setCount(getDemoAppSummaries({ type: 'team', id: teamId, name: 'GSM Connect' }).length);
      });
      return () => { cancelled = true; };
    }
    const controller = new AbortController();
    setCount(undefined);
    void listTeamApps({ teamId, signal: controller.signal }).then(apps => {
      if (!controller.signal.aborted) setCount(apps.length);
    }).catch(() => {
      if (!controller.signal.aborted) setCount(null);
    });
    return () => controller.abort();
  }, [teamId]);

  const loading = count === undefined;
  return (
    <ServiceCard>
      <ServiceCardLabel><Octicon name="code" size={16} />Apps</ServiceCardLabel>
      <ServiceCount aria-busy={loading}>{count ?? '—'} / —</ServiceCount>
      <Caption role="status">{loading ? '사용량을 불러오는 중…' : count === null ? '사용량 정보 없음' : '등록된 Apps · 전체 한도 정보 없음'}</Caption>
    </ServiceCard>
  );
}

export interface TeamServicesSectionProps {
  teamId: string;
}

export function TeamServicesSection({ teamId }: TeamServicesSectionProps) {
  return (
    <ServiceSection>
      <SectionTitle>팀 서비스</SectionTitle>
      <ServiceCards>
        <TeamDatabaseCard key={teamId} teamId={teamId} />
        <ServiceCard><ServiceCardLabel><Octicon name="zap" size={16} />Serverless</ServiceCardLabel><ServiceCount>— / —</ServiceCount><Caption>사용량 정보 없음</Caption></ServiceCard>
        <TeamAppsCard key={teamId} teamId={teamId} />
      </ServiceCards>
    </ServiceSection>
  );
}
