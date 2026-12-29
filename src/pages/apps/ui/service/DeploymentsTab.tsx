import type { DemoDeployment, DemoManagedApp, DemoManagedService } from "../../../../entities/app";
import { deploymentFailureCopy, deploymentLog } from "../../model/demoServiceOperations";
import { Button } from "../../../../shared/ui/controls";
import { StatusBadge } from "../../../../shared/ui/feedback";
import { Octicon } from "../../../../shared/ui/icons";
import { CodeLines } from "./CodeLines";
import { Card, CardTitle, Help, RunningStatus, StateBanner, Table, TableHeader, TableRow } from "./styles";
import type { ServiceDialog } from "../../model/service/types";

type DeploymentsTabProps = {
  app: DemoManagedApp;
  service: DemoManagedService;
  selected: DemoDeployment | undefined;
  failure: ReturnType<typeof deploymentFailureCopy> | undefined;
  skipped: DemoDeployment | undefined;
  canManage: boolean;
  expired: boolean;
  onSelectDeployment: (id: string) => void;
  onOpenDialog: (dialog: ServiceDialog) => void;
};

export function DeploymentsTab({
  app,
  service,
  selected,
  failure,
  skipped,
  canManage,
  expired,
  onSelectDeployment,
  onOpenDialog,
}: DeploymentsTabProps) {
  const failureTone = selected?.failure === "pre-deploy" || selected?.failure === "health" ? "warning" : "danger";
  const failureIcon = selected?.failure === "timeout" ? "clock" : selected?.failure === "health" ? "pulse" : "alert";
  return (
    <>
      {failure ? (
        <StateBanner
          tone={failureTone}
          icon={<Octicon name={failureIcon} size={20} />}
          title={failure[0]}
          description={failure[1]}
          action={<Button variant="secondary" icon={<Octicon name="terminal" size={16} />} onClick={() => document.getElementById("demo-build-log")?.focus()}>빌드 로그</Button>}
        />
      ) : skipped && !canManage ? (
        <StateBanner
          tone="neutral"
          icon={<Octicon name="people" size={20} />}
          title="팀장·DevOps가 배포해야 나갑니다"
          description="내가 push한 커밋은 배포 권한이 있는 팀원이 「이 커밋 배포」를 눌러야 나갑니다."
        />
      ) : skipped && selected?.status === "skipped" ? (
        <StateBanner
          tone="neutral"
          icon={<Octicon name="shield" size={20} />}
          title="push를 건너뛰었습니다"
          description={`${skipped.author} · ${skipped.id}은 배포 권한이 없는 사람의 push라 배포하지 않았습니다.`}
          action={<Button variant="secondary" icon={<Octicon name="history" size={16} />} onClick={() => document.getElementById("demo-deployment-history")?.focus()}>배포 기록</Button>}
        />
      ) : skipped ? (
        <StateBanner
          tone="neutral"
          icon={<Octicon name="shield" size={20} />}
          title="건너뛴 push가 있습니다"
          description="배포 권한이 없는 사람의 push라 배포하지 않았습니다. 기록에서 확인한 뒤 「이 커밋 배포」로 내보낼 수 있습니다."
        />
      ) : null}
      <Card id="demo-deployment-history" tabIndex={-1}>
        <CardTitle>배포 기록 · 최근 10개</CardTitle>
        <Table>
          <TableHeader>
            <span>상태</span>
            <span>커밋</span>
            <span>누가</span>
            <span>시각</span>
            <span>작업</span>
          </TableHeader>
          {service.deployments.slice(0, 10).map((item) => (
            <TableRow
              key={item.id}
              $selected={item.id === selected?.id}
              onClick={() => onSelectDeployment(item.id)}
            >
              <span>
                {item.status === "running" ? <RunningStatus>실행 중</RunningStatus> : (
                  <StatusBadge tone={item.status === "skipped" ? "warning" : item.status === "failed" ? "danger" : "neutral"}>
                    {item.status === "skipped" ? "건너뜀" : item.status === "failed" ? "실패" : "지난 배포"}
                  </StatusBadge>
                )}
              </span>
              <span>
                {item.commitId ?? item.id} {item.commit}
              </span>
              <span>{item.author}</span>
              <span>{item.at}</span>
              <span>
                <Button
                  variant="ghost"
                  icon={<Octicon name={item.status === "skipped" ? "play" : item.status === "previous" ? "history" : "terminal"} size={16} />}
                  disabled={(item.status === "skipped" || item.status === "previous") && (!canManage || expired)}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (item.status === "skipped" || item.status === "previous") {
                      onOpenDialog({ kind: item.status === "skipped" ? "deploy" : "rollback", deployment: item });
                    } else {
                      onSelectDeployment(item.id);
                    }
                  }}
                >
                  {item.status === "skipped" ? "이 커밋 배포" : item.status === "previous" ? "되돌리기" : "빌드 로그"}
                </Button>
              </span>
            </TableRow>
          ))}
        </Table>
        <Help>되돌리기는 다시 빌드하지 않고 그 배포를 그대로 씁니다. 변수는 지금 값을 씁니다.</Help>
      </Card>
      {selected && (
        <Card id="demo-build-log" tabIndex={-1}>
          <CardTitle>
            <Octicon name="terminal" size={16} />
            선택한 배포 · {selected.commitId ?? selected.id} 빌드 로그
          </CardTitle>
          <CodeLines lines={deploymentLog(app, service, selected).split("\n")} numbered />
          <Help>
            상태 확인에 실패하면 새 배포로 바꾸지 않고 지금 배포를 계속
            씁니다.
          </Help>
        </Card>
      )}
    </>
  );
}
