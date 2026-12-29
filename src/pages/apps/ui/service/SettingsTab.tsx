import type { DemoManagedService, getDemoAppQuota } from "../../../../entities/app";
import { SliderField, Switch, TextField } from "../../../../shared/ui/controls";
import { Octicon } from "../../../../shared/ui/icons";
import { CodeLines } from "./CodeLines";
import { Card, CardHeader, CardTitle, Help, StateBanner, ToggleRow, ToggleText } from "./styles";
import type { SetState } from "../../model/service/types";

const formatGb = (mb: number) => new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 1 }).format(mb / 1024);

type SettingsTabProps = {
  service: DemoManagedService;
  canManage: boolean;
  expired: boolean;
  quota: ReturnType<typeof getDemoAppQuota> | null;
  settingsDraft: Partial<DemoManagedService>;
  setSettingsDraft: SetState<Partial<DemoManagedService>>;
};

export function SettingsTab({ service, canManage, expired, quota, settingsDraft, setSettingsDraft }: SettingsTabProps) {
  return (
    <>
      {service.configFile && <StateBanner
        tone="warning"
        icon={<Octicon name="file-code" size={20} />}
        title="설정 파일에서 무시한 칸이 있습니다"
        description="메모리·변수는 설정 파일로 바꿀 수 없어서 무시했습니다. 이 화면에서 바꿔 주세요."
      />}
      <Card>
        <CardTitle>실행</CardTitle>
        <TextField
          label="시작 명령"
          disabled={!canManage || expired || service.configFile}
          value={settingsDraft.startCommand ?? service.startCommand}
          hint={service.configFile ? "설정 파일이 덮어씀 · 바꾸려면 저장소의 {설정 파일}을 고쳐 주세요." : undefined}
          onChange={event => {
            const startCommand = event.currentTarget.value;
            setSettingsDraft(current => ({ ...current, startCommand }));
          }}
        />
        <TextField
          label="상태 확인 경로"
          disabled={!canManage || expired}
          value={settingsDraft.path ?? service.path}
          hint="새 배포가 이 경로에서 200을 돌려줘야 바꿉니다. 300초 안에 응답하지 않으면 실패로 남습니다."
          onChange={event => {
            const path = event.currentTarget.value;
            setSettingsDraft(current => ({ ...current, path }));
          }}
        />
        <TextField
          label="배포 전 명령"
          disabled={!canManage || expired}
          value={settingsDraft.preDeployCommand ?? service.preDeployCommand}
          hint="새 배포로 바꾸기 전에 한 번 실행합니다. 기본 10분, 최대 30분까지 기다립니다."
          onChange={event => {
            const preDeployCommand = event.currentTarget.value;
            setSettingsDraft(current => ({ ...current, preDeployCommand }));
          }}
        />
        <TextField
          label="감시 경로"
          disabled={!canManage || expired}
          value={settingsDraft.watchPaths ?? service.watchPaths}
          hint="이 경로의 파일이 바뀐 push만 배포합니다. 비워 두면 모든 push를 배포합니다."
          onChange={event => {
            const watchPaths = event.currentTarget.value;
            setSettingsDraft(current => ({ ...current, watchPaths }));
          }}
        />
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>자원</CardTitle>
          <Help>메모리 할당량 {formatGb(quota?.usedMemory ?? 0)}/2 GB 사용 중 · 남은 할당량 {formatGb(quota?.freeMemory ?? 0)} GB</Help>
        </CardHeader>
        <SliderField
          label="메모리"
          disabled={!canManage || expired}
          value={settingsDraft.memoryMb ?? service.memoryMb}
          min={256}
          max={1024}
          step={128}
          minLabel="최소 256 MB"
          maxLabel="최대 1 GB"
          valueLabel={
            (settingsDraft.memoryMb ?? service.memoryMb) >= 1024
              ? "1 GB"
              : `${settingsDraft.memoryMb ?? service.memoryMb} MB`
          }
          onChange={(value) =>
            setSettingsDraft((current) => ({ ...current, memoryMb: value }))
          }
        />
        <SliderField
          label="CPU"
          disabled={!canManage || expired}
          value={settingsDraft.cpu ?? service.cpu}
          min={0.25}
          max={1}
          step={0.25}
          minLabel="최소 0.25 vCPU"
          maxLabel="최대 1 vCPU"
          valueLabel={`${settingsDraft.cpu ?? service.cpu} vCPU`}
          onChange={(value) =>
            setSettingsDraft((current) => ({ ...current, cpu: value }))
          }
        />
        <Help>
          컨테이너 안 파일은 재시작하면 사라집니다. 남길 데이터는 Database에
          저장하세요.
        </Help>
      </Card>
      <Card>
        <CardTitle>상시 실행</CardTitle>
        <ToggleRow>
          <ToggleText>
            <strong>요청이 없어도 깨어 있기</strong>
            <span>켜면 잠들지 않고 계속 실행됩니다. 상시 실행은 1개까지 켤 수 있고 지금 {quota?.alwaysOn}개 씁니다.</span>
          </ToggleText>
          <Switch
            label=""
            ariaLabel="요청이 없어도 깨어 있기"
            disabled={!canManage || expired}
            checked={settingsDraft.alwaysOn ?? service.alwaysOn}
            onChange={alwaysOn => setSettingsDraft(current => ({ ...current, alwaysOn }))}
          />
        </ToggleRow>
      </Card>
      {service.type === "크론" && <Card>
        <CardTitle>{service.name} 크론 설정</CardTitle>
        <CodeLines lines={[service.cronSchedule ?? ""]} />
        <Help>· 매일 03:00에 실행합니다. 서울 시간으로 계산합니다.<br />· 5분보다 자주 실행할 수 없고, 30분이 넘으면 강제로 끝냅니다.<br />· staging·PR 환경에서는 따로 켜야 실행됩니다.</Help>
        <ToggleRow>
          <ToggleText><strong>{service.environment}</strong></ToggleText>
          <Switch
            label=""
            ariaLabel="크론 실행"
            disabled={!canManage || expired}
            checked={settingsDraft.cronEnabled ?? service.cronEnabled ?? false}
            onChange={cronEnabled => setSettingsDraft(current => ({ ...current, cronEnabled }))}
          />
        </ToggleRow>
      </Card>}
    </>
  );
}
