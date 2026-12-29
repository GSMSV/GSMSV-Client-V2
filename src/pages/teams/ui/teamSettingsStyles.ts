import styled from 'styled-components';
import { font } from '../../../shared/theme';

export const Page = styled.div`
  box-sizing: border-box;
  display: flex;
  width: 100%;
  max-width: 1224px;
  flex-direction: column;
  gap: 24px;
  padding: 40px;
  container: team-settings / inline-size;

  @media (max-width: 960px) {
    padding: 24px;
  }

  @media (max-width: 600px) {
    padding: 16px;
  }
`;

export const Breadcrumb = styled.p`
  width: 100%; margin: 0; color: ${({ theme }) => theme.colors.faint};
  font: 400 12px/18px ${({ theme }) => theme.typography.body.family}, sans-serif;
  overflow-wrap: anywhere;
`;

export const Heading = styled.header`
  display: flex; align-items: flex-end; justify-content: space-between; gap: 24px;
`;

export const Subtitle = styled.p`
  margin: 0; color: ${({ theme }) => theme.colors.muted};
  overflow-wrap: anywhere;
  ${font('body')}
`;
export const RoleName = styled.strong`color: ${({ theme }) => theme.colors.primary}; font-weight: 500;`;

export const Panel = styled.section`
  box-sizing: border-box; display: flex; min-width: 0; flex-direction: column; gap: 16px;
  padding: 24px; border-radius: ${({ theme }) => theme.radii.base}px; background: ${({ theme }) => theme.colors.surface};

  @container team-settings (max-width: 560px) {
    padding: 16px;
  }
`;
export const Muted = styled.p`
  margin: 0; color: ${({ theme }) => theme.colors.muted};
  ${font('caption')}
`;
export const MemberTable = styled.div`display: flex; flex-direction: column; width: 100%;`;
export const TableHeader = styled.div`
  display: grid; grid-template-columns: minmax(220px, 1fr) minmax(160px, 1fr) minmax(140px, .7fr) minmax(160px, .8fr);
  gap: 12px; padding: 12px 16px; border-radius: ${({ theme }) => theme.radii.base}px; background: ${({ theme }) => theme.colors.raised};
  color: ${({ theme }) => theme.colors.faint}; ${font('caption')}

  @container team-settings (max-width: 1040px) {
    display: none;
  }
`;
export const MemberRow = styled.div`
  display: grid; grid-template-columns: minmax(220px, 1fr) minmax(160px, 1fr) minmax(140px, .7fr) minmax(160px, .8fr);
  gap: 12px; align-items: center; min-height: 56px; padding: 8px 16px; border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.text}; ${font('bodySmall')}

  @container team-settings (max-width: 1040px) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 8px 12px;
    padding: 12px 0;
  }
`;
export const MemberIdentity = styled.div`display: flex; min-width: 0; align-items: center; gap: 8px;`;
export const Avatar = styled.img`width: 28px; height: 28px; flex: 0 0 28px; border-radius: 50%; object-fit: cover;`;
export const AvatarFallback = styled.span`
  display: inline-grid; width: 28px; height: 28px; flex: 0 0 28px; place-items: center; border-radius: 50%; background: ${({ theme }) => theme.colors.raised}; color: ${({ theme }) => theme.colors.muted};
`;
export const MemberLabel = styled.span`overflow: hidden; text-overflow: ellipsis; white-space: nowrap;`;
export const RoleText = styled.span<{ $leader?: boolean }>`color: ${({ theme, $leader }) => $leader ? theme.colors.primary : theme.colors.muted};`;
export const JoinedDate = styled(Muted)`
  > span { display: none; }

  @container team-settings (max-width: 1040px) {
    grid-column: 1 / -1;
    > span { display: inline; }
  }
`;
export const RowActions = styled.div`
  display: flex; justify-content: flex-start; gap: 8px;

  @container team-settings (max-width: 1040px) {
    grid-column: 1 / -1;
    flex-wrap: wrap;
    &:empty { display: none; }
  }
`;
export const TwoColumns = styled.div`
  display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; width: 100%;

  @container team-settings (max-width: 760px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;
export const InviteHeader = styled.div`
  display: flex; align-items: center; justify-content: space-between; gap: 12px;

  @container team-settings (max-width: 1040px) {
    flex-wrap: wrap;
  }
`;
export const InviteForm = styled.form`display: flex; flex-direction: column; gap: 12px; width: 100%;`;
export const Hint = styled.p`
  margin: 0; color: ${({ theme }) => theme.colors.muted}; white-space: pre-line;
  ${font('caption')}
`;
export const InvitationList = styled.ul`display: flex; flex-direction: column; gap: 0; margin: 0; padding: 0; list-style: none;`;
export const InvitationRow = styled.li`
  display: flex; min-width: 0; align-items: center; gap: 12px; padding: 16px 0; border-bottom: 1px solid ${({ theme }) => theme.colors.border};

  @container team-settings (max-width: 1040px) {
    flex-wrap: wrap;
  }
`;
export const InvitationCopy = styled.div`
  display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 8px;

  @container team-settings (max-width: 1040px) {
    flex: 1 1 calc(100% - 32px);
  }
`;
export const InvitationEmail = styled.strong`
  overflow-wrap: anywhere; color: ${({ theme }) => theme.colors.text};
  ${font('bodySmall')}
`;
export const InvitationMeta = styled.span`
  color: ${({ theme }) => theme.colors.muted};
  ${font('caption')}
`;
export const InviteRowActions = styled.div`
  display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 4px; margin-top: 8px;

  @container team-settings (max-width: 1040px) {
    width: 100%;
    justify-content: flex-start;
  }
`;
export const QuotaRows = styled.div`display: flex; flex-direction: column; gap: 16px;`;
export const QuotaRow = styled.div`display: flex; flex-direction: column; gap: 8px;`;
export const QuotaLabel = styled.div`display: flex; justify-content: space-between; gap: 16px; color: ${({ theme }) => theme.colors.muted}; font-size: 12px;`;
export const Meter = styled.div`height: 8px; overflow: hidden; border-radius: ${({ theme }) => theme.radii.base}px; background: ${({ theme }) => theme.colors.field};`;
export const MeterFill = styled.div<{ $percent: number; $warning: boolean }>`height: 100%; width: ${({ $percent }) => `${$percent}%`}; background: ${({ theme, $warning }) => $warning ? theme.colors.warning : theme.colors.primary};`;
export const QuotaFooter = styled.div`
  display: flex; align-items: center; justify-content: space-between; gap: 16px;

  @container team-settings (max-width: 560px) {
    align-items: flex-start;
    flex-direction: column;
  }
`;
export const RoleCards = styled.div`display: flex; flex-direction: column; gap: 16px;`;
export const RoleCard = styled.div`display: grid; grid-template-columns: 20px minmax(0, 1fr); gap: 16px; align-items: start;`;
export const RoleIcon = styled.span`display: inline-flex; justify-content: center; color: ${({ theme }) => theme.colors.muted};`;
export const RoleCopy = styled.div`display: flex; flex-direction: column; gap: 4px;`;
export const RoleLabel = styled.span`color: ${({ theme }) => theme.colors.faint}; font-size: 12px; line-height: 18px;`;
export const RoleDescription = styled.span`color: ${({ theme }) => theme.colors.text}; font-size: 14px; line-height: 22px;`;
export const DangerPanel = styled.section`
  display: flex; align-items: center; gap: 16px; padding: 16px; border-radius: ${({ theme }) => theme.radii.base}px; background: ${({ theme }) => theme.colors.dangerSoft};

  @container team-settings (max-width: 560px) {
    display: grid;
    grid-template-columns: 20px minmax(0, 1fr);
    align-items: start;
  }
`;
export const DangerIcon = styled.span`display: inline-flex; flex: 0 0 20px; color: ${({ theme }) => theme.colors.danger};`;
export const DangerCopy = styled.div`display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 8px;`;
export const DangerTitle = styled.strong`color: ${({ theme }) => theme.colors.danger}; font-size: 14px; line-height: 20px;`;
export const DangerActions = styled.div`
  display: flex; flex: 0 0 auto; gap: 8px;

  @container team-settings (max-width: 560px) {
    grid-column: 1 / -1;
    flex-wrap: wrap;
  }
`;
export const InlineError = styled.p`
  margin: 0; color: ${({ theme }) => theme.colors.danger};
  ${font('caption')}
`;
