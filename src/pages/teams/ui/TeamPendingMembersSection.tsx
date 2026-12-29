import { teamRoleName, type TeamDetail } from '../../../entities/team';
import type { TeamInvitation } from '../api/teamInvitations';
import { Button } from '../../../shared/ui/controls';
import { SectionTitle } from '../../../shared/ui/typography';
import { formatDotDate, formatMonthDay, isCurrentUserMember } from '../model/teamsHomeModel';
import { PendingMemberGrid, PendingMemberTable, PendingTone, QuotaPanel, TeamWarning } from './teamsHomeStyles';

export interface TeamPendingMembersSectionProps {
  currentTeam: TeamDetail;
  invitedMembers: TeamInvitation[];
  invitationsError: boolean;
  onRetry: () => void;
}

export function TeamPendingMembersSection({ currentTeam, invitedMembers, invitationsError, onRetry }: TeamPendingMembersSectionProps) {
  return (
    <QuotaPanel aria-label="팀원">
      <SectionTitle>팀원</SectionTitle>
      <PendingMemberTable>
        <PendingMemberGrid $header aria-hidden="true"><span>이름</span><span>역할</span><span>상태</span><span>합류일</span></PendingMemberGrid>
        {currentTeam.members.map(member => (
          <PendingMemberGrid key={member.member_id}>
            <span>{member.name}{isCurrentUserMember(member) ? ' (나)' : ''}</span>
            <span>{member.role === 'leader' ? <PendingTone $tone="primary">{teamRoleName[member.role]}</PendingTone> : teamRoleName[member.role]}</span>
            <span>합류</span>
            <span>{formatDotDate(member.joined_at)}</span>
          </PendingMemberGrid>
        ))}
        {invitedMembers.map(invitation => (
          <PendingMemberGrid key={invitation.id}>
            <span>{invitation.email}</span>
            <span>{teamRoleName.member}</span>
            <span><PendingTone $tone="warning">초대 대기{formatMonthDay(invitation.expires_at) ? ` · ${formatMonthDay(invitation.expires_at)} 만료` : ''}</PendingTone></span>
            <span>—</span>
          </PendingMemberGrid>
        ))}
      </PendingMemberTable>
      {invitationsError && currentTeam.permissions.invite_member && <TeamWarning role="alert">초대 중인 팀원을 불러오지 못했습니다. <Button variant="ghost" onClick={onRetry}>다시 시도</Button></TeamWarning>}
    </QuotaPanel>
  );
}
