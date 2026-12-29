import type { Loadable } from '../../../shared/lib';
import type { NavigateFunction } from 'react-router';
import type { DatabaseSummary } from '../../../entities/database';
import type { MyQuota } from '../../../entities/quota';
import { Button } from '../../../shared/ui/controls';
import { ErrorCard, LoadingCard } from '../../../shared/ui/feedback';
import { Octicon } from '../../../shared/ui/icons';
import { Description as CardDescription, SectionTitle } from '../../../shared/ui/typography';
import { databaseStatus, formatCount, formatDate, formatPaddedDate, formatQuota } from '../model/homeModel';
import { Card, CardActions, CardFooter, CardName, Cards, EmptyCard, IconBox, Section, State } from './styles';

interface DatabaseSectionProps {
  demoMode: boolean;
  quota: Loadable<MyQuota>;
  databases: Loadable<DatabaseSummary[]>;
  databaseFunctions: Record<string, string[]>;
  navigate: NavigateFunction;
  retry: () => void;
}

/** 개인 Database 카드와 Database 발급 카드. */
export function DatabaseSection({ demoMode, quota, databases, databaseFunctions, navigate, retry }: DatabaseSectionProps) {
  return <Section>
    <SectionTitle>Database{quota.value ? ` · ${demoMode ? formatCount(quota.value.db.count) : formatQuota(quota.value.db.count)} · ${formatQuota(quota.value.db.shared_storage_gb)} GB` : ''}</SectionTitle>
    {databases.loading ? <Cards><LoadingCard height={196} /><LoadingCard height={196} /></Cards> : databases.error ? <ErrorCard onRetry={() => retry()} /> : (
      <Cards>
        {databases.value?.map(database => {
          const status = databaseStatus(database);
          return <Card key={database.grn}>
            <CardActions><IconBox><Octicon name="database" size={20} /></IconBox><Button variant="secondary" icon={<Octicon name="chevron-right" size={16} />} onClick={() => navigate(`/databases/${encodeURIComponent(database.grn)}`)}>Database 관리</Button></CardActions>
            <CardName>{database.name}</CardName>
            {demoMode ? <>
              <CardDescription>{databaseFunctions[database.grn]?.length ? `${databaseFunctions[database.grn].join(', ')} 함수가 연결해 쓰는 Database입니다.` : `${database.storage.used_gb} GB를 사용하고 있습니다.`}</CardDescription>
              <CardFooter><span>{database.engine === 'mysql' ? 'MySQL' : 'PostgreSQL'} · {database.isolation === 'shared' ? '공유형' : '전용형'} · 만료 {formatPaddedDate(database.expires_at)}</span><State $tone={status.tone}>{status.label}</State></CardFooter>
            </> : <>
              <CardDescription>{database.engine === 'mysql' ? 'MySQL' : 'PostgreSQL'} · {database.isolation === 'shared' ? '공유형' : '전용형'} · {database.storage.used_gb} GB 사용</CardDescription>
              <CardFooter><span>만료 {formatDate(database.expires_at)}</span><State $tone={status.tone}>{status.label}</State></CardFooter>
            </>}
          </Card>;
        })}
        <EmptyCard>
          <CardActions><IconBox><Octicon name="plus" size={20} /></IconBox><Button variant="primary" icon={<Octicon name="plus" size={16} />} onClick={() => navigate('/databases/new')}>Database 발급</Button></CardActions>
          <CardName>새 Database를 발급하세요</CardName>
          {demoMode && quota.value ? <>
            <CardDescription>VM에 설치하지 않고 바로 쓰는 MySQL입니다.</CardDescription>
            <CardDescription>{quota.value.db.count.limit > quota.value.db.count.used ? `Database ${quota.value.db.count.limit - quota.value.db.count.used}개를 더 발급할 수 있습니다.` : 'Database를 더 발급할 수 없습니다.'}</CardDescription>
          </> : <CardDescription>발급 가능한 수량은 Database quota에서 확인할 수 있습니다.</CardDescription>}
          {demoMode && quota.value ? null : quota.loading ? <LoadingCard height={18} /> : quota.error ? <CardFooter><span>사용량을 불러오지 못했습니다.</span><Button variant="ghost" onClick={() => retry()}>다시 시도</Button></CardFooter> : quota.value ? <CardFooter><span>남은 Database {Math.max(0, quota.value.db.count.limit - quota.value.db.count.used)}개</span><span>{quota.value.db.shared_storage_gb.used} / {quota.value.db.shared_storage_gb.limit} GB</span></CardFooter> : null}
        </EmptyCard>
      </Cards>
    )}
  </Section>;
}
