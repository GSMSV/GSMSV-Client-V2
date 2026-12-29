import type { Loadable } from '../../../shared/lib';
import type { NavigateFunction } from 'react-router';
import type { AppListItem, AppSummary } from '../../../entities/app';
import type { MyQuota } from '../../../entities/quota';
import { Button } from '../../../shared/ui/controls';
import { ErrorCard, LoadingCard } from '../../../shared/ui/feedback';
import { Octicon } from '../../../shared/ui/icons';
import { Description as CardDescription, SectionTitle } from '../../../shared/ui/typography';
import { appStatus, formatCount, formatDate, formatPaddedDate, formatQuota } from '../model/homeModel';
import { Card, CardActions, CardFooter, CardName, Cards, EmptyCard, IconBox, Section, State } from './styles';

interface AppsSectionProps {
  demoMode: boolean;
  quota: Loadable<MyQuota>;
  apps: Loadable<AppSummary[]>;
  navigate: NavigateFunction;
  retry: () => void;
}

/** 개인 앱 카드와 앱 만들기 카드. */
export function AppsSection({ demoMode, quota, apps, navigate, retry }: AppsSectionProps) {
  return <Section>
    <SectionTitle>
      Apps{quota.value
        ? ` · 앱 ${demoMode ? formatCount(quota.value.app.count) : formatQuota(quota.value.app.count)} · 메모리 ${(quota.value.app.memory_mb.used / 1024).toLocaleString('ko-KR')} / ${(quota.value.app.memory_mb.limit / 1024).toLocaleString('ko-KR')} GB`
        : apps.value ? ` · ${apps.value.length}개` : ''}
    </SectionTitle>
    {apps.loading ? <Cards><LoadingCard height={196} /><LoadingCard height={196} /></Cards> : apps.error ? <ErrorCard onRetry={() => retry()} /> : (
      <Cards>
        {apps.value?.map(app => {
          const status = appStatus(app.status);
          return <Card key={app.grn}>
            <CardActions><IconBox><Octicon name="upload" size={20} /></IconBox><Button variant="secondary" icon={<Octicon name="chevron-right" size={16} />} onClick={() => navigate(demoMode ? `/apps/${encodeURIComponent(app.id)}/demo` : `/apps/${encodeURIComponent(app.grn)}`)}>앱 관리</Button></CardActions>
            <CardName>{app.name}</CardName>
            {demoMode ? <>
              <CardDescription>GitHub에 push하면 자동으로 다시 배포됩니다.</CardDescription>
              <CardFooter><span>{(app as AppListItem).demoDetails ? `웹 서비스 ${(app as AppListItem).demoDetails?.serviceCount}개 · ` : ''}만료 {formatPaddedDate(app.expires_at)}</span><State $tone={app.status === 'active' ? 'primary' : 'danger'}>{app.status === 'active' ? '실행 중 · production' : '정지됨'}</State></CardFooter>
            </> : <>
              <CardDescription>앱 서비스 상세 정보는 별도 API 계약을 확인할 수 없습니다.</CardDescription>
              <CardFooter><span>만료 {formatDate(app.expires_at)}</span><State $tone={status.tone}>{status.label}</State></CardFooter>
            </>}
          </Card>;
        })}
        <EmptyCard>
          <CardActions><IconBox><Octicon name="plus" size={20} /></IconBox><Button variant="primary" icon={<Octicon name="plus" size={16} />} onClick={() => navigate('/apps/new')}>앱 만들기</Button></CardActions>
          <CardName>새 앱을 배포하세요</CardName>
          {demoMode && quota.value ? <>
            <CardDescription>GitHub 저장소를 연결하면 빌드해서 띄워 줍니다.</CardDescription>
            <CardDescription>{quota.value.app.count.limit > quota.value.app.count.used ? `앱 ${quota.value.app.count.limit - quota.value.app.count.used}개를 더 만들 수 있습니다.` : '앱을 더 만들 수 없습니다.'}</CardDescription>
          </> : <CardDescription>앱 생성 API에서 지원하는 이름만 전송할 수 있습니다.</CardDescription>}
          {!demoMode && quota.value && <CardFooter><span>남은 앱 {Math.max(0, quota.value.app.count.limit - quota.value.app.count.used)}개</span><span>상시 실행 {formatQuota(quota.value.app.always_on)}</span></CardFooter>}
        </EmptyCard>
      </Cards>
    )}
  </Section>;
}
