import { useEffect, useLayoutEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { getSessionUser } from '../../../entities/session';
import type { DemoTeamInvitationPreview } from '../../../entities/team';
import { MessageDialog } from '../../../shared/ui/feedback';
import { acceptInvitation, getInvitationAcceptanceError } from '../api/acceptInvitation';
import { getOperationUrl } from '../../../shared/api';
import { isDemoMode } from '../../../shared/demo';
import { Button } from '../../../shared/ui/controls';
import { Octicon } from '../../../shared/ui/icons';
import {
  Screen,
  IntroductionPanel,
  Brand,
  BrandLogo,
  BrandName,
  BreathingSpace,
  HeroTitle,
  IntroCopy,
  BenefitsCard,
  BenefitsTitle,
  BenefitRow,
  BenefitIcon,
  BenefitCopy,
  BenefitHeading,
  BenefitDescription,
  Divider,
  Content,
  Heading,
  Title,
  Subtitle,
  DetailsCard,
  CardTitle,
  DetailRow,
  DetailIcon,
  DetailValue,
  DetailLabel,
  DetailText,
  UnknownValue,
  AccountCard,
  AccountCopy,
  AccountTitle,
  AccountIdentity,
  ContractNotice,
  ErrorMessage,
  Actions,
  DisabledAction,
  FormError,
  LoginLink,
  PreviewCount,
} from './teamInvitationAcceptStyles';

export default function TeamInvitationAcceptPage() {
  const navigate = useNavigate();
  const demoMode = isDemoMode();
  const [token] = useState(() => new URLSearchParams(window.location.search).get('token') ?? '');
  const [pending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loginRequired, setLoginRequired] = useState(false);
  const currentUser = getSessionUser();
  const [preview, setPreview] = useState<DemoTeamInvitationPreview | null>(null);
  const [account, setAccount] = useState<{ name: string; email: string } | null>(null);
  const [linkUnavailable, setLinkUnavailable] = useState(false);

  useEffect(() => {
    if (!demoMode) return;
    let cancelled = false;
    void Promise.all([import('../../../entities/team'), import('../../../entities/profile')]).then(([team, profile]) => {
      if (cancelled) return;
      setPreview(team.getDemoTeamInvitationPreview(token) ?? null);
      const demoProfile = profile.getDemoProfile();
      if (demoProfile) setAccount({ name: demoProfile.name, email: demoProfile.email });
    });
    return () => { cancelled = true; };
  }, [demoMode, token]);

  useLayoutEffect(() => {
    if (demoMode) return;
    const currentUrl = new URL(window.location.href);
    if (currentUrl.searchParams.has('token')) {
      currentUrl.searchParams.delete('token');
      window.history.replaceState(window.history.state, '', `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`);
    }
  }, [demoMode]);

  async function handleAccept() {
    if (!token || pending) return;
    setPending(true);
    setErrorMessage(null);

    try {
      const result = isDemoMode()
        ? await import('../../../entities/team').then(({ acceptDemoTeamInvitation }) => acceptDemoTeamInvitation(token))
        : await acceptInvitation(token);
      navigate(`/teams/${encodeURIComponent(result.team.id)}`, { replace: true });
    } catch (error) {
      if (error && typeof error === 'object' && 'status' in error && error.status === 401) {
        setLoginRequired(true);
        setErrorMessage('학교 계정으로 로그인한 뒤 이 탭으로 돌아와 초대를 다시 수락해 주세요. 초대 정보는 이 탭에만 유지됩니다.');
        return;
      }
      if (isDemoMode() && error instanceof Error && error.message === 'GONE') {
        // Figma 35-01: 쓸 수 없는 초대 링크는 대화상자로 안내한다.
        setLinkUnavailable(true);
        return;
      }
      setErrorMessage(getInvitationAcceptanceError(error));
    } finally {
      setPending(false);
    }
  }

  async function handleReject() {
    if (!token || pending || !isDemoMode()) return;
    setPending(true);
    setErrorMessage(null);
    try {
      const rejected = await import('../../../entities/team').then(({ rejectDemoTeamInvitation }) => rejectDemoTeamInvitation(token));
      if (!rejected) throw new Error('GONE');
      navigate('/teams', { replace: true });
    } catch {
      setLinkUnavailable(true);
    } finally {
      setPending(false);
    }
  }

  const hasToken = token.length > 0;

  return (
    <Screen>
      <IntroductionPanel aria-label="GSM SV 소개">
        <Brand>
          <BrandLogo src="/assets/gsmsv-logo.svg" alt="" />
          <BrandName>GSM SV</BrandName>
        </Brand>
        <BreathingSpace aria-hidden="true" />
        <HeroTitle>아이디어가<br />서비스가 되는 곳.</HeroTitle>
        <IntroCopy>당신의 다음 프로젝트,<br />GSM의 클라우드에서 시작하세요.</IntroCopy>
        <BenefitsCard aria-labelledby="benefits-title">
          <BenefitsTitle id="benefits-title">만들기에 집중하세요</BenefitsTitle>
          <BenefitRow>
            <BenefitIcon aria-hidden="true"><Octicon name="server" size={20} /></BenefitIcon>
            <BenefitCopy>
              <BenefitHeading>작은 실험부터 서비스까지</BenefitHeading>
              <BenefitDescription>Ubuntu VM과 Serverless 함수를 한곳에서.</BenefitDescription>
            </BenefitCopy>
          </BenefitRow>
          <Divider aria-hidden="true" />
          <BenefitRow>
            <BenefitIcon aria-hidden="true"><Octicon name="shield" size={20} /></BenefitIcon>
            <BenefitCopy>
              <BenefitHeading>학교 계정 하나로</BenefitHeading>
              <BenefitDescription>DataGSM으로 간편하게 시작합니다.</BenefitDescription>
            </BenefitCopy>
          </BenefitRow>
          <Divider aria-hidden="true" />
        </BenefitsCard>
      </IntroductionPanel>

      <Content aria-labelledby="invitation-title">
        <Heading>
          <Title id="invitation-title">{preview ? `${preview.teamName} 팀에 초대됐습니다` : '팀 초대가 도착했습니다'}</Title>
          <Subtitle>{preview ? `${preview.inviterName} 님이 일반 팀원으로 초대했습니다. 수락하면 팀 VM을 함께 볼 수 있습니다.` : '초대를 수락하면 일반 팀원으로 팀에 참여합니다.'}</Subtitle>
        </Heading>

        <DetailsCard aria-labelledby="invitation-details-title">
          <CardTitle id="invitation-details-title">초대 내용</CardTitle>
          <DetailRow>
            <DetailIcon aria-hidden="true"><Octicon name="people" size={16} /></DetailIcon>
            <DetailValue>
              <DetailLabel>팀</DetailLabel>
              {preview
                ? <DetailText>{preview.teamName} · 팀원 <PreviewCount>{preview.memberCount}명</PreviewCount></DetailText>
                : <UnknownValue>{demoMode ? '초대 링크에서 팀을 찾을 수 없습니다' : '초대 내용을 미리 보여 주는 API가 없어 확인할 수 없습니다'}</UnknownValue>}
            </DetailValue>
          </DetailRow>
          <DetailRow>
            <DetailIcon aria-hidden="true"><Octicon name="person" size={16} /></DetailIcon>
            <DetailValue>
              <DetailLabel>초대한 사람</DetailLabel>
              {preview
                ? <DetailText>{preview.inviterName} · 팀장</DetailText>
                : <UnknownValue>{demoMode ? '초대 링크에서 초대한 사람을 찾을 수 없습니다' : '초대 내용을 미리 보여 주는 API가 없어 확인할 수 없습니다'}</UnknownValue>}
            </DetailValue>
          </DetailRow>
          <DetailRow>
            <DetailIcon aria-hidden="true"><Octicon name="shield" size={16} /></DetailIcon>
            <DetailValue>
              <DetailLabel>내 역할</DetailLabel>
              <DetailText>{preview ? '일반 팀원 · 팀장이 DevOps 역할을 줄 수 있습니다' : '일반 팀원'}</DetailText>
            </DetailValue>
          </DetailRow>
          <DetailRow>
            <DetailIcon aria-hidden="true"><Octicon name="clock" size={16} /></DetailIcon>
            <DetailValue>
              <DetailLabel>만료</DetailLabel>
              <DetailText>{preview ? `${formatExpiry(preview.expiresAt)} · 1번만 사용할 수 있습니다` : '발송 후 7일 · 초대 발송일은 확인할 수 없습니다'}</DetailText>
            </DetailValue>
          </DetailRow>
        </DetailsCard>

        <AccountCard>
          <DetailIcon aria-hidden="true"><Octicon name="info" size={20} /></DetailIcon>
          <AccountCopy>
            <AccountTitle>로그인한 계정으로 합류합니다</AccountTitle>
            <AccountIdentity>{account ? `${account.name} · ${account.email}` : currentUser?.name ?? '학교 계정으로 로그인한 후 초대를 수락할 수 있습니다'}</AccountIdentity>
          </AccountCopy>
        </AccountCard>

        {!demoMode && <ContractNotice>
          초대 상세 조회와 거절 API가 아직 없습니다. 수락 전에 팀 이름과 초대한 사람을 확인할 수 없으며, 수락은 로그인한 학교 계정으로 요청됩니다.
        </ContractNotice>}
        {!hasToken && <FormError role="alert">초대 링크에 유효한 토큰이 없습니다. 초대 링크를 다시 확인해 주세요.</FormError>}
        {errorMessage && <ErrorMessage role="alert">{errorMessage}</ErrorMessage>}

        <Actions>
          {loginRequired && <LoginLink href={invitationLoginUrl()} target="_blank" rel="noreferrer">학교 계정으로 로그인</LoginLink>}
          {isDemoMode()
            ? <Button variant="ghost" icon={<Octicon name="x" size={16} />} disabled={!hasToken || pending} onClick={handleReject}>거절</Button>
            : <DisabledAction variant="ghost" icon={<Octicon name="x" size={16} />} disabled title="현재 공개 API에 초대 거절 operation이 없습니다.">거절</DisabledAction>}
          <Button
            variant="primary"
            icon={<Octicon name="check" size={16} />}
            disabled={!hasToken || pending}
            onClick={handleAccept}
          >
            {pending ? '초대 수락 중' : '초대 수락'}
          </Button>
        </Actions>
      </Content>
      {linkUnavailable && <MessageDialog title="초대 링크를 사용할 수 없습니다" icon="alert"
        description={'링크가 만료됐거나 이미 사용됐습니다. 초대한 팀장에게 다시 보내달라고 요청하세요.\n\n· 초대 링크는 7일 동안 1번만 쓸 수 있습니다.'}
        onDismiss={() => setLinkUnavailable(false)}
        actions={<Button variant="secondary" icon={<Octicon name="home" size={16} />} onClick={() => navigate('/', { replace: true })}>내 Resources</Button>} />}
    </Screen>
  );
}

function formatExpiry(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const parts = new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Seoul' }).formatToParts(date);
  const pick = (type: string) => parts.find(part => part.type === type)?.value ?? '';
  return `${pick('year')}.${pick('month')}.${pick('day')}`;
}

function invitationLoginUrl() {
  return getOperationUrl('startDatagsmLogin', { query: { redirect: '/' } });
}
