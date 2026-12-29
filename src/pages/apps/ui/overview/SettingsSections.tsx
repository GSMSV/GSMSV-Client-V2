import { useAppClock } from "../../model/overview/useAppClock";
import {
  formatDemoAppDate,
  getExtendedAppExpiry,
  type DemoEnvironment,
  type DemoManagedApp,
} from "../../../../entities/app";
import { Button, SelectField, Switch } from "../../../../shared/ui/controls";
import { Octicon } from "../../../../shared/ui/icons";
import {
  Card,
  CardTitle,
  EnvSettingsRow,
  Field,
  InfoRow,
  InfoText,
  ServicesHeading,
  SummaryHelp,
  Table,
  TableHeader,
  Toggle,
} from "./styles";
import type { AppDraft, SetState } from "../../model/overview/types";

type EnvironmentSettingsCardProps = {
  draft: AppDraft;
  canManage: boolean;
  editingEnvironment: string | undefined;
  editingEnvironmentSnapshot: DemoEnvironment | undefined;
  branchDraft: string;
  setDraft: SetState<AppDraft>;
  setNotice: SetState<string>;
  setEnvironmentName: SetState<string>;
  setEnvironmentError: SetState<string>;
  setAddingEnvironment: SetState<boolean>;
  setEditingEnvironment: SetState<string | undefined>;
  setEditingEnvironmentSnapshot: SetState<DemoEnvironment | undefined>;
  setBranchDraft: SetState<string>;
  updateDraftEnvironment: (name: string, patch: Partial<DemoEnvironment>) => void;
};

export function EnvironmentSettingsCard({
  draft,
  canManage,
  editingEnvironment,
  editingEnvironmentSnapshot,
  branchDraft,
  setDraft,
  setNotice,
  setEnvironmentName,
  setEnvironmentError,
  setAddingEnvironment,
  setEditingEnvironment,
  setEditingEnvironmentSnapshot,
  setBranchDraft,
  updateDraftEnvironment,
}: EnvironmentSettingsCardProps) {
  return (
    <Card>
      <ServicesHeading>
        <CardTitle>환경 · {draft?.environments.length ?? 0} / 3</CardTitle>
        <Button
          variant="secondary"
          icon={<Octicon name="plus" size={16} />}
          onClick={() => {
            setNotice("");
            setEnvironmentName("preview");
            setEnvironmentError("");
            setAddingEnvironment(true);
          }}
          disabled={!canManage || (draft?.environments.length ?? 0) >= 3}
        >
          환경 추가
        </Button>
      </ServicesHeading>
      <Table>
        <TableHeader>
          <span>환경</span>
          <span>브랜치</span>
          <span>자동 재배포</span>
          <span>CI 기다리기</span>
          <span>작업</span>
        </TableHeader>
        {(draft?.environments ?? []).map((env) => (
          <EnvSettingsRow key={env.name}>
            <span>{env.name}</span>
            <span>
              {editingEnvironment === env.name ? (
                <Field>
                  브랜치
                  <input
                    aria-label={`${env.name} 브랜치`}
                    value={branchDraft}
                    onChange={event => setBranchDraft(event.currentTarget.value)}
                  />
                </Field>
              ) : env.branch}
            </span>
            <span>{editingEnvironment === env.name
              ? <Switch label="" ariaLabel={`${env.name} 자동 재배포`} checked={env.autoDeploy} disabled={!canManage} onChange={autoDeploy => updateDraftEnvironment(env.name, { autoDeploy })} />
              : env.autoDeploy ? "켜짐" : "꺼짐"}</span>
            <span>{editingEnvironment === env.name
              ? <Switch label="" ariaLabel={`${env.name} CI 기다리기`} checked={env.waitForCi} disabled={!canManage} onChange={waitForCi => updateDraftEnvironment(env.name, { waitForCi })} />
              : env.waitForCi ? "켜짐" : "꺼짐"}</span>
            <span>
              <Button
                variant="ghost"
                icon={<Octicon name={editingEnvironment === env.name ? "check" : "pencil"} size={16} />}
                disabled={!canManage}
                onClick={() => {
                  if (editingEnvironment === env.name) {
                    const branch = branchDraft.trim();
                    if (!branch) {
                      setNotice("배포 브랜치를 입력해 주세요.");
                      return;
                    }
                    updateDraftEnvironment(env.name, { branch });
                    setEditingEnvironment(undefined);
                    setEditingEnvironmentSnapshot(undefined);
                  } else {
                    setNotice("");
                    setEditingEnvironment(env.name);
                    setEditingEnvironmentSnapshot(structuredClone(env));
                    setBranchDraft(env.branch);
                  }
                }}
              >
                {editingEnvironment === env.name ? "저장" : "편집"}
              </Button>
              {editingEnvironment === env.name && <Button
                variant="ghost"
                onClick={() => {
                  const snapshot = editingEnvironmentSnapshot;
                  if (snapshot) setDraft(current => current ? {
                    ...current,
                    environments: current.environments.map(environment => environment.name === snapshot.name ? snapshot : environment),
                  } : current);
                  setEditingEnvironment(undefined);
                  setEditingEnvironmentSnapshot(undefined);
                }}
              >취소</Button>}
            </span>
          </EnvSettingsRow>
        ))}
      </Table>
      <SummaryHelp>
        환경은 3개까지 만들 수 있습니다. CI 기다리기를 켜면 GitHub 검사를
        통과한 커밋만 배포합니다.
      </SummaryHelp>
    </Card>
  );
}

type PreviewSettingsCardProps = {
  draft: AppDraft;
  canManage: boolean;
  setDraft: SetState<AppDraft>;
  setNotice: SetState<string>;
};

export function PreviewSettingsCard({ draft, canManage, setDraft, setNotice }: PreviewSettingsCardProps) {
  return (
    <Card>
      <CardTitle>PR 미리보기</CardTitle>
      <Toggle>
        <span>
          PR마다 미리보기 환경 만들기
          <small>
            저장소에 PR이 열리면 기준 환경 설정으로 미리보기를 만듭니다.
          </small>
        </span>
        <Switch
          label=""
          ariaLabel="PR마다 미리보기 환경 만들기"
          disabled={!canManage}
          checked={draft?.services[0]?.prPreviews ?? false}
          onChange={(checked) => {
            setDraft(current => current ? {
              ...current,
              services: current.services.map(service => ({ ...service, prPreviews: checked })),
            } : current);
            setNotice("");
          }}
        />
      </Toggle>
      <SelectField
        label="기준 환경"
        disabled={!canManage}
        value={draft?.services[0]?.previewEnvironment ?? "production"}
        options={(draft?.environments ?? []).map(env => ({ value: env.name, label: env.name }))}
        onChange={(value) => {
          setDraft(current => current ? {
            ...current,
            services: current.services.map(service => ({ ...service, previewEnvironment: value })),
          } : current);
          setNotice("");
        }}
      />
      <Toggle>
        <span>
          봇이 연 PR도 미리보기
          <small>봇이 연 PR은 기본으로 미리보기를 만들지 않습니다.</small>
        </span>
        <Switch
          label=""
          ariaLabel="봇이 연 PR 미리보기"
          disabled={!canManage}
          checked={draft?.services[0]?.previewBots ?? false}
          onChange={(checked) => {
            setDraft(current => current ? {
              ...current,
              services: current.services.map(service => ({ ...service, previewBots: checked })),
            } : current);
            setNotice("");
          }}
        />
      </Toggle>
      <SummaryHelp>
        미리보기는 동시에 2개까지 열리고 7일 뒤 정리됩니다. 배포 권한이 없는
        사람의 PR은 미리보기를 열지 않습니다.
      </SummaryHelp>
    </Card>
  );
}

type UsagePeriodCardProps = {
  app: DemoManagedApp;
  extendUsage: () => void;
};

export function UsagePeriodCard({ app, extendUsage }: UsagePeriodCardProps) {
  const now = useAppClock();
  return (
    <Card>
      <ServicesHeading>
        <CardTitle>사용 기간</CardTitle>
        <Button variant="secondary" icon={<Octicon name="calendar" size={16} />} onClick={extendUsage}>
          사용 기간 연장
        </Button>
      </ServicesHeading>
      <InfoRow>
        <Octicon name="calendar" size={16} />
        <InfoText>
          <span>만료</span>
          <strong>{app.expiresAt}</strong>
          <small>연장하면 {app.expiresAt === "10월 6일 14:00" ? "10월 20일 14:00" : formatDemoAppDate(getExtendedAppExpiry(app, now))}까지 쓸 수 있습니다. 연결한 Database도 앱보다 먼저 끝나지 않게 함께 연장됩니다.</small>
        </InfoText>
      </InfoRow>
    </Card>
  );
}

type DeleteAppCardProps = {
  app: DemoManagedApp;
  canManage: boolean;
  setDeleteName: SetState<string | undefined>;
};

export function DeleteAppCard({ app, canManage, setDeleteName }: DeleteAppCardProps) {
  return (
    <Card>
      <ServicesHeading>
        <CardTitle>앱 삭제</CardTitle>
        <Button variant="danger" icon={<Octicon name="trashcan" size={16} />} disabled={!canManage} onClick={() => setDeleteName("")}>
          앱 삭제
        </Button>
      </ServicesHeading>
      <InfoRow>
        <Octicon name="alert" size={16} />
        <InfoText>
          <span>삭제하면</span>
          <strong>서비스 {app.services.length}개 · 환경 {app.environments.length}개 · 배포 기록과 변수가 지워집니다</strong>
          <small>연결한 Database는 남습니다. 삭제할 때 앱 이름을 입력해 확인합니다.</small>
        </InfoText>
      </InfoRow>
    </Card>
  );
}
