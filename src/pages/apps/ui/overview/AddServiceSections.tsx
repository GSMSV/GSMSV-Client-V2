import type { getDemoAppQuota } from "../../../../entities/app";
import { Card, CardTitle, Field, Subtitle } from "./styles";
import type { SetState } from "../../model/overview/types";

export type DemoServiceType = "웹" | "워커" | "크론";

type ServiceBasicsCardProps = {
  type: DemoServiceType;
  name: string;
  setType: SetState<DemoServiceType>;
  setName: SetState<string>;
};

export function ServiceBasicsCard({ type, name, setType, setName }: ServiceBasicsCardProps) {
  return (
    <Card>
      <CardTitle>서비스</CardTitle>
      <Field>
        서비스 유형
        <select
          value={type}
          onChange={(event) =>
            setType(event.currentTarget.value as "웹" | "워커" | "크론")
          }
        >
          <option>웹</option>
          <option>워커</option>
          <option>크론</option>
        </select>
      </Field>
      <Field>
        서비스 이름
        <input
          value={name}
          onChange={(event) => setName(event.currentTarget.value)}
          placeholder="예: api"
        />
      </Field>
      <Subtitle>앱 안에서 서비스를 구분하는 이름입니다.</Subtitle>
    </Card>
  );
}

type ServiceAddressCardProps = {
  appName: string;
  subdomain: string;
  setSubdomain: SetState<string>;
};

export function ServiceAddressCard({ appName, subdomain, setSubdomain }: ServiceAddressCardProps) {
  return (
    <Card>
      <CardTitle>주소</CardTitle>
      <Field>
        서브도메인
        <input
          value={subdomain}
          onChange={(event) => setSubdomain(event.currentTarget.value)}
          placeholder={appName}
        />
      </Field>
      <Subtitle>
        production 주소는 https://{subdomain || appName}.gsmsv.app입니다.
      </Subtitle>
    </Card>
  );
}

type ServiceResourcesCardProps = {
  quota: ReturnType<typeof getDemoAppQuota>;
  memoryMb: number;
  cpu: number;
  setMemoryMb: SetState<number>;
  setCpu: SetState<number>;
};

export function ServiceResourcesCard({ quota, memoryMb, cpu, setMemoryMb, setCpu }: ServiceResourcesCardProps) {
  return (
    <Card>
      <CardTitle>자원</CardTitle>
      <Subtitle>메모리 할당량 {quota.usedMemory} MB / 2 GB 사용 중 · 남은 할당량 {quota.freeMemory} MB</Subtitle>
      <Field>
        메모리
        <select value={memoryMb} onChange={event => setMemoryMb(Number(event.currentTarget.value))}>
          <option value={512}>512 MB</option>
          <option value={256}>256 MB</option>
          <option value={1024}>1 GB</option>
        </select>
      </Field>
      <Field>
        CPU
        <select value={cpu} onChange={event => setCpu(Number(event.currentTarget.value))}>
          <option value={0.5}>0.5 vCPU</option>
          <option value={0.25}>0.25 vCPU</option>
          <option value={1}>1 vCPU</option>
        </select>
      </Field>
      <Subtitle>
        컨테이너 안 파일은 재시작하면 사라집니다. 남길 데이터는 Database에
        저장하세요.
      </Subtitle>
    </Card>
  );
}
