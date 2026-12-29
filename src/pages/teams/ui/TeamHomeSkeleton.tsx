import { LoadingCard } from '../../../shared/ui/feedback';
import { SectionTitle } from '../../../shared/ui/typography';
import { SkeletonServices, SkeletonStack } from './teamsHomeStyles';

export function TeamHomeSkeleton() {
  return (
    <SkeletonStack aria-label="팀 정보를 불러오는 중입니다" aria-busy="true">
      <LoadingCard height={205} />
      <LoadingCard height={210} />
      <section><SectionTitle>팀 서비스</SectionTitle><SkeletonServices><LoadingCard height={130} /><LoadingCard height={130} /><LoadingCard height={130} /></SkeletonServices></section>
      <LoadingCard height={220} />
    </SkeletonStack>
  );
}
