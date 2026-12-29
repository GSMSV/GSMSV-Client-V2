import { LoadingCard } from '../../../shared/ui/feedback';
import { SectionTitle } from '../../../shared/ui/typography';
import type { DemoLoadState } from '../model/homeModel';
import { Cards, CompactStateError, DocsStateError, FirstVisitCards, FirstVisitStateError, Section, TallStateError } from './styles';

interface HomeLoadingStateProps {
  demoLoad: DemoLoadState;
  showFirstVisit: boolean;
  retry: () => void;
}

/** 데모 홈 데이터를 불러오는 동안, 또는 불러오지 못했을 때 보여 주는 자리 표시 카드. */
export function HomeLoadingState({ demoLoad, showFirstVisit, retry }: HomeLoadingStateProps) {
  return demoLoad === 'error' ? (
    showFirstVisit ? <>
      <FirstVisitCards><FirstVisitStateError onRetry={retry} /><FirstVisitStateError onRetry={retry} /></FirstVisitCards>
      <DocsStateError onRetry={retry} />
    </> : <>
      <CompactStateError size="compact" onRetry={retry} />
      <TallStateError onRetry={retry} />
      {['Serverless', 'Database', 'Apps'].map(label => <Section key={label}>
        <SectionTitle>{label}</SectionTitle>
        <Cards><TallStateError onRetry={retry} /><TallStateError onRetry={retry} /></Cards>
      </Section>)}
    </>
  ) : showFirstVisit ? <>
    <FirstVisitCards><LoadingCard height={330} /><LoadingCard height={330} /></FirstVisitCards>
    <LoadingCard height={256} />
  </> : <>
    <LoadingCard height={140} />
    <LoadingCard height={194} />
    {['Serverless', 'Database', 'Apps'].map(label => <Section key={label}>
      <SectionTitle>{label}</SectionTitle>
      <Cards><LoadingCard height={194} /><LoadingCard height={194} /></Cards>
    </Section>)}
  </>;
}
