import styled from 'styled-components';
import { ModalSurface } from '../../../shared/ui/feedback';
import { font } from '../../../shared/theme';

export const Page = styled.div`
  display: flex;
  width: 100%;
  max-width: 1224px;
  flex-direction: column;
  gap: 24px;
  padding: 40px;

  @media (max-width: 760px) { padding: 24px 16px; }
`;

export const Heading = styled.h1`
  width: 100%;
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  ${font('h1')}
`;

export const StepRow = styled.div`
  display: flex;
  min-height: 42px;
  align-items: center;
  justify-content: space-between;
  gap: 24px;

  @media (max-width: 760px) { flex-wrap: wrap; }
`;

export const Steps = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const StepLine = styled.span`
  width: 36px;
  height: 1px;
  background: ${({ theme }) => theme.colors.border};
`;

export const Segmented = styled.fieldset`
  display: flex;
  width: 100%;
  height: 42px;
  gap: 4px;
  padding: 4px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.field};
`;

export const Segment = styled.button<{ $selected: boolean }>`
  display: inline-flex;
  min-height: ${({ theme }) => theme.size.control - 8}px;
  min-width: 0;
  flex: 1 1 0;
  align-items: center;
  justify-content: center;
  padding: 0 12px;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.base}px;
  color: ${({ theme, $selected }) => $selected ? theme.colors.primary : theme.colors.muted};
  background: ${({ theme, $selected }) => $selected ? theme.colors.primarySoft : 'transparent'};
  font-family: ${({ theme }) => theme.typography.button.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.button.size}px;
  font-weight: ${({ theme }) => theme.typography.button.weight};
  line-height: ${({ theme }) => theme.typography.button.lineHeight}px;
  cursor: pointer;

  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 1px; }
`;

export const Card = styled.section`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
`;

export const AccountRow = styled.div`
  display: flex;
  min-height: 42px;
  align-items: center;
  gap: 16px;

  @media (max-width: 460px) { flex-wrap: wrap; }
`;

export const AccountText = styled.div`
  display: flex;
  min-width: 0;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 4px;
`;

export const Caption = styled.span`
  color: ${({ theme }) => theme.colors.faint};
  ${font('label')}
`;

export const Body = styled.span`
  color: ${({ theme }) => theme.colors.text};
  ${font('bodySmall')}
`;

export const IconSlot = styled.span`
  display: inline-flex;
  width: 16px;
  height: 16px;
  flex: 0 0 16px;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.muted};
`;

export const FieldGrid = styled.div<{ $stacked: boolean }>`
  display: grid;
  grid-template-columns: ${({ $stacked }) => $stacked ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))'};
  gap: 16px;

  @media (max-width: 760px) { grid-template-columns: minmax(0, 1fr); }
`;

export const DialogBackdrop = styled(ModalSurface)`
  display: grid;
  place-items: center;
  padding: 24px;
`;

export const Dialog = styled.section`
  display: flex;
  width: min(100%, 480px);
  flex-direction: column;
  gap: 16px;
  padding: 32px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: 0 16px 48px #0005;
`;

export const DialogCopy = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: ${({ theme }) => theme.colors.muted};
  ${font('bodySmall')}
`;

export const DialogActions = styled.div`
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
`;

export const SourceUnavailable = styled.div`
  display: flex;
  min-height: 72px;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.raised};
  color: ${({ theme }) => theme.colors.muted};
  ${font('bodySmall')}
`;
