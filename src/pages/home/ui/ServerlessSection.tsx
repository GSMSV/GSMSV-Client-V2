import type { Loadable } from '../../../shared/lib';
import type { NavigateFunction } from 'react-router';
import type { DemoHomeState } from '../../../entities/home';
import type { MyQuota } from '../../../entities/quota';
import { Button } from '../../../shared/ui/controls';
import { Octicon } from '../../../shared/ui/icons';
import { Description as CardDescription, SectionTitle } from '../../../shared/ui/typography';
import { formatCount, formatPaddedDate, formatQuota } from '../model/homeModel';
import { Card, CardActions, CardFooter, CardName, Cards, EmptyCard, IconBox, Section, State } from './styles';

interface ServerlessSectionProps {
  demoMode: boolean;
  demoHome: DemoHomeState | null;
  quota: Loadable<MyQuota>;
  navigate: NavigateFunction;
}

/** 개인 Serverless 함수 카드와 함수 만들기 카드. */
export function ServerlessSection({ demoMode, demoHome, quota, navigate }: ServerlessSectionProps) {
  return <Section>
    <SectionTitle>
      {quota.value && demoMode
        ? `Serverless · 함수 ${formatCount(quota.value.fn.count)}`
        : quota.value
        ? `Serverless · 함수 ${formatQuota(quota.value.fn.count)} · 오늘 실행 ${formatQuota(quota.value.fn.daily_executions)}`
        : quota.error ? 'Serverless · 할당량을 불러오지 못했습니다' : 'Serverless · 할당량 불러오는 중'}
    </SectionTitle>
    <Cards>
      {demoMode && demoHome?.functions.map(fn => <Card key={fn.id}>
        <CardActions><IconBox><Octicon name="code" size={20} /></IconBox><Button variant="secondary" icon={<Octicon name="chevron-right" size={16} />} onClick={() => navigate(`/serverless/${encodeURIComponent(fn.id)}`)}>함수 관리</Button></CardActions>
        <CardName>{fn.name}</CardName>
        <CardDescription>{fn.description || `${fn.runtime} · 오늘 실행 ${fn.executionsToday.toLocaleString('ko-KR')}회`}</CardDescription>
        <CardFooter><span>{fn.expiresAt ? `만료 ${formatPaddedDate(fn.expiresAt)}` : fn.status === 'active' ? '활성' : '중지됨'}</span><State $tone={fn.status === 'active' ? 'primary' : undefined}>{fn.status === 'active' ? '활성' : '중지됨'} · {fn.runtime}</State></CardFooter>
      </Card>)}
      <EmptyCard>
        <CardActions><IconBox><Octicon name="plus" size={20} /></IconBox><Button variant="primary" icon={<Octicon name="plus" size={16} />} disabled={!demoMode} title={demoMode ? undefined : 'Serverless 함수 생성 API가 아직 없습니다'} onClick={() => navigate('/serverless/new')}>함수 만들기</Button></CardActions>
        <CardName>{demoMode ? '새 함수를 추가하세요' : '함수 목록을 표시할 수 없습니다'}</CardName>
        <CardDescription>{demoMode ? '서버를 관리하지 않고 필요한 코드를 실행합니다.' : 'Serverless 함수 목록 API 계약이 공개되면 실제 함수를 연결합니다.'}</CardDescription>
        {demoMode && quota.value && <CardDescription>{quota.value.fn.count.limit > quota.value.fn.count.used ? `함수 ${quota.value.fn.count.limit - quota.value.fn.count.used}개를 더 만들 수 있습니다.` : '함수를 더 만들 수 없습니다.'}</CardDescription>}
      </EmptyCard>
      {!demoMode && <EmptyCard>
        <CardActions><IconBox><Octicon name="plus" size={20} /></IconBox><Button variant="primary" disabled title="Serverless 함수 생성 API가 아직 없습니다">함수 만들기</Button></CardActions>
        <CardName>새 함수를 추가하세요</CardName>
        <CardDescription>함수 생성 API 계약이 공개되면 이곳에서 함수를 만들 수 있습니다.</CardDescription>
        {quota.value && <CardFooter><span>남은 함수 {Math.max(0, quota.value.fn.count.limit - quota.value.fn.count.used)}개</span><span>오늘 실행 {formatQuota(quota.value.fn.daily_executions)}</span></CardFooter>}
      </EmptyCard>}
    </Cards>
  </Section>;
}
