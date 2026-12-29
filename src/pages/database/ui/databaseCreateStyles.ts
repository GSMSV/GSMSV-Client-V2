import styled from 'styled-components';
import { ModalSurface } from '../../../shared/ui/feedback';
import { UsageCard } from '../../../shared/ui/data-display';
import { font } from '../../../shared/theme';

export const Page = styled.div`
  display: flex;
  width: 100%;
  max-width: 1224px;
  flex-direction: column;
  gap: 24px;
  padding: 40px;

  @media (max-width: 720px) { padding: 24px 16px; }
`;

export const Breadcrumb = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.faint};
  font: 400 12px/18px ${({ theme }) => theme.typography.body.family}, sans-serif;
`;

export const Heading = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;

  @media (max-width: 720px) {
    align-items: flex-start;
    flex-direction: column;
    gap: 12px;
  }
`;

export const Actions = styled.div`
  display: flex;
  flex: 0 0 auto;
  gap: 8px;
`;

export const Summary = styled.section`
  display: flex;
  gap: 16px;

  @media (max-width: 960px) { flex-wrap: wrap; }
`;

export const FlexibleUsageCard = styled(UsageCard)`
  min-width: 0;
  flex: 1 1 0;
`;

export const FormCard = styled.section`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
`;

export const FormSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const Label = styled.label`
  color: ${({ theme }) => theme.colors.muted};
  ${font('label')}
`;

export const EngineChoices = styled.fieldset`
  display: flex;
  width: 100%;
  height: ${({ theme }) => theme.size.control}px;
  gap: 4px;
  padding: 4px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.field};
`;

export const EngineButton = styled.button<{ $selected: boolean }>`
  display: inline-flex;
  min-height: ${({ theme }) => theme.size.control - 8}px;
  min-width: 0;
  flex: 1 1 0;
  align-items: center;
  justify-content: center;
  padding: 0 12px;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme, $selected }) => $selected ? theme.colors.primarySoft : 'transparent'};
  color: ${({ theme, $selected }) => $selected ? theme.colors.primary : theme.colors.muted};
  ${font('button')}
  cursor: pointer;

  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
  &:disabled { color: ${({ theme }) => theme.colors.faint}; cursor: not-allowed; }
`;

export const Field = styled.input`
  width: 100%;
  height: ${({ theme }) => theme.size.control}px;
  padding: 0 16px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.base}px;
  outline: none;
  background: ${({ theme }) => theme.colors.field};
  color: ${({ theme }) => theme.colors.text};
  ${font('bodySmall')}

  &::placeholder { color: ${({ theme }) => theme.colors.faint}; }
  &:focus { border-color: ${({ theme }) => theme.colors.primary}; }
`;

export const Notice = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  padding: 16px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.primarySoft};
  color: ${({ theme }) => theme.colors.text};
  ${font('bodySmall')}
`;

export const Quiet = styled.span`
  color: ${({ theme }) => theme.colors.faint};
`;

export const Retry = styled.button`
  margin-left: 8px;
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.primary};
  font: inherit;
  cursor: pointer;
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
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: 0 16px 48px #0005;
`;

export const DialogHeader = styled.header`
  display: flex;
  align-items: center;
  gap: 12px;
  color: ${({ theme }) => theme.colors.warning};
`;

export const DialogLine = styled.span`
  display: block;
  color: ${({ theme }) => theme.colors.muted};
  ${font('bodySmall')}
`;

export const DialogActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
`;
