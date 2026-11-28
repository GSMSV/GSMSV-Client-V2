import styled from 'styled-components';
import { font } from '../../shared/theme';
import { ErrorCard } from '../../shared/ui/feedback';

export const Page = styled.div`
  display: flex;
  width: 100%;
  max-width: 1224px;
  flex-direction: column;
  gap: 24px;
  padding: 40px;

  @media (max-width: 960px) {
    padding: 32px;
  }

  @media (max-width: 640px) {
    gap: 20px;
    padding: 20px 16px;
  }
`;

export const Heading = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;

  @media (max-width: 640px) {
    align-items: flex-start;
    flex-direction: column;
    gap: 12px;
  }
`;

export const Notice = styled.section`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.muted};
  ${font('bodySmall')}
`;

export const Sections = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

export const Section = styled.section`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 16px;
`;

export const Cards = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  width: 100%;

  @media (max-width: 640px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const Card = styled.article`
  display: flex;
  min-width: 0;
  min-height: 196px;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
`;

export const CardActions = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

export const IconBox = styled.span`
  display: inline-flex;
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  align-items: center;
  justify-content: center;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.raised};
  color: ${({ theme }) => theme.colors.text};
`;

export const CardName = styled.h3`
  overflow: hidden;
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  ${font('h2')}
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const CardFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: auto;
  color: ${({ theme }) => theme.colors.muted};
  ${font('caption')}

  > span:first-child {
    ${font('bodySmall')}
  }
`;

export const State = styled.span<{ $tone?: 'primary' | 'warning' | 'danger' }>`
  flex: 0 0 auto;
  color: ${({ theme, $tone }) => $tone === 'primary' ? theme.colors.primary : $tone === 'warning' ? theme.colors.warning : $tone === 'danger' ? theme.colors.danger : theme.colors.faint};
`;

export const EmptyCard = styled(Card)`
  justify-content: center;
`;

export const QuotaPanel = styled(Card)`
  min-height: 0;
`;

export const QuotaMetrics = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
`;

export const QuotaMetric = styled.div`
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
`;

export const QuotaLabel = styled.span`
  color: ${({ theme }) => theme.colors.muted};
  ${font('caption')}
`;

export const QuotaValue = styled.strong`
  color: ${({ theme }) => theme.colors.text};
  ${font('h2')}
`;

export const ResourceTable = styled.div`
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.base}px;
`;

export const ResourceTableHeader = styled.div`
  display: grid;
  grid-template-columns: minmax(180px, 2fr) repeat(3, minmax(100px, 1fr));
  gap: 16px;
  padding: 14px 20px;
  background: ${({ theme }) => theme.colors.raised};
  color: ${({ theme }) => theme.colors.muted};
  ${font('caption')}

  @media (max-width: 640px) {
    display: none;
  }
`;

export const ResourceTableEmpty = styled.div`
  padding: 24px 20px;
  color: ${({ theme }) => theme.colors.muted};
  ${font('bodySmall')}
`;




export const WorkPanel = styled.section`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
`;

export const WorkRow = styled.button`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 52px;
  padding: 8px 0;
  border: 0;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  background: transparent;
  color: ${({ theme }) => theme.colors.text};
  font: inherit;
  text-align: left;
  cursor: pointer;

  &:first-of-type { border-top: 0; }
  > svg { flex: none; color: ${({ theme }) => theme.colors.primary}; }

  &:hover strong { text-decoration: underline; }

  @media (max-width: 640px) {
    flex-wrap: wrap;
    justify-content: flex-start;
  }
`;

export const WorkCopy = styled.span`
  display: flex;
  min-width: 0;
  flex: 1 1 220px;
  flex-direction: column;
  gap: 4px;
  overflow-wrap: anywhere;
  color: ${({ theme }) => theme.colors.text};
  ${font('bodySmall')}
`;

export const WorkDetails = styled.span`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  color: ${({ theme }) => theme.colors.faint};
  ${font('caption')}
`;

export const WorkDialog = styled.div`
  display: flex;
  width: min(480px, calc(100vw - 32px));
  flex-direction: column;
  gap: 16px;
  padding: 24px;

  p {
    margin: 0;
    color: ${({ theme }) => theme.colors.muted};
    overflow-wrap: anywhere;
  }
`;

export const WorkDialogTitle = styled.h2`
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
  ${font('h2')}

  svg { flex-shrink: 0; }
`;

export const WorkDialogActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
`;

export const ResourceLink = styled.button`
  width: fit-content;
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.primary};
  font: inherit;
  cursor: pointer;
  &:hover { text-decoration: underline; }
`;

export const FirstVisitCards = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;

  @media (max-width: 640px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const FirstVisitCard = styled(Card)`
  min-height: 330px;
  padding: 24px;
`;

export const FirstVisitTitle = styled.h3`
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  ${font('h2')}
`;

export const FirstVisitActions = styled(CardActions)`
  justify-content: flex-end;
  margin-top: auto;
`;

export const DocsPanel = styled(Card)`
  min-height: 256px;
  padding: 24px;
`;

export const DocsRow = styled.div`
  display: flex;
  min-height: 50px;
  align-items: center;
  gap: 16px;
  padding: 12px 0;
  border-top: 1px solid ${({ theme }) => theme.colors.border};

  &:last-child { border-bottom: 1px solid ${({ theme }) => theme.colors.border}; }
`;

export const DocsCopy = styled.div`
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 4px;
`;

export const DocsLink = styled.button`
  min-height: ${({ theme }) => theme.size.control}px;
  padding: 0 16px;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.raised};
  color: ${({ theme }) => theme.colors.text};
  ${font('button')}
  cursor: pointer;

  &:hover { background: ${({ theme }) => theme.colors.raisedHover}; }
`;

export const CompactStateError = styled(ErrorCard)`
  height: 140px;
`;

export const TallStateError = styled(ErrorCard)`
  height: 194px;
`;

export const FirstVisitStateError = styled(ErrorCard)`
  height: 330px;
`;

export const DocsStateError = styled(ErrorCard)`
  height: 256px;
`;

export const FailureCard = styled(Card)`
  min-height: 0;
  gap: 12px;
`;

export const FailureTitle = styled.h2`
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  ${font('h2')}

  svg { flex: none; color: ${({ theme }) => theme.colors.danger}; }
`;

export const FailureActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
`;

export const VmPanel = styled(Card)`
  min-height: 0;
`;

export const VmTable = styled.div`
  display: flex;
  min-width: 0;
  flex-direction: column;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const vmColumns = 'minmax(0, 241fr) minmax(0, 142fr) minmax(0, 252fr) minmax(0, 142fr) minmax(0, 142fr) minmax(0, 175fr)';

export const VmTableHeader = styled.div`
  display: grid;
  grid-template-columns: ${vmColumns};
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.raised};
  color: ${({ theme }) => theme.colors.muted};
  ${font('caption')}

  > span { padding: 12px; }

  @media (max-width: 800px) { display: none; }
`;

export const VmTableRow = styled.div`
  display: grid;
  min-height: 66px;
  grid-template-columns: ${vmColumns};
  align-items: center;
  color: ${({ theme }) => theme.colors.text};
  ${font('bodySmall')}

  > * { min-width: 0; padding: 0 12px; overflow-wrap: anywhere; }

  @media (max-width: 800px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px 0;
    padding: 16px 0;
  }
`;

export const VmNameCell = styled.span`
  display: flex;
  align-items: center;
  gap: 8px;

  svg { flex: none; color: ${({ theme }) => theme.colors.primary}; }

  @media (max-width: 800px) { grid-column: 1 / -1; }
`;

export const VmCellLabel = styled.span`
  display: none;
  color: ${({ theme }) => theme.colors.faint};
  ${font('caption')}

  @media (max-width: 800px) { display: block; }
`;

export const VmCell = styled.span<{ $tone?: 'primary' }>`
  display: flex;
  flex-direction: column;
  gap: 2px;
  color: ${({ theme, $tone }) => $tone === 'primary' ? theme.colors.primary : theme.colors.text};
`;

export const VmActions = styled.span`
  display: flex;
  align-items: center;
  gap: 8px;

  @media (max-width: 800px) { grid-column: 1 / -1; }
`;

export const GraduationCount = styled.span`
  color: ${({ theme }) => theme.colors.primary};
`;
