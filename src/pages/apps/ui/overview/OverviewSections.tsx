import { Link, type NavigateFunction } from "react-router";
import {
  demoAppMemoryLimit,
  formatDemoAppDate,
  getDemoAppDeletionTime,
  type DemoDeployment,
  type DemoManagedApp,
  type DemoManagedService,
  type getDemoAppQuota,
} from "../../../../entities/app";
import { DemoAppDialog } from "../DemoAppDialog";
import { Button, SegmentedControl } from "../../../../shared/ui/controls";
import { Octicon } from "../../../../shared/ui/icons";
import { formatGb, getPath } from "../../model/overview/appOverviewModel";
import {
  Card,
  CardTitle,
  CountText,
  CronScheduleButton,
  FeatureIcon,
  ServiceCard,
  ServiceCardMeta,
  ServiceGrid,
  ServiceHeader,
  ServiceLine,
  ServiceName,
  ServicesHeading,
  State,
  StateBanner,
  Summary,
  SummaryHelp,
  SummaryUsage,
} from "./styles";
import type { SetState } from "../../model/overview/types";

type OverviewBannersProps = {
  now: number;
  app: DemoManagedApp;
  appId: string;
  expired: boolean;
  viewingAsMember: boolean;
  visibleServices: DemoManagedService[];
  extendUsage: () => void;
  navigate: NavigateFunction;
};

export function OverviewBanners({ now, app, appId, expired, viewingAsMember, visibleServices, extendUsage, navigate }: OverviewBannersProps) {
  const daysLeft = Math.ceil(((app.expiresAtMs ?? Infinity) - now) / 86_400_000);
  return (
    <>
      {(expired || daysLeft <= 7) && <StateBanner
        tone={expired ? "danger" : "primary"}
        icon={<Octicon name="clock" size={20} />}
        title={expired ? "정지됐습니다 · 3일 뒤 삭제됩니다" : `만료까지 ${Math.max(1, daysLeft)}일 남았습니다`}
        description={expired
          ? `${app.expiresAt}에 사용 기간이 끝났습니다. ${app.stoppedFixture ? "10월 9일 14:00" : formatDemoAppDate(getDemoAppDeletionTime(app))} 전에 연장하면 다시 시작합니다.`
          : `${app.expiresAt}에 정지됩니다. 연장하면 연결한 Database도 앱보다 먼저 끝나지 않게 함께 연장됩니다.`}
        action={<Button variant="secondary" icon={<Octicon name="calendar" size={16} />} onClick={extendUsage}>사용 기간 연장</Button>}
      />}
      {viewingAsMember && <StateBanner
        tone="neutral"
        icon={<Octicon name="shield" size={20} />}
        title="일반 팀원으로 보고 있습니다"
        description="상태와 로그를 보고 사용 기간을 연장할 수 있습니다. 배포·변수·설정은 팀장·DevOps가 바꿉니다."
      />}
      {!expired && visibleServices.map(service => service.restartReason === "limit" ? (
        <StateBanner
          key={service.id}
          tone="danger"
          icon={<Octicon name="sync" size={20} />}
          title="10번 넘게 다시 시작해서 멈췄습니다"
          description={`짧은 시간에 계속 종료돼 ${service.name}을 멈췄습니다. 로그를 확인하고 다시 배포해 주세요.`}
          action={<Button variant="secondary" icon={<Octicon name="terminal" size={16} />} onClick={() => navigate(getPath(appId, service.id, "logs"))}>로그 보기</Button>}
        />
      ) : service.restartReason === "database" ? (
        <StateBanner
          key={service.id}
          tone="neutral"
          icon={<Octicon name="database" size={20} />}
          title="Database 비밀번호가 바뀌어 다시 시작했습니다"
          description={`${service.databaseId?.split(":").at(-1)} 비밀번호를 교체해서 새 값으로 ${service.name}을 다시 시작했습니다.`}
        />
      ) : null)}
    </>
  );
}

type EnvironmentCardProps = {
  app: DemoManagedApp;
  environment: string;
  setEnvironment: (value: string) => void;
};

export function EnvironmentCard({ app, environment, setEnvironment }: EnvironmentCardProps) {
  return (
    <Card>
      <CardTitle>환경</CardTitle>
      <SegmentedControl
        label="환경"
        options={app.environments.map(item => ({ value: item.name, label: item.name }))}
        value={environment}
        onChange={setEnvironment}
      />
      <SummaryHelp>
        production은 main, staging은 develop 브랜치에 push하면 배포됩니다.
      </SummaryHelp>
    </Card>
  );
}

type OverviewSummaryProps = {
  app: DemoManagedApp;
  visibleServices: DemoManagedService[];
  quota: ReturnType<typeof getDemoAppQuota>;
  latestDeployment: (DemoDeployment & { service: string }) | undefined;
};

export function OverviewSummary({ app, visibleServices, quota, latestDeployment }: OverviewSummaryProps) {
  return (
    <Summary>
      <SummaryUsage
        label="서비스"
        icon={<Octicon name="server" size={16} />}
        value={`${visibleServices.length}개`}
        caption={visibleServices.length ? (["웹", "워커", "크론"] as const).flatMap(type => {
          const count = visibleServices.filter(service => service.type === type).length;
          return count ? [<span key={type}>{type} <CountText>{count}</CountText></span>] : [];
        }).flatMap((item, index) => index ? [" · ", item] : [item]) : "서비스가 없습니다"}
      />
      <SummaryUsage
        label="메모리 할당량"
        icon={<Octicon name="cpu" size={16} />}
        value={`${formatGb(quota.usedMemory)} / ${formatGb(demoAppMemoryLimit)} GB`}
        meter={{ value: Math.min(100, Math.round((quota.usedMemory / demoAppMemoryLimit) * 100)), tone: "primary", label: "메모리 사용량" }}
        caption={app.environments.map(item =>
          `${item.name} ${app.services.filter(service => service.environment === item.name).reduce((total, service) => total + service.memoryMb, 0)} MB`,
        ).join(" · ")}
      />
      <SummaryUsage
        label="최근 배포"
        icon={<Octicon name="history" size={16} />}
        value={latestDeployment?.at ?? "—"}
        caption={latestDeployment ? `${latestDeployment.service} · ${latestDeployment.commitId ?? latestDeployment.id} · ${latestDeployment.author}` : "—"}
      />
    </Summary>
  );
}

type ServiceCardsSectionProps = {
  appId: string;
  environment: string;
  expired: boolean;
  visibleServices: DemoManagedService[];
  setCronService: SetState<DemoManagedService | undefined>;
  navigate: NavigateFunction;
};

export function ServiceCardsSection({ appId, environment, expired, visibleServices, setCronService, navigate }: ServiceCardsSectionProps) {
  return (
    <section>
      <ServicesHeading>
        <CardTitle>서비스 · {environment}</CardTitle>
      </ServicesHeading>
      <ServiceGrid>
        {visibleServices.map((service) => {
          const deployed = service.deployments.find(item => item.status === "running");
          const status = expired ? "정지" : service.status;
          return <ServiceCard key={service.id}>
            <ServiceHeader>
              <FeatureIcon aria-hidden="true">
                <Octicon name={service.type === "웹" ? "globe" : "clock"} size={20} />
              </FeatureIcon>
              <Button
                variant="secondary"
                icon={<Octicon name="arrow-right" size={16} />}
                aria-label={`${service.name} 열기`}
                onClick={() => navigate(getPath(appId, service.id))}
              >
                열기
              </Button>
            </ServiceHeader>
            <ServiceName>{service.name}</ServiceName>
            {service.type === "웹" && expired ? (
              <ServiceLine as={Link} to={`/public/${encodeURIComponent(appId)}/stopped?service=${encodeURIComponent(service.id)}`}>https://{service.subdomain}.{"{앱 도메인}"}</ServiceLine>
            ) : service.type === "크론" ? (
              <CronScheduleButton type="button" onClick={() => setCronService(service)}>매일 03:00 (서울)</CronScheduleButton>
            ) : <ServiceLine>{service.type === "웹" ? `https://${service.subdomain}.{앱 도메인}` : "주소 없음"}</ServiceLine>}
            <ServiceLine>
              {service.type} · {service.memoryMb} MB · {service.cpu} vCPU
            </ServiceLine>
            <ServiceCardMeta>
              <ServiceLine>
                {service.type === "크론" && service.lastCronRunAt
                  ? `지난 실행 ${service.lastCronRunAt} · 성공`
                  : deployed ? `${deployed.commitId ?? deployed.id} · ${deployed.at} 배포` : "—"}
              </ServiceLine>
              <State $tone={status === "실행 중" ? "success" : status === "정지" ? "danger" : "neutral"}>{status}</State>
            </ServiceCardMeta>
          </ServiceCard>;
        })}
      </ServiceGrid>
    </section>
  );
}

type CronScheduleDialogProps = {
  appId: string;
  cronService: DemoManagedService;
  setCronService: SetState<DemoManagedService | undefined>;
  navigate: NavigateFunction;
};

export function CronScheduleDialog({ appId, cronService, setCronService, navigate }: CronScheduleDialogProps) {
  return (
    <DemoAppDialog
      title={`${cronService.name} 크론 설정`}
      icon="clock"
      confirmLabel="설정 열기"
      onClose={() => setCronService(undefined)}
      onConfirm={() => navigate(getPath(appId, cronService.id, "settings"))}
      showCancel={false}
    >
      {`${cronService.cronSchedule}

· 매일 03:00에 실행합니다. 서울 시간으로 계산합니다.
· 5분보다 자주 실행할 수 없고, 30분이 넘으면 강제로 끝냅니다.
· staging·PR 환경에서는 따로 켜야 실행됩니다.`}
    </DemoAppDialog>
  );
}
