import styled from 'styled-components';
import { font } from '../../../shared/theme';
import { UsageCard } from '../../../shared/ui/data-display';

export const Page = styled.div`
  box-sizing: border-box;
  display: flex;
  width: 100%;
  max-width: 1224px;
  flex-direction: column;
  gap: 24px;
  padding: 40px;
  container: team-home / inline-size;

  @media (max-width: 960px) { padding: 24px; }
  @media (max-width: 600px) { padding: 16px; gap: 20px; }
`;

export const Heading = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;

  @container team-home (max-width: 760px) {
    align-items: flex-start;
    flex-direction: column;
    gap: 16px;
  }
`;

export const TitleBlock = styled.div`
  display: flex;
  min-width: 0;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 8px;
`;

export const MemberCount = styled.strong`
  color: ${({ theme }) => theme.colors.primary};
  font-weight: 500;
`;

export const TeamWarning = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.warning};
  ${font('caption')}
`;

export const Actions = styled.div`
  display: flex;
  min-width: 0;
  flex: 0 0 auto;
  flex-wrap: wrap;
  gap: 8px;
`;

export const QuotaPanel = styled.section`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};

  @container team-home (max-width: 560px) { padding: 16px; }
`;

export const SectionHeading = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
`;

export const QuotaRows = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const QuotaRow = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 8px 16px;
  color: ${({ theme }) => theme.colors.muted};
  ${font('caption')}
`;

export const QuotaValue = styled.span<{ $tone?: 'warning' | 'danger' }>`
  color: ${({ theme, $tone }) => $tone === 'danger' ? theme.colors.danger : $tone === 'warning' ? theme.colors.warning : theme.colors.muted};
`;

export const MeterTrack = styled.div`
  grid-column: 1 / -1;
  height: 6px;
  overflow: hidden;
  border-radius: 3px;
  background: ${({ theme }) => theme.colors.raised};
`;

export const MeterFill = styled.div<{ $value: number; $tone: 'primary' | 'warning' | 'danger' }>`
  width: ${({ $value }) => `${Math.max(0, Math.min($value, 100))}%`};
  height: 100%;
  border-radius: inherit;
  background: ${({ theme, $tone }) => $tone === 'danger' ? theme.colors.danger : $tone === 'warning' ? theme.colors.warning : theme.colors.primary};
`;

export const QuotaFoot = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  color: ${({ theme }) => theme.colors.faint};
  ${font('caption')}

  @container team-home (max-width: 700px) {
    align-items: flex-start;
    flex-direction: column;
  }
`;

export const VmPanel = styled.section`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};

  @container team-home (max-width: 560px) { padding: 16px; }
`;

export const VmTable = styled.div`
  display: grid;
  grid-template-columns: 1.15fr 0.75fr 1.35fr 1fr 1fr 56px;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.raised};
  color: ${({ theme }) => theme.colors.faint};
  ${font('caption')}

  @container team-home (max-width: 700px) { display: none; }
`;

export const VmNotice = styled.div`
  display: flex;
  min-height: 74px;
  align-items: center;
  justify-content: center;
  padding: 16px;
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.base}px;
  color: ${({ theme }) => theme.colors.faint};
  ${font('bodySmall')}
  text-align: center;
`;

export const VmDataRow = styled.div`
  display: grid;
  grid-template-columns: 1.15fr 0.75fr 1.35fr 1fr 1fr 56px;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 58px;
  padding: 8px 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.muted};
  ${font('bodySmall')}

  &:last-child { border-bottom: 0; }

  @container team-home (max-width: 700px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
    padding: 16px 0;
  }
`;

export const VmCell = styled.div`
  min-width: 0;
  overflow-wrap: anywhere;

  @container team-home (max-width: 700px) {
    display: grid;
    grid-template-columns: minmax(84px, 0.35fr) minmax(0, 1fr);
    align-items: start;
    gap: 8px;
    color: ${({ theme }) => theme.colors.text};

    &::before {
      content: attr(data-label);
      color: ${({ theme }) => theme.colors.faint};
    }
  }
`;

export const VmNameButton = styled.button`
  justify-self: start;
  border: 0;
  padding: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.primary};
  font: inherit;
  text-align: left;
  cursor: pointer;

  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 3px; }
`;

export const ServiceSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
`;

export const ServiceCards = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;

  @container team-home (max-width: 900px) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  @container team-home (max-width: 600px) { grid-template-columns: minmax(0, 1fr); }
`;

export const DatabaseUsageCard = styled(UsageCard)`
  width: 100%;
`;

export const ServiceCard = styled.article`
  display: flex;
  min-height: 130px;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
`;

export const ServiceCardLabel = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${({ theme }) => theme.colors.muted};
  ${font('caption')}
`;

export const ServiceCount = styled.strong`
  color: ${({ theme }) => theme.colors.faint};
  ${font('h2')}
`;

export const BottomGrid = styled.div`
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  align-items: start;
  gap: 16px;
  width: 100%;

  @container team-home (max-width: 760px) { grid-template-columns: minmax(0, 1fr); }
`;

export const MemberPanel = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};

  @container team-home (max-width: 560px) { padding: 16px; }
`;

export const MemberList = styled.ul`
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Member = styled.li`
  display: flex;
  min-height: 56px;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.text};
`;

export const MemberIcon = styled.span`
  display: inline-flex;
  width: 20px;
  height: 20px;
  flex: 0 0 20px;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.muted};
`;

export const MemberCopy = styled.div`
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
`;

export const MemberName = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  ${font('bodySmall')}
`;

export const MemberRole = styled.span`
  color: ${({ theme }) => theme.colors.faint};
  ${font('caption')}
`;

export const EmptyState = styled.section`
  display: flex;
  width: min(100%, 512px);
  flex-direction: column;
  gap: 12px;
  margin: 0 auto;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
`;

export const EmptyTitle = styled.h2`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  ${font('h2')}
`;

export const EmptyCopy = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted};
  ${font('caption')}
`;

export const DotList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  color: ${({ theme }) => theme.colors.muted};
  ${font('caption')}
  list-style: none;
`;

export const EmptyActions = styled.div`
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
`;

export const SkeletonStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
`;

export const SkeletonServices = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;

  @container team-home (max-width: 900px) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  @container team-home (max-width: 600px) { grid-template-columns: minmax(0, 1fr); }
`;

// Figma 25 승인 대기: 요약 카드 3개 + 팀원 표 + 팀 VM 만들기 안내 카드.
export const PendingStats = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;

  @container team-home (max-width: 760px) { grid-template-columns: minmax(0, 1fr); }
`;

export const PendingStat = styled.article`
  display: flex;
  min-width: 0;
  min-height: 150px;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
`;

export const PendingStatLabel = styled.span`
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${({ theme }) => theme.colors.muted};
  ${font('label')}
`;

export const PendingStatValue = styled.strong`
  color: ${({ theme }) => theme.colors.text};
  ${font('h2')}
`;

export const PendingMemberTable = styled.div`
  width: 100%;
  overflow-x: auto;
`;

export const PendingMemberGrid = styled.div<{ $header?: boolean }>`
  display: grid;
  min-width: 560px;
  grid-template-columns: 1.2fr 1fr 1.1fr 0.8fr;
  align-items: center;
  min-height: ${({ $header }) => $header ? '36px' : '46px'};
  padding: 0 12px;
  border-radius: ${({ theme, $header }) => $header ? `${theme.radii.base}px` : '0'};
  border-bottom: ${({ theme, $header }) => $header ? '0' : `1px solid ${theme.colors.border}`};
  background: ${({ theme, $header }) => $header ? theme.colors.raised : 'transparent'};
  color: ${({ theme, $header }) => $header ? theme.colors.faint : theme.colors.muted};
  font: ${({ theme, $header }) => $header
    ? `${theme.typography.caption.weight} ${theme.typography.caption.size}px/${theme.typography.caption.lineHeight}px ${theme.typography.caption.family}`
    : `${theme.typography.bodySmall.weight} ${theme.typography.bodySmall.size}px/${theme.typography.bodySmall.lineHeight}px ${theme.typography.bodySmall.family}`}, sans-serif;

  > span:first-child { color: ${({ theme, $header }) => $header ? theme.colors.faint : theme.colors.text}; }
`;

export const PendingTone = styled.span<{ $tone: 'primary' | 'warning' }>`
  color: ${({ theme, $tone }) => $tone === 'primary' ? theme.colors.primary : theme.colors.warning};
`;

export const PendingVmCard = styled.section`
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr) auto;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.muted};

  @container team-home (max-width: 600px) {
    grid-template-columns: 20px minmax(0, 1fr);
    > button { grid-column: 1 / -1; justify-self: start; }
  }
`;

export const PendingVmCopy = styled.div`
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 4px;

  strong { color: ${({ theme }) => theme.colors.text}; font: 500 14px/20px ${({ theme }) => theme.typography.bodySmall.family}, sans-serif; }
  span { ${font('bodySmall')} }
`;
