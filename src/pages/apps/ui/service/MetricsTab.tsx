import type { DemoManagedService, getDemoAppQuota } from "../../../../entities/app";
import { Button } from "../../../../shared/ui/controls";
import { Octicon } from "../../../../shared/ui/icons";
import { MiniPlot } from "./MiniPlot";
import { BigValue, CardTitle, Grid, Help, Metric, StateBanner } from "./styles";

type MetricsTabProps = {
  service: DemoManagedService;
  memoryRestart: boolean;
  quota: ReturnType<typeof getDemoAppQuota> | null;
  onOpenSettings: () => void;
  onOpenAppSettings: () => void;
};

export function MetricsTab({ service, memoryRestart, quota, onOpenSettings, onOpenAppSettings }: MetricsTabProps) {
  return (
    <>
      {memoryRestart && <StateBanner
        tone="warning"
        icon={<Octicon name="alert" size={20} />}
        title="메모리 상한에 닿아 다시 시작했습니다"
        description="11월 2일 09:40에 512 MB를 넘어 강제로 종료한 뒤 다시 시작했습니다. 메모리를 늘리거나 코드를 확인해 주세요."
        action={<Button variant="secondary" icon={<Octicon name="gear" size={16} />} onClick={onOpenSettings}>설정 열기</Button>}
      />}
      {quota?.freeMemory === 0 && <StateBanner
        tone="warning"
        icon={<Octicon name="cpu" size={20} />}
        title="메모리 할당량을 모두 썼습니다"
        description="PR 미리보기 환경도 할당량에 들어갑니다. 쓰지 않는 환경을 정리하거나 메모리를 줄여 주세요."
        action={<Button variant="secondary" icon={<Octicon name="gear" size={16} />} onClick={onOpenAppSettings}>앱 설정</Button>}
      />}
      <Grid>
        <Metric>
          <CardTitle>메모리</CardTitle>
          <BigValue>
            {Math.min(service.memoryMb, 418)}<sup>MB</sup>
          </BigValue>
          <MiniPlot kind="memory" restart={memoryRestart} />
          <Help>
            최근 24시간 · 최대 {Math.min(service.memoryMb, 512)} MB · 할당 {service.memoryMb} MB
            {memoryRestart && " · 빨간 선은 09:40 다시 시작"}
          </Help>
        </Metric>
        <Metric>
          <CardTitle>CPU</CardTitle>
          <BigValue>
            12<sup>%</sup>
          </BigValue>
          <MiniPlot kind="cpu" />
          <Help>최근 24시간 · 최대 64% · 할당 {service.cpu} vCPU</Help>
        </Metric>
      </Grid>
    </>
  );
}
