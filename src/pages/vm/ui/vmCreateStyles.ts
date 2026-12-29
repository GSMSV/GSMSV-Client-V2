import styled from 'styled-components';
import { Surface } from './VmDemoPrimitives';
import { font } from '../../../shared/theme';

export const Steps = styled.nav`
  display: flex;
  align-items: center;
  gap: 16px;

  @media (max-width: 600px) { flex-wrap: wrap; gap: 8px; }
`;

export const StepArea = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;

  @media (max-width: 600px) { gap: 8px; }
`;

export const StepHead = styled.div`
  display: flex;
  min-height: 42px;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  @media (max-width: 760px) {
    align-items: stretch;
    flex-direction: column;
  }
`;

export const TopActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  @media (max-width: 760px) { flex-wrap: wrap; justify-content: flex-start; }
`;

export const TextButton = styled.button`
  display: inline-flex;
  min-height: 42px;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: transparent;
  color: ${({ theme }) => theme.colors.text};
  ${font('button')}
  cursor: pointer;
  &:hover { background: ${({ theme }) => theme.colors.overlayHover}; }
`;

export const LabelWithRequired = styled.span`
  color: ${({ theme }) => theme.colors.muted};
  &::after { content: ' *'; color: ${({ theme }) => theme.colors.primary}; }
`;

export const ReviewRows = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const DataRows = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

export const DataRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 16px;
  svg { flex: 0 0 16px; color: ${({ theme }) => theme.colors.muted}; margin-top: 2px; }
`;

export const SelectionTitle = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  ${font('title')}
`;

export const TablelessQuota = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const Accent = styled.span`
  color: ${({ theme }) => theme.colors.primary};
  font: 500 ${({ theme }) => theme.typography.bodySmall.size}px/${({ theme }) => theme.typography.bodySmall.lineHeight}px ${({ theme }) => theme.typography.bodySmall.family}, sans-serif;
`;

export const QuotaTrack = styled.div`
  height: 8px;
  margin-top: 8px;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.raised};
`;

export const QuotaFill = styled.div<{ $percent: number }>`
  width: ${({ $percent }) => Math.min(100, $percent)}%;
  height: 100%;
  border-radius: inherit;
  background: ${({ theme }) => theme.colors.primary};
`;

export const RequestDialog = styled(Surface)`
  width: 480px;
  max-width: calc(100vw - 32px);
`;

export const DialogField = styled.label`
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: ${({ theme }) => theme.colors.muted};
  ${font('label')}
`;

export const FieldError = styled.span`
  color: ${({ theme }) => theme.colors.danger};
  ${font('caption')}
`;

/**
 * 목데이터의 학생 전체 몫(vCPU). 다른 학생들의 VM이 처음에는 몫을 거의 다 쓰고 있고,
 * 부족 안내를 처음 본 뒤 잠시 지나면 그 작업이 끝나 자원이 돌아온다.
 */
