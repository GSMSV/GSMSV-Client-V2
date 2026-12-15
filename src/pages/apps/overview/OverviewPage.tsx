import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  canManageDemoApp,
  demoPersonalAppOwner,
  getDemoApp,
  getDemoAppQuota,
  isDemoAppExpired,
  renewDemoApp,
  type DemoManagedService,
} from "../../../entities/app/demo";
import { getDemoTeam } from "../../../entities/team/demo";
import { reconcileDemoDatabaseRestarts } from "../../../features/apps/demoServiceOperations";
import { DemoAppStateCards, useDemoAppRequest } from "../DemoAppRequestState";
import { getSessionUser } from "../../../entities/session";
import { demoAppScopeOptions } from '../demoAppScopeOptions';
import { DEMO_DATABASE_STATE_CHANGE_EVENT, isDemoMode } from "../../../shared/demo";
import { Button } from "../../../shared/ui/controls";
import { Octicon } from "../../../shared/ui/icons";
import {
  StudentShell,
  type StudentNavigationKey,
} from "../../../widgets/student-shell";
import { TitleGroup } from '../../../shared/ui/typography';
import { CronScheduleDialog, EnvironmentCard, OverviewBanners, OverviewSummary, ServiceCardsSection } from "./OverviewSections";
import {
  Breadcrumb,
  Card,
  CardTitle,
  Heading,
  Notice,
  Page,
  PageTitle,
  Subtitle,
  Tab,
  TabActions,
  Tabs,
} from "./styles";

export function DemoAppOverviewPage() {
  const navigate = useNavigate();
  const { appId = "demo-portfolio-web" } = useParams<{ appId: string }>();
  const app = getDemoApp(appId);
  const user = getSessionUser();
  const [environment, setEnvironment] = useState("production");
  const [cronService, setCronService] = useState<DemoManagedService>();
  const [notice, setNotice] = useState("");
  const [, refresh] = useState(0);
  const request = useDemoAppRequest("apps-overview", appId);
  useEffect(() => {
    const reconcile = () => {
      const current = getDemoApp(appId);
      if (current && reconcileDemoDatabaseRestarts(current)) refresh(value => value + 1);
    };
    reconcile();
    window.addEventListener(DEMO_DATABASE_STATE_CHANGE_EVENT, reconcile);
    return () => window.removeEventListener(DEMO_DATABASE_STATE_CHANGE_EVENT, reconcile);
  }, [appId]);
  const teamPath = app?.owner?.type === "team" ? `/teams/${encodeURIComponent(app.owner.id)}` : "";
  const listPath = `${teamPath}/apps`;
  const scopeOptions = demoAppScopeOptions(app?.owner, navigate);
  const go = (item: Exclude<StudentNavigationKey, "none">) => {
    if (item === "home") navigate(teamPath || "/");
    if (item === "apps") navigate(listPath);
    if (item === "team") navigate(teamPath || "/teams");
    if (item === "database") navigate(teamPath ? `/databases?owner=${encodeURIComponent(app?.owner?.id ?? "")}` : "/databases");

    return ['home', 'apps', 'team', 'database'].includes(item);
  };
  if (!isDemoMode() || !app)
    return (
      <StudentShell
        activeItem="apps"
        scopeLabel={teamPath ? app?.owner?.name ?? "팀 Resources" : "내 Resources"}
        scopeOptions={scopeOptions}
        userName={user?.name ?? "김지민"}
        onNavigate={go}
        onCreateTeam={() => navigate("/teams/new")}
        onOpenStatus={() => navigate("/status")}
        onSelectScope={() => undefined}
        onSearch={() => undefined}
        onOpenNotifications={() => undefined}
      >
        <Page>
          <Breadcrumb>Apps</Breadcrumb>
          <Card>
            <CardTitle>앱을 찾을 수 없습니다</CardTitle>
            <Subtitle>· 주소가 바뀌었거나 지워진 앱입니다.<br />· 볼 수 있는 권한이 없는 앱도 이렇게 보입니다.</Subtitle>
            <Button onClick={() => navigate(listPath)}>Apps 목록</Button>
          </Card>
        </Page>
      </StudentShell>
    );
  const visibleServices = app.services.filter(
    (service) => service.environment === environment,
  );
  const quota = getDemoAppQuota(app.owner ?? demoPersonalAppOwner);
  const canManage = canManageDemoApp(app);
  // 승인 대기 중인 팀의 팀장은 관리 권한이 없어도 "일반 팀원" 안내 대상이 아니다.
  const viewingAsMember = Boolean(app.readOnly) || (app.owner?.type === "team" && getDemoTeam(app.owner.id)?.my_role === "member");
  const expired = isDemoAppExpired(app);
  const extendUsage = () => {
    if (renewDemoApp(appId)) setNotice("사용 기간을 연장했습니다.");
    else setNotice("사용 기간을 연장하지 못했습니다.");
    refresh(value => value + 1);
  };
  const latestDeployment = visibleServices.flatMap(service => service.deployments
    .filter(deployment => deployment.status === "running")
    .map(deployment => ({ service: service.name, ...deployment })))[0];
  return (
    <StudentShell
      activeItem="apps"
      scopeLabel={teamPath ? app?.owner?.name ?? "팀 Resources" : "내 Resources"}
      scopeOptions={scopeOptions}
      userName={user?.name ?? "김지민"}
      onNavigate={go}
      onCreateTeam={() => navigate("/teams/new")}
      onOpenStatus={() => navigate("/status")}
      onSelectScope={() => undefined}
      onSearch={() => undefined}
      onOpenNotifications={() => undefined}
    >
      <Page>
        <Breadcrumb>Apps</Breadcrumb>
        <Heading>
          <TitleGroup>
            <PageTitle>{app.name}</PageTitle>
            <Subtitle>
              {app.repository} · {app.branch}
            </Subtitle>
          </TitleGroup>
        </Heading>
        <Tabs>
          <Tab $active>개요</Tab>
          <Tab
            onClick={() =>
              navigate(`/apps/${encodeURIComponent(appId)}/demo-settings`)
            }
          >
            설정
          </Tab>
          {canManage && !expired && <TabActions><Button
            variant="secondary"
            icon={<Octicon name="plus" size={16} />}
            onClick={() => navigate(`/apps/${encodeURIComponent(appId)}/services/new`)}
          >
            서비스 추가
          </Button></TabActions>}
        </Tabs>
        {request.status !== "ready" ? (
          <DemoAppStateCards page="overview" status={request.status} onRetry={request.retry} environment={environment} />
        ) : <>
          <OverviewBanners
            app={app}
            appId={appId}
            expired={expired}
            viewingAsMember={viewingAsMember}
            visibleServices={visibleServices}
            extendUsage={extendUsage}
            navigate={navigate}
          />
          <EnvironmentCard app={app} environment={environment} setEnvironment={setEnvironment} />
          <OverviewSummary app={app} visibleServices={visibleServices} quota={quota} latestDeployment={latestDeployment} />
          <ServiceCardsSection
            appId={appId}
            environment={environment}
            expired={expired}
            visibleServices={visibleServices}
            setCronService={setCronService}
            navigate={navigate}
          />
        </>}
        {cronService && <CronScheduleDialog appId={appId} cronService={cronService} setCronService={setCronService} navigate={navigate} />}
        {notice && <Notice role="status">{notice}</Notice>}
      </Page>
    </StudentShell>
  );
}
