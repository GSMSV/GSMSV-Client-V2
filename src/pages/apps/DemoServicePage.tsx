import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import {
  canManageDemoApp,
  getDemoApp,
  getDemoAppQuota,
  demoPersonalAppOwner,
  isDemoAppExpired,
  isDemoAppSubdomainAvailable,
  formatDemoAppDate,
  updateDemoService,
  type DemoManagedService,
  type DemoDeployment,
} from "../../entities/app/demo";
import { listDemoDatabases } from "../../entities/database/demo";
import {
  activateDemoDeployment,
  databasePasswordVersion,
  deploymentFailureCopy,
  reconcileDemoDatabaseRestarts,
  restartService,
  shellDuration,
} from "../../features/apps/demoServiceOperations";
import { DemoAppDialog } from "./DemoAppDialog";
import { DemoAppStateCards, useDemoAppRequest } from "./DemoAppRequestState";
import { getSessionUser } from "../../entities/session";
import { demoAppScopeOptions } from './demoAppScopeOptions';
import { DEMO_DATABASE_STATE_CHANGE_EVENT, isDemoMode } from "../../shared/demo";
import { Button } from "../../shared/ui/controls";
import { Octicon } from "../../shared/ui/icons";
import {
  StudentShell,
  type StudentNavigationKey,
} from "../../widgets/student-shell";
import { createId } from '../../shared/lib';
import {
  Alert,
  Breadcrumb,
  Card,
  CardTitle,
  Heading,
  Help,
  InfoIcon,
  InfoRow,
  InfoText,
  NavActions,
  NavRow,
  Page,
  StoppedCard,
  StoppedTitle,
  Subtitle,
  Tab,
  Tabs,
  Title,
} from "./service/styles";
import { DeploymentsTab } from "./service/DeploymentsTab";
import { LogsTab } from "./service/LogsTab";
import { MetricsTab } from "./service/MetricsTab";
import { ShellTab } from "./service/ShellTab";
import { VariablesTab } from "./service/VariablesTab";
import { SettingsTab } from "./service/SettingsTab";
import { DomainsTab } from "./service/DomainsTab";
import type { ServiceDialog, VariableChanges } from "./service/types";

const tabs = [
  ["deployments", "배포"],
  ["logs", "로그"],
  ["metrics", "지표"],
  ["shell", "셸"],
  ["variables", "변수"],
  ["settings", "설정"],
  ["domains", "도메인"],
] as const;
type TabKey = (typeof tabs)[number][0];
const tabLabel = (value: string): TabKey =>
  tabs.some(([key]) => key === value) ? (value as TabKey) : "deployments";
/** `?demoError=<scope>`로 각 서비스 탭의 불러오기 오류를 볼 수 있다. */
const serviceRequestScope: Record<TabKey, string> = {
  deployments: "apps-deploy",
  logs: "apps-logs",
  metrics: "apps-metrics",
  shell: "apps-shell",
  variables: "apps-variables",
  settings: "apps-service-settings",
  domains: "apps-domains",
};

export default function DemoServicePage() {
  const { appId = "", serviceId = "" } = useParams<{ appId: string; serviceId: string }>();
  return <ServiceDetail key={`${appId}/${serviceId}`} appId={appId} serviceId={serviceId} />;
}

function ServiceDetail({ appId, serviceId }: { appId: string; serviceId: string }) {
  const navigate = useNavigate();
  const [, setRevision] = useState(0);
  const app = getDemoApp(appId);
  const service = app?.services.find(item => item.id === serviceId);
  const { tab: rawTab = "deployments" } = useParams<{ tab: string }>();
  const tab = tabLabel(rawTab);
  const user = getSessionUser();
  const [notice, setNotice] = useState("");
  const [variableKey, setVariableKey] = useState("CONTACT_EMAIL");
  const [variableValue, setVariableValue] = useState("jimin@example.com");
  const [variableSecret, setVariableSecret] = useState(false);
  const [editingVariableKey, setEditingVariableKey] = useState<string>();
  const [editingVariableValue, setEditingVariableValue] = useState("");
  const [variablesEditing, setVariablesEditing] = useState(false);
  const [selectedDeployment, setSelectedDeployment] = useState<string>();
  const [dialog, setDialog] = useState<ServiceDialog>();
  const [variableChanges, setVariableChanges] = useState<VariableChanges>({});
  const [logsPaused, setLogsPaused] = useState(false);
  const [settingsDraft, setSettingsDraft] = useState<
    Partial<DemoManagedService>
  >({});
  const [domainDraft, setDomainDraft] = useState<string>();
  const [shellInput, setShellInput] = useState("");
  const request = useDemoAppRequest(serviceRequestScope[tab], `${appId}/${serviceId}/${tab}`);

  const expiresAt = service?.shellExpiresAt;
  const [clock, setClock] = useState(Date.now);
  useEffect(() => {
    if (!expiresAt || !service?.shellOpen || expiresAt <= Date.now()) return;
    const tick = window.setInterval(() => setClock(Date.now()), 60_000);
    const expiry = window.setTimeout(() => setClock(Date.now()), expiresAt - Date.now());
    return () => { window.clearInterval(tick); window.clearTimeout(expiry); };
  }, [expiresAt, service?.shellOpen]);
  useEffect(() => {
    const refresh = () => {
      const current = getDemoApp(appId);
      if (current && reconcileDemoDatabaseRestarts(current)) setRevision(value => value + 1);
    };
    refresh();
    window.addEventListener(DEMO_DATABASE_STATE_CHANGE_EVENT, refresh);
    return () => window.removeEventListener(DEMO_DATABASE_STATE_CHANGE_EVENT, refresh);
  }, [appId]);

  const teamPath = app?.owner?.type === "team" ? `/teams/${encodeURIComponent(app.owner.id)}` : "";
  const listPath = `${teamPath}/apps`;
  const scopeOptions = demoAppScopeOptions(app?.owner, navigate);
  const move = (next: string) =>
    navigate(
      `/apps/${encodeURIComponent(appId)}/services/${encodeURIComponent(serviceId)}/${next}`,
    );
  const navigateFromShell = (item: Exclude<StudentNavigationKey, "none">) => {
    if (item === "home") navigate(teamPath || "/");
    if (item === "apps") navigate(listPath);
    if (item === "team") navigate(teamPath || "/teams");
    if (item === "database") navigate(teamPath ? `/databases?owner=${encodeURIComponent(app?.owner?.id ?? "")}` : "/databases");

    return ['home', 'apps', 'team', 'database'].includes(item);
  };
  const shell = (children: React.ReactNode) => (
    <StudentShell
      activeItem="apps"
      scopeLabel={teamPath ? app?.owner?.name ?? "팀 Resources" : "내 Resources"}
      scopeOptions={scopeOptions}
      userName={user?.name ?? "김지민"}
      onNavigate={navigateFromShell}
      onCreateTeam={() => navigate("/teams/new")}
      onOpenStatus={() => navigate("/status")}
      onSelectScope={() => undefined}
      onSearch={() => undefined}
      onOpenNotifications={() => undefined}
    >
      {children}
    </StudentShell>
  );

  if (!isDemoMode() || !app || !service)
    return shell(
      <Page>
        <Breadcrumb>Apps</Breadcrumb>
        <Card>
          <CardTitle>앱을 찾을 수 없습니다</CardTitle>
          <Help>주소가 바뀌었거나 지워진 앱입니다. 볼 수 있는 권한이 없는 앱도 이렇게 보입니다.</Help>
          <Button onClick={() => navigate(listPath)}>Apps 목록</Button>
        </Card>
      </Page>,
    );

  const canManage = canManageDemoApp(app);
  const expired = isDemoAppExpired(app);
  const memoryRestart = service.restartReason === "memory" || service.id === "demo-web";
  const shellExpired = Boolean(service.shellOpen && (!expiresAt || Math.max(clock, Date.now()) >= expiresAt));
  const shellActive = service.shellOpen && !shellExpired && !expired && service.status !== "정지";
  const quota = tab === "metrics" || tab === "settings" ? getDemoAppQuota(app.owner ?? demoPersonalAppOwner) : null;
  const variables = variableChanges.variables ?? service.variables;
  const variableSize = new TextEncoder().encode(JSON.stringify(variables)).length;
  const databases = tab === "variables" ? listDemoDatabases(app.owner?.type === "team" ? app.owner.id : "me") : [];
  const databaseId = variableChanges.databaseId ?? service.databaseId ?? "";
  const selected = service.deployments.find(item => item.id === selectedDeployment) ??
    service.deployments.find(item => item.status === "running") ?? service.deployments[0];
  const failure = selected && deploymentFailureCopy(selected);
  const skipped = service.deployments.find(item => item.status === "skipped");
  const update = (patch: Partial<DemoManagedService>) => {
    const updated = updateDemoService(appId, serviceId, patch);
    if (updated) setRevision(value => value + 1);
    setNotice(updated ? "" : "변경사항을 저장하지 못했습니다. 다시 시도해 주세요.");
    return updated;
  };
  const clearVariableInput = () => {
    setVariableKey("");
    setVariableValue("");
    setVariableSecret(false);
  };
  const requestVariables = (save: boolean) => {
    if (!canManage) { setDialog({ kind: "read-only" }); return; }
    const key = variableKey.trim();
    const input = document.getElementById("demo-new-variable-key");
    if (!key && !save) { input?.focus(); return; }
    if (key === "PORT") { setDialog({ kind: "port" }); return; }
    if (key && !/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) {
      setNotice("변수 이름은 영문 또는 밑줄로 시작하고 영문, 숫자, 밑줄만 쓸 수 있습니다.");
      input?.focus();
      return;
    }
    const changes = key ? {
      ...variableChanges,
      variables: [...variables.filter(item => item.key !== key), { key, value: variableValue, secret: variableSecret }],
    } : variableChanges;
    if (new TextEncoder().encode(JSON.stringify(changes.variables ?? variables)).length > 32 * 1024) {
      setNotice("변수는 32 KB까지 저장할 수 있습니다.");
      return;
    }
    setNotice("");
    if (save) {
      if (Object.keys(changes).length) setDialog({ kind: "variables", changes });
    } else {
      setVariableChanges(changes);
      clearVariableInput();
      input?.focus();
    }
  };
  const openShell = () => {
    if (!canManage || expired) return;
    if (!shellActive && service.status === "정지") return;
    const time = Date.now();
    setClock(time);
    setShellInput("");
    update(shellActive ? { shellOpen: false, shellExpiresAt: undefined } : {
      shellOpen: true,
      shellExpiresAt: time + shellDuration,
      shellLines: ["$"],
      status: "실행 중",
    });
  };
  const saveSettings = () => {
    const required = (settingsDraft.memoryMb ?? service.memoryMb) - service.memoryMb;
    if (!quota) return;
    if (required > quota.freeMemory || (settingsDraft.alwaysOn && !service.alwaysOn && quota.alwaysOn >= 1)) {
      setNotice("메모리 또는 상시 실행 할당량을 확인해 주세요.");
      return;
    }
    if (update(settingsDraft)) { setSettingsDraft({}); setNotice("설정을 저장했습니다."); }
  };
  const actionButton =
    tab === "deployments" ? (
      <Button variant="secondary" icon={<Octicon name="sync" size={16} />} disabled={!canManage || expired} onClick={() => {
        const current = service.deployments.find(item => item.status === "running");
        const deployment: DemoDeployment = current ?? {
          id: createId().slice(0, 7), status: "previous", commit: "재배포",
          author: user?.name ?? "김지민", at: formatDemoAppDate(Date.now()), message: "빌드 로그 보기",
        };
        setDialog({ kind: "deploy", deployment });
      }}>재배포</Button>
    ) : tab === "logs" ? (
      <Button variant="secondary" icon={<Octicon name={logsPaused ? "play" : "stop"} size={16} />} onClick={() => setLogsPaused(value => !value)}>
        {logsPaused ? "다시 시작" : "일시 정지"}
      </Button>
    ) : tab === "variables" ? (
      <>
        <Button variant="secondary" icon={<Octicon name="plus" size={16} />} disabled={expired} onClick={() => requestVariables(false)}>변수 추가</Button>
        <Button icon={<Octicon name="check" size={16} />} disabled={expired} onClick={() => requestVariables(true)}>변경사항 저장</Button>
      </>
    ) : tab === "shell" ? (
      <Button variant="secondary" icon={<Octicon name={shellActive ? "stop" : "terminal"} size={16} />} disabled={!canManage || expired || service.status === "정지"} onClick={openShell}>
        {shellExpired ? "다시 열기" : shellActive ? "세션 끝내기" : "셸 열기"}
      </Button>
    ) : tab === "settings" ? (
      <Button icon={<Octicon name="check" size={16} />} disabled={expired} onClick={() => canManage ? saveSettings() : setDialog({ kind: "read-only" })}>설정 저장</Button>
    ) : tab === "domains" ? (
      <Button icon={<Octicon name="check" size={16} />} disabled={!canManage || expired || service.type !== "웹"} onClick={() => {
        const subdomain = (domainDraft ?? service.subdomain).trim();
        if (subdomain === service.subdomain) { setDomainDraft(undefined); return; }
        if (!isDemoAppSubdomainAvailable(subdomain, service.id)) { setDialog({ kind: "domain" }); return; }
        if (update({ subdomain })) { setDomainDraft(undefined); setNotice("주소를 저장했습니다."); }
      }}>저장</Button>
    ) : null;

  let content: React.ReactNode;
  if (tab === "deployments") {
    content = (
      <DeploymentsTab
        app={app}
        service={service}
        selected={selected}
        failure={failure}
        skipped={skipped}
        canManage={canManage}
        expired={expired}
        onSelectDeployment={setSelectedDeployment}
        onOpenDialog={setDialog}
      />
    );
  } else if (tab === "logs") {
    content = <LogsTab service={service} logsPaused={logsPaused} />;
  } else if (tab === "metrics") {
    content = (
      <MetricsTab
        service={service}
        memoryRestart={memoryRestart}
        quota={quota}
        onOpenSettings={() => move("settings")}
        onOpenAppSettings={() => navigate(`/apps/${encodeURIComponent(appId)}/demo-settings`)}
      />
    );
  } else if (tab === "variables") {
    content = (
      <VariablesTab
        variables={variables}
        variableSize={variableSize}
        canManage={canManage}
        expired={expired}
        variablesEditing={variablesEditing}
        setVariablesEditing={setVariablesEditing}
        editingVariableKey={editingVariableKey}
        setEditingVariableKey={setEditingVariableKey}
        editingVariableValue={editingVariableValue}
        setEditingVariableValue={setEditingVariableValue}
        setVariableChanges={setVariableChanges}
        variableKey={variableKey}
        setVariableKey={setVariableKey}
        variableValue={variableValue}
        setVariableValue={setVariableValue}
        variableSecret={variableSecret}
        setVariableSecret={setVariableSecret}
        clearVariableInput={clearVariableInput}
        databases={databases}
        databaseId={databaseId}
        onOpenDialog={setDialog}
      />
    );
  } else if (tab === "settings") {
    content = (
      <SettingsTab
        service={service}
        canManage={canManage}
        expired={expired}
        quota={quota}
        settingsDraft={settingsDraft}
        setSettingsDraft={setSettingsDraft}
      />
    );
  } else if (tab === "domains") {
    content = (
      <DomainsTab
        app={app}
        service={service}
        canManage={canManage}
        expired={expired}
        domainDraft={domainDraft}
        setDomainDraft={setDomainDraft}
      />
    );
  } else {
    content = (
      <ShellTab
        service={service}
        canManage={canManage}
        expired={expired}
        shellExpired={shellExpired}
        shellActive={shellActive}
        expiresAt={expiresAt}
        clock={clock}
        shellInput={shellInput}
        setShellInput={setShellInput}
        openShell={openShell}
        update={update}
      />
    );
  }

  return shell(
    <Page>
      <Breadcrumb><Link to={listPath}>Apps</Link> / <Link to={`/apps/${encodeURIComponent(appId)}/demo`}>{app.name}</Link></Breadcrumb>
      <Heading>
        <Title>{service.name}</Title>
        <Subtitle>
          {app.name} · {service.environment} ·{" "}
          {service.type === "웹" ? "웹 서비스" : service.type}
        </Subtitle>
      </Heading>
      <NavRow>
        <Tabs aria-label="서비스 메뉴">
          {tabs.filter(([key]) => key !== "domains" || service.type === "웹").map(([key, label]) => (
            <Tab
              key={key}
              $active={tab === key}
              aria-current={tab === key ? "page" : undefined}
              onClick={() => move(key)}
            >
              {label}
            </Tab>
          ))}
        </Tabs>
        {actionButton && <NavActions>{actionButton}</NavActions>}
      </NavRow>
      {request.status !== "ready"
        ? <DemoAppStateCards page="service" tab={tab} status={request.status} onRetry={request.retry} />
        : content}
      {dialog && (dialog.kind === "deploy" || dialog.kind === "rollback") && <DemoAppDialog
        title={dialog.kind === "rollback" ? `${dialog.deployment.commitId ?? dialog.deployment.id}으로 되돌리시겠습니까?` : "이 커밋을 배포하시겠습니까?"}
        confirmLabel={dialog.kind === "rollback" ? "되돌리기" : "배포"}
        onClose={() => setDialog(undefined)}
        onConfirm={() => {
          const updated = activateDemoDeployment(appId, serviceId, dialog.deployment, dialog.kind === "rollback");
          if (updated) {
            setRevision(value => value + 1);
            setSelectedDeployment(updated.deployments[0]?.id);
            setNotice("");
          } else {
            setNotice("배포 기록을 저장하지 못했습니다. 다시 시도해 주세요.");
          }
          setDialog(undefined);
        }}>
        {dialog.kind === "rollback"
          ? "· 다시 빌드하지 않고 그 배포를 그대로 씁니다.\n· 변수는 지금 값을 씁니다."
          : `· ${dialog.deployment.commitId ?? dialog.deployment.id} ${dialog.deployment.commit} · ${dialog.deployment.author}
· 빌드한 뒤 상태 확인을 통과하면 새 배포로 바꿉니다.`}
      </DemoAppDialog>}
      {dialog?.kind === "variables" && <DemoAppDialog title="변수를 저장하시겠습니까?"
        confirmLabel="저장하고 다시 시작" onClose={() => setDialog(undefined)} onConfirm={() => {
          if (update({ ...dialog.changes, ...restartService(service, "variables"), databasePasswordVersion: databasePasswordVersion(databaseId) })) {
            setVariableChanges({});
            clearVariableInput();
          }
          setDialog(undefined);
        }}>
        {`· 저장하면 빌드 없이 ${service.name}이 다시 시작됩니다.
· 다시 시작하는 동안 잠깐 응답하지 않을 수 있습니다.`}
      </DemoAppDialog>}
      {dialog?.kind === "port" && <DemoAppDialog title="PORT는 쓸 수 없는 이름입니다" onClose={() => setDialog(undefined)}>
        {"· PORT는 GSMSV가 넣어 주는 변수입니다.\n· 다른 이름으로 저장해 주세요."}
      </DemoAppDialog>}
      {dialog?.kind === "read-only" && <DemoAppDialog title="팀장·DevOps만 바꿀 수 있습니다" onClose={() => setDialog(undefined)}>
        {"· 일반 팀원은 변수와 설정을 볼 수만 있습니다.\n· 바꿔야 하면 팀장(김지민)이나 DevOps(한도윤)에게 알려 주세요."}
      </DemoAppDialog>}
      {dialog?.kind === "domain" && <DemoAppDialog title="서브도메인을 쓸 수 없습니다" onClose={() => setDialog(undefined)}
        confirmLabel="다른 이름 쓰기" onConfirm={() => { setDialog(undefined); document.getElementById("demo-service-domain")?.focus(); }}>
        {`· ${(domainDraft ?? service.subdomain).trim()}은 이미 다른 앱이 쓰고 있습니다.\n· GSMSV가 쓰려고 남겨 둔 이름도 쓸 수 없습니다.`}
      </DemoAppDialog>}
      {notice && <Alert role="status">{notice}</Alert>}
    </Page>,
  );
}

export function DemoStoppedAppContent() {
  const { appId = "" } = useParams<{ appId: string }>();
  const [searchParams] = useSearchParams();
  const serviceId = searchParams.get("service");
  const app = getDemoApp(appId);
  const service = app?.services.find(item => item.type === "웹" && (!serviceId || item.id === serviceId));
  const stopped = app && service && isDemoAppExpired(app);

  return (
    <StoppedCard>
      {stopped ? <>
        <StoppedTitle><Octicon name="stop" size={20} />이 앱은 지금 정지돼 있습니다</StoppedTitle>
        <Subtitle>사용 기간이 끝나 잠시 멈췄습니다. 만든 사람이 연장하면 다시 열립니다.</Subtitle>
        <InfoRow>
          <InfoIcon aria-hidden="true"><Octicon name="globe" size={16} /></InfoIcon>
          <InfoText>
            <span>주소</span>
            <strong>{service.subdomain}.{"{앱 도메인}"}</strong>
          </InfoText>
        </InfoRow>
      </> : <StoppedTitle>앱을 찾을 수 없습니다</StoppedTitle>}
    </StoppedCard>
  );
}
