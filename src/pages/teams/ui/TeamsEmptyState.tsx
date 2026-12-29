import { Button } from '../../../shared/ui/controls';
import { Octicon } from '../../../shared/ui/icons';
import { DotList, EmptyActions, EmptyCopy, EmptyState, EmptyTitle } from './teamsHomeStyles';

export interface TeamsEmptyStateProps {
  navigate: (to: string) => void;
}

export function TeamsEmptyState({ navigate }: TeamsEmptyStateProps) {
  return (
    <EmptyState>
      <EmptyTitle><Octicon name="people" size={20} />아직 속한 팀이 없습니다</EmptyTitle>
      <EmptyCopy>팀을 만들거나 팀장에게 초대를 받으면 팀 VM을 함께 관리할 수 있습니다.</EmptyCopy>
      <DotList>
        <li>· 초대 메일의 링크를 누르면 바로 합류합니다.</li>
        <li>· 개인 Resource는 지금처럼 사용할 수 있습니다.</li>
      </DotList>
      <EmptyActions>
        <Button variant="secondary" icon={<Octicon name="book" size={16} />} onClick={() => navigate('/docs')}>팀 사용법</Button>
        <Button variant="primary" icon={<Octicon name="people" size={16} />} onClick={() => navigate('/teams/new')}>팀 만들기</Button>
      </EmptyActions>
    </EmptyState>
  );
}
