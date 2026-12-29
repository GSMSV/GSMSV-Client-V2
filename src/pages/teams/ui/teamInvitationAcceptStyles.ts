import styled from 'styled-components';
import { Button } from '../../../shared/ui/controls';
import { font } from '../../../shared/theme';

export const Screen = styled.main`
  display: flex;
  width: 100%;
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.canvas};
`;

export const IntroductionPanel = styled.aside`
  display: flex;
  width: 600px;
  min-height: 100vh;
  flex: 0 0 600px;
  flex-direction: column;
  align-items: flex-start;
  gap: ${({ theme }) => theme.space[24]}px;
  padding: 48px 64px;
  background: ${({ theme }) => theme.colors.sidebar};

  @media (max-width: 1439px) { display: none; }
`;

export const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[8] + theme.space[4]}px;
`;

export const BrandLogo = styled.img`
  display: block;
  width: 32px;
  height: 32px;
`;

export const BrandName = styled.span`
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.typography.h2.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.h2.size}px;
  font-weight: 700;
  line-height: ${({ theme }) => theme.typography.h2.lineHeight}px;
`;

export const BreathingSpace = styled.div`
  height: 88px;
  flex: 0 0 88px;
`;

export const HeroTitle = styled.h1`
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.typography.body.family}, sans-serif;
  font-size: 44px;
  font-weight: 700;
  line-height: 54px;
`;

export const IntroCopy = styled.p`
  margin: -8px 0 0;
  color: ${({ theme }) => theme.colors.muted};
  font-family: ${({ theme }) => theme.typography.bodySmall.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.bodySmall.size}px;
  font-weight: ${({ theme }) => theme.typography.bodySmall.weight};
  line-height: 24px;
`;

export const BenefitsCard = styled.section`
  display: flex;
  width: 100%;
  flex-direction: column;
  align-items: flex-start;
  gap: ${({ theme }) => theme.space[16]}px;
  padding: ${({ theme }) => theme.space[24]}px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
`;

export const BenefitsTitle = styled.h2`
  width: 100%;
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.typography.title.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.title.size}px;
  font-weight: ${({ theme }) => theme.typography.title.weight};
  line-height: ${({ theme }) => theme.typography.title.lineHeight}px;
`;

export const BenefitRow = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  gap: ${({ theme }) => theme.space[16]}px;
`;

export const BenefitIcon = styled.span`
  display: inline-flex;
  width: 20px;
  height: 20px;
  flex: 0 0 20px;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.muted};
`;

export const BenefitCopy = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[8]}px;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.typography.bodySmall.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.bodySmall.size}px;
  line-height: ${({ theme }) => theme.typography.bodySmall.lineHeight}px;
`;

export const BenefitHeading = styled.p`
  margin: 0;
  font-weight: 500;
`;

export const BenefitDescription = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted};
  font-weight: 400;
`;

export const Divider = styled.div`
  width: 100%;
  height: 1px;
  flex: 0 0 1px;
  background: ${({ theme }) => theme.colors.border};
`;

export const Content = styled.section`
  display: flex;
  width: 840px;
  min-height: 100vh;
  flex: 0 0 840px;
  flex-direction: column;
  align-items: flex-start;
  gap: ${({ theme }) => theme.space[32]}px;
  padding: 160px 80px 80px;

  @media (max-width: 1439px) {
    width: 100%;
    flex: 1 1 auto;
    align-items: center;
    padding: 80px max(24px, calc((100vw - 680px) / 2)) 48px;
  }

  @media (max-width: 600px) {
    min-height: 100svh;
    gap: ${({ theme }) => theme.space[24]}px;
    padding: 32px 16px;
  }
`;

export const Heading = styled.div`
  display: flex;
  width: min(680px, 100%);
  flex-direction: column;
  gap: ${({ theme }) => theme.space[16]}px;
`;

export const Title = styled.h1`
  width: 100%;
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.typography.h1.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.h1.size}px;
  font-weight: ${({ theme }) => theme.typography.h1.weight};
  line-height: ${({ theme }) => theme.typography.h1.lineHeight}px;
`;

export const Subtitle = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted};
  font-family: ${({ theme }) => theme.typography.body.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.body.size}px;
  font-weight: ${({ theme }) => theme.typography.body.weight};
  line-height: ${({ theme }) => theme.typography.body.lineHeight}px;
`;

export const DetailsCard = styled.section`
  display: flex;
  width: min(680px, 100%);
  flex-direction: column;
  gap: ${({ theme }) => theme.space[16]}px;
  padding: ${({ theme }) => theme.space[24]}px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};

  @media (max-width: 600px) { padding: 16px; }
`;

export const CardTitle = styled.h2`
  width: 100%;
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.typography.title.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.title.size}px;
  font-weight: ${({ theme }) => theme.typography.title.weight};
  line-height: ${({ theme }) => theme.typography.title.lineHeight}px;
`;

export const DetailRow = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  gap: ${({ theme }) => theme.space[16]}px;
`;

export const DetailIcon = styled.span`
  display: inline-flex;
  width: 16px;
  height: 16px;
  flex: 0 0 16px;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.muted};
`;

export const DetailValue = styled.div`
  display: flex;
  min-width: 0;
  flex: 1 1 auto;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[4]}px;
`;

export const DetailLabel = styled.span`
  color: ${({ theme }) => theme.colors.faint};
  font-family: ${({ theme }) => theme.typography.label.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.label.size}px;
  font-weight: ${({ theme }) => theme.typography.label.weight};
  line-height: ${({ theme }) => theme.typography.label.lineHeight}px;
`;

export const DetailText = styled.span`
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.typography.bodySmall.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.bodySmall.size}px;
  font-weight: ${({ theme }) => theme.typography.bodySmall.weight};
  line-height: ${({ theme }) => theme.typography.bodySmall.lineHeight}px;
`;

export const UnknownValue = styled(DetailText)`
  color: ${({ theme }) => theme.colors.muted};
`;

export const AccountCard = styled.section`
  display: flex;
  width: min(680px, 100%);
  align-items: center;
  gap: ${({ theme }) => theme.space[16]}px;
  padding: ${({ theme }) => theme.space[16]}px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};

  @media (max-width: 480px) { align-items: flex-start; gap: 12px; }
`;

export const AccountCopy = styled.div`
  display: flex;
  min-width: 0;
  flex: 1 1 auto;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[8]}px;
  font-family: ${({ theme }) => theme.typography.bodySmall.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.bodySmall.size}px;
  line-height: ${({ theme }) => theme.typography.bodySmall.lineHeight}px;
`;

export const AccountTitle = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  font-weight: 500;
`;

export const AccountIdentity = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted};
`;

export const ContractNotice = styled.p`
  width: 100%;
  margin: -16px 0 0;
  color: ${({ theme }) => theme.colors.muted};
  font-family: ${({ theme }) => theme.typography.caption.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.caption.size}px;
  line-height: ${({ theme }) => theme.typography.caption.lineHeight}px;
`;

export const ErrorMessage = styled.p`
  width: 100%;
  margin: -16px 0 0;
  color: ${({ theme }) => theme.colors.danger};
  font-family: ${({ theme }) => theme.typography.bodySmall.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.bodySmall.size}px;
  line-height: ${({ theme }) => theme.typography.bodySmall.lineHeight}px;
`;

export const Actions = styled.div`
  display: flex;
  width: min(680px, 100%);
  align-items: center;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.space[8]}px;

  @media (max-width: 600px) {
    flex-direction: column-reverse;
    align-items: stretch;

    > button, > a { width: 100%; }
  }
`;

export const DisabledAction = styled(Button)`
  opacity: 0.55;
`;

export const FormError = styled.div`
  width: min(680px, 100%);
  padding: ${({ theme }) => theme.space[16]}px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  color: ${({ theme }) => theme.colors.danger};
  background: ${({ theme }) => theme.colors.dangerSoft};
  font-family: ${({ theme }) => theme.typography.bodySmall.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.bodySmall.size}px;
  line-height: ${({ theme }) => theme.typography.bodySmall.lineHeight}px;

  @media (max-width: 600px) { padding: 12px; }
`;

export const LoginLink = styled.a`
  display: inline-flex;
  min-height: 42px;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.raised};
  color: ${({ theme }) => theme.colors.text};
  ${font('label')}
  text-decoration: none;

  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`;

export const PreviewCount = styled.span`
  color: ${({ theme }) => theme.colors.primary};
`;
