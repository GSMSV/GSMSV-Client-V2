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

export const PageMeta = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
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
  min-width: 0;
  align-items: center;
  gap: 12px;
`;

export const StepLine = styled.span`
  width: 36px;
  height: 1px;
  flex: 0 0 36px;
  background: ${({ theme }) => theme.colors.border};
`;

export const StepActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  @media (max-width: 480px) { width: 100%; flex-wrap: wrap; justify-content: flex-end; }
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

export const CardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  @media (max-width: 560px) { flex-wrap: wrap; }
`;

export const QuotaMeta = styled.span`
  color: ${({ theme }) => theme.colors.faint};
  ${font('caption')}
  text-align: right;

  @media (max-width: 560px) { text-align: left; }
`;

export const Hint = styled.p<{ $tone?: 'normal' | 'error' | 'success' }>`
  margin: 0;
  color: ${({ theme, $tone }) => $tone === 'error' ? theme.colors.danger : $tone === 'success' ? theme.colors.primary : theme.colors.faint};
  ${font('caption')}
`;

export const ResourceFields = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

export const PreviewBlock = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.raised};
  color: ${({ theme }) => theme.colors.muted};
  ${font('caption')}

  & > span { min-width: 0; overflow-wrap: anywhere; }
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
  padding: 24px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: 0 16px 48px #0006;
`;

export const DialogHeading = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const DialogIcon = styled.span<{ $tone: 'warning' | 'neutral' }>`
  display: inline-flex;
  flex: 0 0 24px;
  align-items: center;
  justify-content: center;
  color: ${({ theme, $tone }) => $tone === 'warning' ? theme.colors.warning : theme.colors.primary};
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
  gap: 8px;
  margin-top: 8px;
`;
