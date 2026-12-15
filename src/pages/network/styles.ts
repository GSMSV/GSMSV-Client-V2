import { Link } from 'react-router';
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

  @media (max-width: 760px) { gap: 20px; padding: 24px; }
  @media (max-width: 480px) { padding: 16px; }
`;

export const Breadcrumb = styled(Link)`
  margin: 0;
  color: ${({ theme }) => theme.colors.faint};
  ${font('caption')}
  text-decoration: none;
`;

export const Heading = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const Tabs = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;

  @media (max-width: 600px) {
    flex-wrap: nowrap;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scrollbar-width: none;
    &::-webkit-scrollbar { display: none; }
  }
`;

export const Tab = styled(Link)<{ $active?: boolean }>`
  display: inline-flex;
  min-height: 42px;
  align-items: center;
  padding: 0 16px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme, $active }) => $active ? theme.colors.primarySoft : 'transparent'};
  color: ${({ theme, $active }) => $active ? theme.colors.primary : theme.colors.muted};
  ${font('button')}
  text-decoration: none;

  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }

  @media (max-width: 600px) { flex: 0 0 auto; }
`;

export const Banner = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
`;

export const BannerText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  ${font('bodySmall')}
`;

export const BannerCaption = styled.span`
  color: ${({ theme }) => theme.colors.faint};
`;

export const Surface = styled.section`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};

  @media (max-width: 600px) { padding: 16px; }
`;

export const ErrorPanel = styled(ErrorCard)<{ $height: number }>`
  width: 100%;
  height: ${({ $height }) => $height}px;
`;

export const SectionHeading = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
`;

export const SectionActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
`;

export const TableWrap = styled.div`
  width: 100%;
  overflow-x: auto;
  border-radius: ${({ theme }) => theme.radii.base}px;
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  color: ${({ theme }) => theme.colors.muted};
  ${font('bodySmall')}
  text-align: left;

  thead { background: ${({ theme }) => theme.colors.raised}; }
  th { color: ${({ theme }) => theme.colors.muted}; ${font('label')} }
  th, td { padding: 12px; white-space: nowrap; }
  tbody tr + tr { border-top: 1px solid ${({ theme }) => theme.colors.border}; }
`;

export const TableActions = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

export const IconButton = styled.button`
  display: inline-flex;
  width: 42px;
  height: 42px;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: transparent;
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;

  &:hover:not(:disabled) { background: ${({ theme }) => theme.colors.overlayHover}; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
  &:disabled { color: ${({ theme }) => theme.colors.faint}; cursor: not-allowed; }
`;

export const Synced = styled.span<{ $status: 'synced' | 'pending' | 'failed' }>`
  color: ${({ theme, $status }) => $status === 'synced' ? theme.colors.primary : $status === 'failed' ? theme.colors.danger : theme.colors.warning};
`;

export const RuleAction = styled.span<{ $allowed: boolean }>`
  color: ${({ theme, $allowed }) => $allowed ? theme.colors.primary : theme.colors.muted};
`;

export const FirewallControl = styled.button<{ $enabled: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.text};
  ${font('bodySmall')}
  cursor: pointer;
  &:disabled { cursor: not-allowed; opacity: 0.65; }
`;

export const SwitchTrack = styled.span<{ $enabled: boolean }>`
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
  flex: 0 0 44px;
  border-radius: 12px;
  background: ${({ theme, $enabled }) => $enabled ? theme.colors.primary : theme.colors.raised};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.colors.border};
`;

export const SwitchThumb = styled.span<{ $enabled: boolean }>`
  position: absolute;
  top: 3px;
  left: ${({ $enabled }) => $enabled ? '23px' : '3px'};
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.onPrimary};
`;

export const FirewallFoot = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-top: 4px;

  @media (max-width: 600px) { align-items: flex-start; flex-wrap: wrap; }
`;

export const Muted = styled.span`
  color: ${({ theme }) => theme.colors.faint};
  ${font('caption')}
`;

export const FirewallLabel = styled.span`
  display: block;
  margin-bottom: 4px;
  color: ${({ theme }) => theme.colors.text};
  ${font('label')}
`;

export const Overlay = styled.div`
  position: fixed;
  z-index: 20;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #0009;
`;

export const Dialog = styled.section`
  display: flex;
  width: min(100%, 480px);
  max-height: min(90vh, 760px);
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
  padding: 24px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: 0 16px 48px #0006;
`;

export const DialogCopy = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted};
  ${font('bodySmall')}
  white-space: pre-line;
`;

export const FieldGroup = styled.label`
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: ${({ theme }) => theme.colors.muted};
  ${font('label')}
`;

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
`;

export const Input = styled.input`
  box-sizing: border-box;
  width: 100%;
  min-height: 42px;
  padding: 0 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.base}px;
  outline: none;
  background: ${({ theme }) => theme.colors.field};
  color: ${({ theme }) => theme.colors.text};
  ${font('bodySmall')}
  &::placeholder { color: ${({ theme }) => theme.colors.faint}; }
  &:focus { border-color: ${({ theme }) => theme.colors.primary}; }
`;

export const Segmented = styled.div`
  display: flex;
  gap: 4px;
  padding: 4px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.raised};
`;

export const Segment = styled.button<{ $active: boolean }>`
  flex: 1 1 0;
  min-height: 34px;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme, $active }) => $active ? theme.colors.surface : 'transparent'};
  color: ${({ theme }) => theme.colors.text};
  ${font('bodySmall')}
  cursor: pointer;
`;

export const DialogActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
`;

export const InlineStateTitle = styled.h2`
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  ${font('h2')}
  svg { flex: none; color: ${({ theme }) => theme.colors.primary}; }
`;

export const FieldHint = styled.span`
  color: ${({ theme }) => theme.colors.faint};
  ${font('caption')}
`;

export const InlineError = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.danger};
  ${font('bodySmall')}
`;
