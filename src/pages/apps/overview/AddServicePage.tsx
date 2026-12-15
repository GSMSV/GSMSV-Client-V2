import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  addDemoService,
  canManageDemoApp,
  demoPersonalAppOwner,
  getDemoApp,
  getDemoAppQuota,
  isDemoAppExpired,
  isDemoAppSubdomainAvailable,
} from "../../../entities/app/demo";
import { getSessionUser } from "../../../entities/session";
import { demoAppScopeOptions } from '../demoAppScopeOptions';
import { isDemoMode } from "../../../shared/demo";
import { Button } from "../../../shared/ui/controls";
import {
  StudentShell,
  type StudentNavigationKey,
} from "../../../widgets/student-shell";
import { TitleGroup } from '../../../shared/ui/typography';
import { ServiceAddressCard, ServiceBasicsCard, ServiceResourcesCard, type DemoServiceType } from "./AddServiceSections";
import { getPath } from "./appOverviewModel";
import {
  Breadcrumb,
  Card,
  CardTitle,
  Heading,
  Notice,
  Page,
  ServiceActions,
  Subtitle,
  Title,
} from "./styles";

export function DemoAddServicePage() {
  const navigate = useNavigate();
  const { appId = "demo-portfolio-web" } = useParams<{ appId: string }>();
  const app = getDemoApp(appId);
  const user = getSessionUser();
  const [name, setName] = useState("");
  const [type, setType] = useState<DemoServiceType>("웹");
  const [subdomain, setSubdomain] = useState("");
  const [memoryMb, setMemoryMb] = useState(512);
  const [cpu, setCpu] = useState(0.5);
  const [notice, setNotice] = useState("");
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
  if (!isDemoMode() || !app || !canManageDemoApp(app) || isDemoAppExpired(app))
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
          <Card>
            <CardTitle>앱을 찾을 수 없습니다</CardTitle>
          </Card>
        </Page>
      </StudentShell>
    );
  const quota = getDemoAppQuota(app.owner ?? demoPersonalAppOwner);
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
        <Breadcrumb>Apps / {app.name}</Breadcrumb>
        <Heading>
          <TitleGroup>
            <Title>서비스 추가</Title>
            <Subtitle>
              {app.repository} · {app.branch}
            </Subtitle>
          </TitleGroup>
        </Heading>
        <ServiceActions>
          <Button
            variant="ghost"
            onClick={() => navigate(`/apps/${encodeURIComponent(appId)}/demo`)}
          >
            취소
          </Button>
          <Button
            onClick={() => {
              if (!name.trim()) {
                setNotice("서비스 이름을 입력해 주세요.");
                return;
              }
              if (app.services.some(service => service.name === name.trim())) {
                setNotice("앱 안에서 이미 쓰는 서비스 이름입니다.");
                return;
              }
              if (memoryMb > getDemoAppQuota(app.owner ?? demoPersonalAppOwner).freeMemory) {
                setNotice("메모리 할당량이 모자랍니다");
                return;
              }
              const domain = type === "웹" ? subdomain.trim() || name.toLowerCase().replace(/[^a-z0-9-]/g, "-") : "";
              if (type === "웹" && !isDemoAppSubdomainAvailable(domain)) {
                setNotice("서브도메인을 쓸 수 없습니다");
                return;
              }
              const id = addDemoService(appId, { name: name.trim(), type, subdomain: domain, memoryMb, cpu });
              if (!id) { setNotice("서비스를 저장하지 못했습니다."); return; }
              navigate(getPath(appId, id));
            }}
          >
            서비스 추가
          </Button>
        </ServiceActions>
        <ServiceBasicsCard type={type} name={name} setType={setType} setName={setName} />
        {type === "웹" && (
          <ServiceAddressCard appName={app.name} subdomain={subdomain} setSubdomain={setSubdomain} />
        )}
        <ServiceResourcesCard quota={quota} memoryMb={memoryMb} cpu={cpu} setMemoryMb={setMemoryMb} setCpu={setCpu} />
        {notice && <Notice>{notice}</Notice>}
      </Page>
    </StudentShell>
  );
}
