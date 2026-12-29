import styled from "styled-components";
import { Banner } from "../../../../shared/ui/feedback";

export const Page = styled.div`
  display: flex;
  width: 100%;
  max-width: 1224px;
  flex-direction: column;
  gap: 24px;
  padding: 40px;

  @media (max-width: 960px) { padding: 24px; }
  @media (max-width: 600px) { padding: 20px 16px; }
  @media (max-width: 380px) { padding: 16px 12px; }
`;
export const Breadcrumb = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.faint};
  font:
    ${({ theme }) => theme.typography.caption.weight}
      ${({ theme }) => theme.typography.caption.size}px /
      ${({ theme }) => theme.typography.caption.lineHeight}px
      ${({ theme }) => theme.typography.caption.family},
    sans-serif;

  a {
    color: inherit;
    text-decoration: none;

    &:hover, &:focus-visible { text-decoration: underline; }
  }
`;
export const Heading = styled.section`
  display: flex;
  min-height: 74px;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
`;
export const Title = styled.h1`
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  font:
    ${({ theme }) => theme.typography.h1.weight}
      ${({ theme }) => theme.typography.h1.size}px /
      ${({ theme }) => theme.typography.h1.lineHeight}px
      ${({ theme }) => theme.typography.h1.family},
    sans-serif;
`;
export const Subtitle = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted};
  font:
    ${({ theme }) => theme.typography.bodySmall.weight}
      ${({ theme }) => theme.typography.bodySmall.size}px /
      ${({ theme }) => theme.typography.bodySmall.lineHeight}px
      ${({ theme }) => theme.typography.bodySmall.family},
    sans-serif;
`;
export const NavRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  min-height: 42px;

  @media (max-width: 760px) {
    flex-wrap: wrap;
    justify-content: flex-start;

    > div:last-child { margin-left: auto; }
  }
`;
export const NavActions = styled.div`
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 8px;
`;
export const Tabs = styled.nav`
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;

  @media (max-width: 760px) {
    width: 100%;
    flex: 1 1 100%;
    flex-wrap: nowrap;
    overflow-x: auto;
    overscroll-behavior-inline: contain;
    scrollbar-width: thin;
  }
`;
export const Tab = styled.button<{ $active?: boolean }>`
  flex: 0 0 auto;
  min-width: 45px;
  min-height: 42px;
  padding: 0 12px;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primarySoft : "transparent"};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.primary : theme.colors.muted};
  font:
    ${({ theme }) => theme.typography.label.weight}
      ${({ theme }) => theme.typography.label.size}px /
      ${({ theme }) => theme.typography.label.lineHeight}px
      ${({ theme }) => theme.typography.label.family},
    sans-serif;
  cursor: pointer;
`;
export const Card = styled.section`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};

  @media (max-width: 600px) { padding: 16px; }
`;
export const CardTitle = styled.h2`
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: ${({ theme }) => theme.colors.text};

  > svg { flex: 0 0 auto; color: ${({ theme }) => theme.colors.primary}; }
  font:
    ${({ theme }) => theme.typography.title.weight}
      ${({ theme }) => theme.typography.title.size}px /
      ${({ theme }) => theme.typography.title.lineHeight}px
      ${({ theme }) => theme.typography.title.family},
    sans-serif;
`;
export const Help = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.faint};
  font:
    ${({ theme }) => theme.typography.caption.weight}
      ${({ theme }) => theme.typography.caption.size}px /
      ${({ theme }) => theme.typography.caption.lineHeight}px
      ${({ theme }) => theme.typography.caption.family},
    sans-serif;
`;
export const StateBanner = styled(Banner)`
  @media (max-width: 600px) {
    flex-wrap: wrap;
    align-items: flex-start;

    > div:last-child { width: 100%; }
    > div:last-child > button { flex: 1 1 auto; }
  }
`;
export const CardHeader = styled.div`
  display: flex;
  min-width: 0;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 16px;
`;
export const InfoRow = styled.div`
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 12px;

  @media (max-width: 600px) { flex-wrap: wrap; }
`;
export const InfoIcon = styled.span`
  display: inline-flex;
  width: 16px;
  flex: 0 0 16px;
  color: ${({ theme }) => theme.colors.muted};
`;
export const InfoText = styled.div`
  display: flex;
  min-width: 0;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 2px;

  > span, > small {
    color: ${({ theme }) => theme.colors.muted};
    font:
      ${({ theme }) => theme.typography.caption.weight}
        ${({ theme }) => theme.typography.caption.size}px /
        ${({ theme }) => theme.typography.caption.lineHeight}px
        ${({ theme }) => theme.typography.caption.family},
      sans-serif;
  }
  > small { color: ${({ theme }) => theme.colors.faint}; }
  > strong {
    overflow-wrap: anywhere;
    color: ${({ theme }) => theme.colors.text};
    font:
      ${({ theme }) => theme.typography.bodySmall.weight}
        ${({ theme }) => theme.typography.bodySmall.size}px /
        ${({ theme }) => theme.typography.bodySmall.lineHeight}px
        ${({ theme }) => theme.typography.bodySmall.family},
      sans-serif;
  }
`;
export const InfoActions = styled.div`
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;

  @media (max-width: 600px) { width: 100%; padding-left: 28px; }
`;
export const Table = styled.div`
  width: 100%;
  min-width: 0;
  overflow-x: auto;
  overscroll-behavior-inline: contain;
  scrollbar-width: thin;
  border-radius: ${({ theme }) => theme.radii.sm}px;
`;
export const TableHeader = styled.div`
  display: grid;
  min-width: 760px;
  grid-template-columns: 1.1fr 1.5fr 1fr 0.9fr 1fr;
  background: ${({ theme }) => theme.colors.raised};
  color: ${({ theme }) => theme.colors.muted};
  & > span {
    padding: 12px;
    font:
      ${({ theme }) => theme.typography.label.weight}
        ${({ theme }) => theme.typography.label.size}px /
        ${({ theme }) => theme.typography.label.lineHeight}px
        ${({ theme }) => theme.typography.label.family},
      sans-serif;
  }
`;
export const TableRow = styled.div<{ $selected?: boolean }>`
  display: grid;
  min-width: 760px;
  min-height: 66px;
  grid-template-columns: 1.1fr 1.5fr 1fr 0.9fr 1fr;
  align-items: center;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme, $selected }) =>
    $selected ? theme.colors.primarySoft : "transparent"};
  color: ${({ theme }) => theme.colors.muted};
  cursor: pointer;
  & > span {
    min-width: 0;
    padding: 10px 12px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font:
      ${({ theme }) => theme.typography.bodySmall.weight}
        ${({ theme }) => theme.typography.bodySmall.size}px /
        ${({ theme }) => theme.typography.bodySmall.lineHeight}px
        ${({ theme }) => theme.typography.bodySmall.family},
      sans-serif;
  }
  &:last-child {
    border-bottom: 0;
  }
`;
export const RunningStatus = styled.span`
  color: ${({ theme }) => theme.colors.primary};
  font:
    ${({ theme }) => theme.typography.label.weight}
      ${({ theme }) => theme.typography.label.size}px /
      ${({ theme }) => theme.typography.label.lineHeight}px
      ${({ theme }) => theme.typography.label.family},
    sans-serif;
`;
export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;
export const Metric = styled.div`
  display: flex;
  min-height: 338px;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};

  @media (max-width: 600px) {
    min-height: 280px;
    padding: 16px;
  }
`;
export const BigValue = styled.strong`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: ${({ theme }) => theme.colors.text};

  sup {
    color: ${({ theme }) => theme.colors.muted};
    font:
      ${({ theme }) => theme.typography.caption.weight}
        ${({ theme }) => theme.typography.caption.size}px /
        ${({ theme }) => theme.typography.caption.lineHeight}px
        ${({ theme }) => theme.typography.caption.family},
      sans-serif;
  }
  font:
    ${({ theme }) => theme.typography.h1.weight}
      ${({ theme }) => theme.typography.h1.size}px /
      ${({ theme }) => theme.typography.h1.lineHeight}px
      ${({ theme }) => theme.typography.h1.family},
    sans-serif;
`;
export const Plot = styled.svg`
  width: 100%;
  height: 140px;
  overflow: visible;
  line {
    stroke: ${({ theme }) => theme.colors.border};
    stroke-width: 1;
  }
  line.restart {
    stroke: ${({ theme }) => theme.colors.danger};
    stroke-width: 2;
  }
  polyline {
    fill: none;
    stroke: ${({ theme }) => theme.colors.primary};
    stroke-width: 2;
  }
`;
export const ToggleRow = styled.div`
  display: flex;
  min-width: 0;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  > label { flex: 0 0 auto; }
`;
export const ToggleText = styled.div`
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;

  strong {
    color: ${({ theme }) => theme.colors.text};
    font:
      ${({ theme }) => theme.typography.label.weight}
        ${({ theme }) => theme.typography.label.size}px /
        ${({ theme }) => theme.typography.label.lineHeight}px
        ${({ theme }) => theme.typography.label.family},
      sans-serif;
  }
  span {
    color: ${({ theme }) => theme.colors.faint};
    font:
      ${({ theme }) => theme.typography.caption.weight}
        ${({ theme }) => theme.typography.caption.size}px /
        ${({ theme }) => theme.typography.caption.lineHeight}px
        ${({ theme }) => theme.typography.caption.family},
      sans-serif;
  }
`;
export const Code = styled.pre`
  min-height: 64px;
  margin: 0;
  padding: 16px;
  overflow: auto;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.canvas};
  color: ${({ theme }) => theme.colors.text};
  font:
    ${({ theme }) => theme.typography.code.weight}
      ${({ theme }) => theme.typography.code.size}px /
      ${({ theme }) => theme.typography.code.lineHeight}px
      ${({ theme }) => theme.typography.code.family},
    monospace;

  > span { display: block; min-height: ${({ theme }) => theme.typography.code.lineHeight}px; }
  i {
    display: inline-block;
    width: 40px;
    color: ${({ theme }) => theme.colors.faint};
    font-style: normal;
    user-select: none;
  }

  @media (max-width: 600px) { padding: 12px; }
`;
export const Alert = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.primary};
  font:
    ${({ theme }) => theme.typography.bodySmall.weight}
      ${({ theme }) => theme.typography.bodySmall.size}px /
      ${({ theme }) => theme.typography.bodySmall.lineHeight}px
      ${({ theme }) => theme.typography.bodySmall.family},
    sans-serif;
`;
export const StoppedCard = styled.section`
  display: flex;
  width: min(560px, calc(100% - 32px));
  margin: 80px auto;
  flex-direction: column;
  gap: 12px;
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};

  @media (max-width: 600px) {
    margin: 40px auto;
    padding: 16px;
  }
`;
export const StoppedTitle = styled.h1`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  font:
    ${({ theme }) => theme.typography.h2.weight}
      ${({ theme }) => theme.typography.h2.size}px /
      ${({ theme }) => theme.typography.h2.lineHeight}px
      ${({ theme }) => theme.typography.h2.family},
    sans-serif;

  svg { flex: 0 0 20px; }

  @media (max-width: 420px) {
    align-items: flex-start;
    font-size: ${({ theme }) => theme.typography.title.size}px;
    line-height: ${({ theme }) => theme.typography.title.lineHeight}px;
  }
`;
