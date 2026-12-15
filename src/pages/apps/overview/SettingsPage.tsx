import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  canManageDemoApp,
  getDemoApp,
  renewDemoApp,
  getDemoApps,
  saveDemoApps,
  type DemoEnvironment,
} from "../../../entities/app/demo";
import { DemoAppStateCards, useDemoAppRequest } from "../DemoAppRequestState";
import { getSessionUser } from "../../../entities/session";
import { demoAppScopeOptions } from '../demoAppScopeOptions';
import { isDemoMode } from "../../../shared/demo";
import { Button } from "../../../shared/ui/controls";
import { Octicon } from "../../../shared/ui/icons";
import {
  StudentShell,
  type StudentNavigationKey,
} from "../../../widgets/student-shell";
import { TitleGroup } from '../../../shared/ui/typography';
import { AddEnvironmentDialog, DeleteAppDialog } from "./SettingsDialogs";
import { DeleteAppCard, EnvironmentSettingsCard, PreviewSettingsCard, UsagePeriodCard } from "./SettingsSections";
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

export function DemoAppSettingsPage() {
  const navigate = useNavigate();
  const { appId = "demo-portfolio-web" } = useParams<{ appId: string }>();
  const app = getDemoApp(appId);
  const user = getSessionUser();
  const [draft, setDraft] = useState(() => app ? structuredClone(app) : undefined);
  const [notice, setNotice] = useState("");
  const [deleteName, setDeleteName] = useState<string>();
  const [addingEnvironment, setAddingEnvironment] = useState(false);
  const [environmentName, setEnvironmentName] = useState("preview");
  const [environmentError, setEnvironmentError] = useState("");
  const [editingEnvironment, setEditingEnvironment] = useState<string>();
  const [editingEnvironmentSnapshot, setEditingEnvironmentSnapshot] = useState<DemoEnvironment>();
  const [branchDraft, setBranchDraft] = useState("");
  const request = useDemoAppRequest("apps-app-settings", appId);
  useEffect(() => {
    const current = getDemoApp(appId);
    setDraft(current ? structuredClone(current) : undefined);
    setEditingEnvironment(undefined);
    setEditingEnvironmentSnapshot(undefined);
    setNotice("");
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
          </Card>
        </Page>
      </StudentShell>
    );
  const canManage = canManageDemoApp(app);
  const updateDraftEnvironment = (name: string, patch: Partial<DemoEnvironment>) => {
    if (!canManage) return;
    setDraft(current => current ? {
      ...current,
      environments: current.environments.map(environment => environment.name === name
        ? { ...environment, ...patch }
        : environment),
    } : current);
    setNotice("");
  };
  const saveSettings = () => {
    if (!canManage || !draft) return;
    const apps = getDemoApps();
    const current = apps.find((item) => item.id === appId);
    if (!current) {
      setNotice("앱 설정을 찾을 수 없습니다.");
      return;
    }
    let settingsDraft = draft;
    if (editingEnvironment) {
      const branch = branchDraft.trim();
      if (!branch) {
        setNotice("배포 브랜치를 입력해 주세요.");
        return;
      }
      settingsDraft = {
        ...draft,
        environments: draft.environments.map(environment => environment.name === editingEnvironment
          ? { ...environment, branch }
          : environment),
      };
      setDraft(settingsDraft);
      setEditingEnvironment(undefined);
      setEditingEnvironmentSnapshot(undefined);
    }
    current.environments = structuredClone(settingsDraft.environments);
    const draftService = settingsDraft.services[0];
    if (draftService) {
      current.services = current.services.map(service => ({
        ...service,
        prPreviews: draftService.prPreviews,
        previewEnvironment: draftService.previewEnvironment,
        previewBots: draftService.previewBots,
      }));
    }
    if (!saveDemoApps(apps)) {
      setNotice("설정 변경사항을 저장하지 못했습니다. 다시 시도해 주세요.");
      return;
    }
    setDraft(structuredClone(current));
    setNotice("설정 변경사항을 로컬 미리보기에 저장했습니다.");
  };
  const addEnvironment = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft || !canManage || draft.environments.length >= 3) return;
    const name = environmentName.trim();
    if (!name || draft.environments.some(environment => environment.name.toLowerCase() === name.toLowerCase())) {
      setEnvironmentError("환경 이름을 입력해 주세요. 이미 있는 이름은 쓸 수 없습니다.");
      return;
    }
    setDraft(current => current ? {
      ...current,
      environments: [...current.environments, { name, branch: "develop", autoDeploy: true, waitForCi: false }],
    } : current);
    setNotice("환경을 추가했습니다. 변경사항을 적용하려면 설정 저장을 눌러 주세요.");
    setAddingEnvironment(false);
    setEnvironmentName("preview");
    setEnvironmentError("");
  };
  const extendUsage = () => {
    setNotice(renewDemoApp(appId) ? "사용 기간을 연장했습니다." : "사용 기간을 연장하지 못했습니다.");
  };
  const deleteApp = () => {
    if (!canManage || deleteName !== app.name) return;
    if (saveDemoApps(getDemoApps().filter(item => item.id !== appId))) navigate(listPath);
    else setNotice("앱을 삭제하지 못했습니다.");
  };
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
          <Tab
            onClick={() => navigate(`/apps/${encodeURIComponent(appId)}/demo`)}
          >
            개요
          </Tab>
          <Tab $active>설정</Tab>
          <TabActions><Button icon={<Octicon name="check" size={16} />} onClick={saveSettings} disabled={!canManage || request.status !== "ready"}>
            설정 저장
          </Button></TabActions>
        </Tabs>
        {request.status !== "ready" ? (
          <DemoAppStateCards page="app-settings" status={request.status} onRetry={request.retry} />
        ) : <>
          <EnvironmentSettingsCard
            draft={draft}
            canManage={canManage}
            editingEnvironment={editingEnvironment}
            editingEnvironmentSnapshot={editingEnvironmentSnapshot}
            branchDraft={branchDraft}
            setDraft={setDraft}
            setNotice={setNotice}
            setEnvironmentName={setEnvironmentName}
            setEnvironmentError={setEnvironmentError}
            setAddingEnvironment={setAddingEnvironment}
            setEditingEnvironment={setEditingEnvironment}
            setEditingEnvironmentSnapshot={setEditingEnvironmentSnapshot}
            setBranchDraft={setBranchDraft}
            updateDraftEnvironment={updateDraftEnvironment}
          />
          <PreviewSettingsCard draft={draft} canManage={canManage} setDraft={setDraft} setNotice={setNotice} />
          <UsagePeriodCard app={app} extendUsage={extendUsage} />
          <DeleteAppCard app={app} canManage={canManage} setDeleteName={setDeleteName} />
        </>}
        {addingEnvironment && <AddEnvironmentDialog
          environmentName={environmentName}
          environmentError={environmentError}
          setEnvironmentName={setEnvironmentName}
          setEnvironmentError={setEnvironmentError}
          setAddingEnvironment={setAddingEnvironment}
          addEnvironment={addEnvironment}
        />}
        {deleteName !== undefined && <DeleteAppDialog app={app} deleteName={deleteName} setDeleteName={setDeleteName} deleteApp={deleteApp} />}
        {notice && <Notice role="status">{notice}</Notice>}
      </Page>
    </StudentShell>
  );
}
