import styled from 'styled-components';
import { Button } from '../../../shared/ui/controls';
import { mobileNavigationMedia } from '../../../shared/ui/controls';
import { font } from '../../../shared/theme';

export const Layout = styled.div`
  display: flex;
  width: 100%;
  min-width: 0;
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.canvas};
`;

export const Sidebar = styled.aside<{ $open: boolean }>`
  position: sticky;
  top: 0;
  display: flex;
  width: 216px;
  height: 100vh;
  min-height: 100vh;
  flex: 0 0 216px;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[8]}px;
  padding: 28px ${({ theme }) => theme.space[16]}px ${({ theme }) => theme.space[16]}px;
  background: ${({ theme }) => theme.colors.sidebar};

  @media ${mobileNavigationMedia} {
    position: fixed;
    z-index: ${({ theme }) => theme.zIndex.navigation};
    inset: 0 auto 0 0;
    width: min(280px, calc(100vw - 48px));
    height: 100dvh;
    min-height: 0;
    max-height: 100dvh;
    overflow-y: auto;
    box-shadow: 0 16px 40px rgb(0 0 0 / 35%);
    transform: translateX(${({ $open }) => $open ? '0' : '-105%'});
    visibility: ${({ $open }) => $open ? 'visible' : 'hidden'};
    transition: transform 180ms ease, visibility 180ms;
  }

  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

export const Brand = styled.div`
  display: flex;
  width: 184px;
  min-height: 34px;
  flex: 0 0 auto;
  align-items: center;
  gap: ${({ theme }) => theme.space[8]}px;
  padding: 0 12px;
`;

export const Logo = styled.img`
  display: block;
  width: 24px;
  height: 24px;
  flex: 0 0 24px;
`;

export const BrandText = styled.span`
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.typography.h2.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.h2.size}px;
  font-weight: ${({ theme }) => theme.typography.h2.weight};
  line-height: ${({ theme }) => theme.typography.h2.lineHeight}px;
`;

export const WorkspaceLabel = styled.p`
  margin: 0;
  padding: 0 12px;
  color: ${({ theme }) => theme.colors.faint};
  ${font('caption')}
`;

// Figma 관리자 Sidebar(89:6997): 워크스페이스 아래 16px Space 뒤에 메뉴가 시작한다(y=120).
export const Navigation = styled.nav`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[8]}px;
  margin-top: ${({ theme }) => theme.space[16]}px;
`;

export const NavigationItem = styled.button<{ $active?: boolean }>`
  display: flex;
  width: 184px;
  min-height: 42px;
  align-items: center;
  gap: ${({ theme }) => theme.space[8]}px;
  padding: 0 16px;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme, $active }) => $active ? theme.colors.primarySoft : 'transparent'};
  color: ${({ theme, $active }) => $active ? theme.colors.primary : theme.colors.muted};
  ${font('button')}
  text-align: left;
  cursor: ${({ $active, disabled }) => $active ? 'default' : disabled ? 'not-allowed' : 'pointer'};

  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
  &:disabled { opacity: .72; }
`;

export const Divider = styled.div`
  width: 184px;
  height: 1px;
  margin: 0;
  background: ${({ theme }) => theme.colors.border};
`;

export const SidebarFooter = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[8]}px;
  margin-top: auto;
`;

// Figma Global topbar: 알림 수는 초록색, "관리자"는 배경 없는 글자 표시다.
export const UnreadCount = styled.span`
  color: ${({ theme }) => theme.colors.primary};
`;

export const Identity = styled.span`
  display: inline-flex;
  min-height: 42px;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  color: ${({ theme }) => theme.colors.text};
  ${font('button')}
  white-space: nowrap;
  @media (max-width: 480px) { padding: 0 8px; }
`;

export const Header = styled.header`
  display: flex;
  width: 100%;
  min-height: 74px;
  flex: 0 0 74px;
  align-items: center;
  padding: ${({ theme }) => theme.space[16]}px 40px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};

  @media (max-width: 1200px) { padding-inline: 24px; }
  @media ${mobileNavigationMedia} {
    display: grid;
    grid-template-areas: 'menu label identity' 'search search search';
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: 8px;
    min-height: 0;
    flex-basis: auto;
    padding: 12px 16px;
  }
  @media (max-width: 480px) { padding-inline: 12px; }
`;

export const HeaderContent = styled.div`
  display: flex;
  width: 100%;
  max-width: 1144px;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space[16]}px;
  margin: 0 auto;

  /* 좁은 화면에서는 Header의 grid 영역(메뉴·라벨·계정 / 검색)에 바로 놓이게 한다. 390px 가로 넘침 방지. */
  @media ${mobileNavigationMedia} { display: contents; }
`;

export const HeaderStart = styled.div`
  display: flex;
  min-width: 0;
  flex: 1 1 auto;
  align-items: center;
  gap: ${({ theme }) => theme.space[16]}px;

  @media ${mobileNavigationMedia} { display: contents; }
`;

export const ConsoleLabel = styled.span`
  display: inline-flex;
  width: 220px;
  flex: 0 0 220px;
  align-items: center;
  color: ${({ theme }) => theme.colors.muted};
  ${font('label')}

  @media ${mobileNavigationMedia} { grid-area: label; width: auto; flex: 0 1 auto; }
`;

export const SearchAction = styled(Button)`
  width: 520px;
  min-width: 180px;
  justify-content: flex-start;
  color: ${({ theme }) => theme.colors.text};

  @media (max-width: 1200px) { width: auto; min-width: 0; flex: 1 1 240px; }
  @media ${mobileNavigationMedia} { grid-area: search; width: 100%; min-height: 40px; }
`;

export const HeaderActions = styled.div`
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: ${({ theme }) => theme.space[16]}px;

  @media ${mobileNavigationMedia} { grid-area: identity; gap: 8px; }
`;

export const MenuToggle = styled.button`
  display: none;
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.raised};
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
  @media ${mobileNavigationMedia} { display: inline-flex; grid-area: menu; }
`;

export const MenuGlyph = styled.span`
  display: flex;
  width: 18px;
  flex-direction: column;
  gap: 4px;
  i { display: block; width: 100%; height: 2px; border-radius: 2px; background: currentColor; }
`;

export const NavigationOverlay = styled.button`
  display: none;
  @media ${mobileNavigationMedia} {
    position: fixed;
    z-index: ${({ theme }) => theme.zIndex.navigationOverlay};
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
    padding: 0;
    border: 0;
    background: rgb(0 0 0 / 55%);
  }
`;

export const MainColumn = styled.div`
  display: flex;
  min-width: 0;
  flex: 1 1 auto;
  flex-direction: column;
`;

export const Main = styled.main`
  min-width: 0;
  flex: 1 1 auto;
`;

export const Page = styled.div`
  display: flex;
  width: 100%;
  max-width: 1224px;
  flex-direction: column;
  gap: 24px;
  padding: 40px;

  @media (max-width: 1200px) { padding: 32px; }
  @media (max-width: 720px) { padding: 24px 16px; }
`;

export const Heading = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  width: 100%;

  @media (max-width: 720px) {
    align-items: flex-start;
    flex-direction: column;
    gap: 12px;
  }
`;

export const Summary = styled.section`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 152px), 1fr));
  gap: 16px;
  width: 100%;
`;

export const SummaryCard = styled.article`
  display: flex;
  min-width: 0;
  min-height: 156px;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
`;

export const SummaryLabel = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${({ theme }) => theme.colors.muted};
  ${font('label')}
`;

export const SummaryValue = styled.p`
  width: 100%;
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  ${font('h2')}
`;

export const SummaryEmphasis = styled.span`
  color: ${({ theme }) => theme.colors.primary};
`;

export const Section = styled.section`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 16px;
`;

export const NodeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  width: 100%;

  @media (max-width: 720px) {
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 224px), 1fr));
  }
`;

export const NodeCard = styled.article`
  display: flex;
  min-width: 0;
  min-height: 246px;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
`;

// Figma 26 Node 카드: 아이콘 아래에 상태 문구가 왼쪽 정렬로 놓인다.
export const NodeCardTop = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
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

export const NodeState = styled.span`
  color: ${({ theme }) => theme.colors.faint};
  ${font('caption')}
`;

export const NodeName = styled.h3`
  overflow: hidden;
  width: 100%;
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  ${font('h2')}
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const NodeVmListArea = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

export const NodeVmRow = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 12px;
  overflow-wrap: anywhere;
  color: ${({ theme }) => theme.colors.muted};
  ${font('caption')}
`;

export const CardFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  color: ${({ theme }) => theme.colors.muted};
  ${font('caption')}
`;

export const TwoColumns = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  align-items: start;
  gap: 16px;
  width: 100%;
`;

export const Panel = styled.section`
  display: flex;
  min-width: 0;
  min-height: 248px;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
`;

export const GapMessage = styled.div`
  display: flex;
  min-height: 98px;
  align-items: center;
  justify-content: center;
  padding: 16px;
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.base}px;
  color: ${({ theme }) => theme.colors.muted};
  ${font('bodySmall')}
  text-align: center;
`;

export const PanelRows = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

// Figma 26 오늘의 만료 요약: 이름(캡션) 아래에 수량을 쌓는다.
export const PanelRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: ${({ theme }) => theme.colors.muted};
  ${font('caption')}
`;

export const PanelValue = styled.strong`
  color: ${({ theme }) => theme.colors.text};
  ${font('bodySmall')}
`;

export const FailureList = styled.div`
  display: flex;
  flex-direction: column;
`;

// Figma 26 최근 생성 실패: 아이콘은 세로 가운데, 이동 버튼은 내용 아래 오른쪽, 마지막 항목 뒤에도 구분선.
export const FailureItem = styled.article`
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr);
  align-items: center;
  gap: 16px;
  padding: 0 0 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  & + & { padding-top: 16px; }
`;

export const FailureActions = styled.div`
  display: flex;
  justify-content: flex-end;
`;

export const FailureIcon = styled.span`
  display: inline-flex;
  color: ${({ theme }) => theme.colors.warning};
`;

export const FailureName = styled.strong`
  color: ${({ theme }) => theme.colors.text};
  font: 500 14px/20px ${({ theme }) => theme.typography.bodySmall.family}, sans-serif;
`;

export const FailureDetail = styled.span`
  color: ${({ theme }) => theme.colors.muted};
  ${font('bodySmall')}
`;

export const FailureMeta = styled.span`
  color: ${({ theme }) => theme.colors.faint};
  ${font('caption')}
`;

export const StateArea = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 16px;
`;
