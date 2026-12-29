import styled from 'styled-components';
import { GridTable } from '../../../shared/ui/layout';
import { font } from '../../../shared/theme';

export const Page = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 16px;
`;

export const Tabs = styled.nav`
  display: flex;
  flex-wrap: wrap;
  min-height: 42px;
  align-items: center;
  gap: 8px;
`;

export const Tab = styled.button<{ $active?: boolean }>`
  display: inline-flex;
  min-height: 42px;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.base}px;
  color: ${({ theme, $active }) => $active ? theme.colors.primary : theme.colors.muted};
  background: ${({ theme, $active }) => $active ? theme.colors.primarySoft : 'transparent'};
  ${font('button')}
  cursor: ${({ disabled }) => disabled ? 'not-allowed' : 'pointer'};
  opacity: ${({ disabled }) => disabled ? 0.65 : 1};

  &:hover:not(:disabled):not([aria-current='page']) { background: ${({ theme }) => theme.colors.overlayHover}; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;

export const Surface = styled.section`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
`;

export const Filters = styled.form`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 16px;
`;

export const FilterField = styled.div`
  width: 100%;
`;

export const FilterActions = styled.div`
  display: flex;
  width: 100%;
  justify-content: flex-end;
`;

// Figma 28: 새로고침은 보기 탭과 같은 줄 오른쪽 끝에 놓인다.
export const TabsAction = styled.div`
  margin-left: auto;
`;

// Figma 28 VM 목록: 관리 열의 "상세 열기"는 행 높이를 키우지 않는 글자 버튼이다.
export const RowAction = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;

  &:hover { text-decoration: underline; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;

export const TableViewport = styled.div`
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
`;

export const Table = styled(GridTable)`
  min-width: 760px;
`;

export const TableRow = styled.tr<{ $header?: boolean; $selected?: boolean }>`
  display: grid;
  min-height: ${({ $header }) => $header ? '42px' : '46px'};
  grid-template-columns: minmax(0, 1.15fr) minmax(84px, .6fr) minmax(82px, .6fr) minmax(84px, .65fr) minmax(0, 1.35fr) minmax(108px, .65fr);
  align-items: center;
  border-radius: ${({ $selected, theme }) => $selected ? `${theme.radii.base}px` : '0'};
  border-bottom: ${({ $header, $selected, theme }) => $header || $selected ? '0' : `1px solid ${theme.colors.border}`};
  background: ${({ $header, $selected, theme }) => $header ? theme.colors.raised : $selected ? theme.colors.primarySoft : 'transparent'};
`;

export const HeaderCell = styled.th`
  min-width: 0;
  padding: 12px;
  color: ${({ theme }) => theme.colors.muted};
  ${font('label')}
`;

export const Cell = styled.td<{ $muted?: boolean; $primary?: boolean; $danger?: boolean }>`
  overflow: hidden;
  min-width: 0;
  padding: 12px;
  color: ${({ theme, $muted, $primary, $danger }) => $primary ? theme.colors.primary : $danger ? theme.colors.danger : $muted ? theme.colors.muted : theme.colors.text};
  ${font('bodySmall')}
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const RowSelect = styled.button`
  display: block;
  overflow: hidden;
  width: 100%;
  padding: 0;
  border: 0;
  color: inherit;
  background: transparent;
  font: inherit;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;

  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;

// 공용 Pagination은 6쪽을 모두 펼쳐 390px에서 넘치므로 카드 안에서만 가로 스크롤한다.
export const PaginationViewport = styled.div`
  width: 100%;
  overflow-x: auto;
`;

export const MissingValue = styled.span`
  color: ${({ theme }) => theme.colors.faint};
`;

export const EmptyState = styled.div`
  display: flex;
  min-height: 96px;
  align-items: center;
  justify-content: center;
  padding: 16px;
  color: ${({ theme }) => theme.colors.muted};
  ${font('bodySmall')}
  text-align: center;
`;

export const DetailGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  width: 100%;

  @media (max-width: 720px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const DetailCard = styled.section`
  display: flex;
  min-width: 0;
  min-height: 190px;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
`;

export const DetailTitle = styled.h2`
  overflow: hidden;
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  ${font('title')}
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const DetailRows = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

// Figma 28 선택한 VM 카드: 이름(캡션) 아래에 값을 쌓는다.
export const DetailRow = styled.div`
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 4px;
  color: ${({ theme }) => theme.colors.faint};
  ${font('caption')}
`;

export const DetailValue = styled.span`
  overflow-wrap: anywhere;
  color: ${({ theme }) => theme.colors.text};
  ${font('bodySmall')}
`;

// Figma 28 "Node별 보기에서 확인": 목록에 소유 정보가 없는 VM을 아이콘·설명·배지·버튼으로 보여 준다.
export const OrphanItem = styled.article`
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr);
  align-items: center;
  gap: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

export const OrphanIcon = styled.span`
  display: inline-flex;
  color: ${({ theme }) => theme.colors.primary};
`;

export const OrphanCopy = styled.div`
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
`;

export const OrphanName = styled.strong`
  color: ${({ theme }) => theme.colors.text};
  font: 500 14px/20px ${({ theme }) => theme.typography.bodySmall.family}, sans-serif;
`;

export const OrphanText = styled.span`
  color: ${({ theme }) => theme.colors.muted};
  ${font('bodySmall')}
`;

export const DetailActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  margin-top: auto;
`;

export const Unsupported = styled.span`
  color: ${({ theme }) => theme.colors.faint};
  ${font('caption')}
`;
