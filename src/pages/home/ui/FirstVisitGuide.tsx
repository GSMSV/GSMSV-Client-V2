import type { NavigateFunction } from 'react-router';
import { Button } from '../../../shared/ui/controls';
import { Octicon } from '../../../shared/ui/icons';
import { Caption, Description, Description as CardDescription, DialogTitle } from '../../../shared/ui/typography';
import { CardActions, DocsCopy, DocsLink, DocsPanel, DocsRow, FirstVisitActions, FirstVisitCard, FirstVisitCards, FirstVisitTitle, IconBox, Notice } from './styles';

interface FirstVisitGuideProps {
  personalVmCreateDisabled: boolean;
  personalVmCreateReason: string | undefined;
  navigate: NavigateFunction;
}

/** 아직 자원이 없는 첫 방문 사용자에게 VM·Serverless 시작 카드와 Docs를 안내한다. */
export function FirstVisitGuide({ personalVmCreateDisabled, personalVmCreateReason, navigate }: FirstVisitGuideProps) {
  return <>
    <Notice role="note">
      <Octicon name="info" size={16} aria-hidden="true" />
      <span><strong>시작하기 전에 알아두세요</strong><br />일반 사용자 VM은 생성 7일 뒤 만료되며, 만료 7일 전부터 14일씩 연장할 수 있습니다. 관리자가 사용 목적을 확인합니다.</span>
    </Notice>
    <FirstVisitCards>
      <FirstVisitCard>
        <CardActions><IconBox><Octicon name="server" size={20} /></IconBox><Caption>가상머신</Caption></CardActions>
        <FirstVisitTitle>VM에서 자유롭게 개발하기</FirstVisitTitle>
        <CardDescription>Linux Ubuntu 22.04 LTS·Ubuntu Server 환경을 만들고 SSH로 접속하세요.</CardDescription>
        <Description>개인 할당량 vCPU 4 · RAM 8GB · SSD 30GB · 아직 모두 남아 있습니다</Description>
        <FirstVisitActions><Button variant="primary" disabled={personalVmCreateDisabled} title={personalVmCreateReason} onClick={() => navigate('/vms/new')}>첫 VM 만들기</Button></FirstVisitActions>
      </FirstVisitCard>
      <FirstVisitCard>
        <CardActions><IconBox><Octicon name="code" size={20} /></IconBox><Caption>Serverless</Caption></CardActions>
        <FirstVisitTitle>코드를 함수로 실행하기</FirstVisitTitle>
        <CardDescription>HTTP 요청이나 정해진 시간에 JavaScript·TypeScript 함수를 실행하세요.</CardDescription>
        <Description>사용자당 함수 최대 5개</Description>
        <FirstVisitActions><Button variant="primary" onClick={() => navigate('/serverless/new')}>Serverless 시작하기</Button></FirstVisitActions>
      </FirstVisitCard>
    </FirstVisitCards>
    <DocsPanel>
      <DialogTitle>VM이 처음이라면 이런 Docs부터</DialogTitle>
      <DocsRow>
        <Octicon name="key" size={20} aria-hidden="true" />
        <DocsCopy><strong>SSH 키 등록</strong><CardDescription>키를 등록해 VM에 편리하게 접속하세요.</CardDescription></DocsCopy>
        <DocsLink onClick={() => navigate('/help')}>Docs 보기</DocsLink>
      </DocsRow>
      <DocsRow>
        <Octicon name="book" size={20} aria-hidden="true" />
        <DocsCopy><strong>VM 접속과 첫 배포</strong><CardDescription>접속 정보를 확인하고 첫 서비스를 실행하는 방법을 알아보세요.</CardDescription></DocsCopy>
        <DocsLink onClick={() => navigate('/help')}>Docs 보기</DocsLink>
      </DocsRow>
    </DocsPanel>
  </>;
}
