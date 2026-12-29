import { teamRoleName, type TeamDetail } from '../../../entities/team';
import type { TeamInvitation } from '../api/teamInvitations';
import { Button } from '../../../shared/ui/controls';
import { Banner } from '../../../shared/ui/feedback';
import { Octicon } from '../../../shared/ui/icons';
import { SectionTitle } from '../../../shared/ui/typography';
import { isCurrentUserMember } from '../model/teamsHomeModel';
import { BottomGrid, Member, MemberCopy, MemberCount, MemberIcon, MemberList, MemberName, MemberPanel, MemberRole, TeamWarning } from './teamsHomeStyles';

export interface TeamMembersSectionProps {
  currentTeam: TeamDetail;
  invitedMembers: TeamInvitation[];
  invitationsError: boolean;
  onRetry: () => void;
}

export function TeamMembersSection({ currentTeam, invitedMembers, invitationsError, onRetry }: TeamMembersSectionProps) {
  return (
    <BottomGrid>
      <MemberPanel>
        <SectionTitle>팀원 · <MemberCount>{currentTeam.members.length + invitedMembers.length}명</MemberCount></SectionTitle>
        <MemberList>
          {currentTeam.members.map(member => (
            <Member key={member.member_id}>
              <MemberIcon aria-hidden="true"><Octicon name="person" size={18} /></MemberIcon>
              <MemberCopy><MemberName>{member.name}{isCurrentUserMember(member) ? ' (나)' : ''}</MemberName><MemberRole>{teamRoleName[member.role]}</MemberRole></MemberCopy>
            </Member>
          ))}
          {invitedMembers.map(invitation => (
            <Member key={invitation.id}>
              <MemberIcon aria-hidden="true"><Octicon name="person" size={18} /></MemberIcon>
              <MemberCopy><MemberName>{invitation.email}</MemberName><MemberRole>초대 대기</MemberRole></MemberCopy>
            </Member>
          ))}
        </MemberList>
        {invitationsError && currentTeam.permissions.invite_member && <TeamWarning role="alert">초대 중인 팀원을 불러오지 못했습니다. <Button variant="ghost" onClick={onRetry}>다시 시도</Button></TeamWarning>}
      </MemberPanel>
      <Banner
        title="팀 VM 사용 기간"
        description="첫 달은 VM 생성 시각부터 31일입니다. 이후 만료 7일 전부터 팀원 누구나 14일씩 연장할 수 있고, 알림은 팀원 전원에게 갑니다."
        tone="neutral"
        icon={<Octicon name="calendar" size={20} />}
      />
    </BottomGrid>
  );
}
