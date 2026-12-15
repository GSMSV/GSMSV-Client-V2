import type { TeamDetail } from '../../entities/team';
import type { TeamInvitation } from '../../features/team/manage-invitations';
import { Octicon } from '../../shared/ui/icons';
import { Caption } from '../../shared/ui/typography';
import { MemberCount, PendingStat, PendingStatLabel, PendingStats, PendingStatValue } from './teamsHomeStyles';

export interface TeamPendingStatsProps {
  currentTeam: TeamDetail;
  invitedMembers: TeamInvitation[];
}

export function TeamPendingStats({ currentTeam, invitedMembers }: TeamPendingStatsProps) {
  return (
    <PendingStats>
      <PendingStat><PendingStatLabel><Octicon name="people" size={16} />팀원</PendingStatLabel><PendingStatValue>{currentTeam.members.length}명</PendingStatValue><Caption>초대 대기 <MemberCount>{invitedMembers.length}명</MemberCount></Caption></PendingStat>
      <PendingStat><PendingStatLabel><Octicon name="server" size={16} />팀 VM</PendingStatLabel><PendingStatValue>0개</PendingStatValue><Caption>승인 후 만들 수 있습니다</Caption></PendingStat>
      <PendingStat><PendingStatLabel><Octicon name="cpu" size={16} />팀 할당량</PendingStatLabel><PendingStatValue>승인 대기</PendingStatValue><Caption>관리자가 승인할 때 정합니다</Caption></PendingStat>
    </PendingStats>
  );
}
