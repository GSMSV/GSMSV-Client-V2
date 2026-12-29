import type { DemoManagedService } from "../../../../entities/app";
import { Octicon } from "../../../../shared/ui/icons";
import { CodeLines } from "./CodeLines";
import { Card, CardTitle, Help, StateBanner } from "./styles";

type LogsTabProps = {
  service: DemoManagedService;
  logsPaused: boolean;
};

export function LogsTab({ service, logsPaused }: LogsTabProps) {
  return (
    <>
      <StateBanner
        tone="neutral"
        icon={<Octicon name="history" size={20} />}
        title="최근 3일 또는 50 MB까지 보관합니다"
        description="비밀 변수 값은 가려서 보여 줍니다. 요청마다 남는 HTTP 접근 기록은 따로 없습니다."
      />
      <Card>
        <CardTitle>
          <Octicon name="terminal" size={16} />
          {service.environment} · {service.name} · {logsPaused ? "일시 정지됨" : "실시간"}
        </CardTitle>
        <CodeLines
          numbered
          lines={[
            "11:02:14  Server listening on port 3000",
            "11:02:15  Connected to welcome-db",
            "11:05:41  Using MAIL_API_KEY ••••••••",
            "11:05:42  Contact mail sent",
            "11:12:03  warn  Slow query 1.2s",
            "11:22:03  GSMSV  요청이 없어 잠들었어요",
            "11:31:40  GSMSV  요청이 와서 깨어났어요",
            "11:31:41  Server listening on port 3000",
            ...(service.restartReason === "limit" ? [`GSMSV  ${service.name}이 10번 넘게 다시 시작해서 멈췄습니다`] : []),
            ...(service.restartReason === "variables" ? [`GSMSV  변수를 저장해 ${service.name}이 다시 시작했습니다`] : []),
            ...(service.restartReason === "database" ? [`GSMSV  ${service.databaseId} 비밀번호가 바뀌어 다시 시작했습니다`] : []),
          ]}
        />
        <Help>
          서비스가 출력한 내용만 남습니다. 3일이 지나거나 50 MB를 넘으면
          오래된 로그부터 지워집니다.
        </Help>
      </Card>
    </>
  );
}
