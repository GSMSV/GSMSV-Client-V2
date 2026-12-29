import type { DemoVmCreateFailure } from '../../../entities/home';
import { Button } from '../../../shared/ui/controls';
import { Octicon } from '../../../shared/ui/icons';
import { Description as CardDescription } from '../../../shared/ui/typography';
import { FailureActions, FailureCard, FailureTitle } from './styles';

interface VmCreateFailureCardProps {
  vmCreateFailure: DemoVmCreateFailure;
  vmCreateFailureError: string;
  dismissVmCreateFailure: () => Promise<void>;
  editFailedVmCreate: (failure: DemoVmCreateFailure) => Promise<void>;
  retryFailedVmCreate: (failure: DemoVmCreateFailure) => Promise<void>;
}

/** 자원 부족으로 실패한 VM 생성 요청을 알리고 닫기·수정·재시도를 고르게 한다. */
export function VmCreateFailureCard({ vmCreateFailure, vmCreateFailureError, dismissVmCreateFailure, editFailedVmCreate, retryFailedVmCreate }: VmCreateFailureCardProps) {
  return <FailureCard role="alert" aria-labelledby="home-vm-create-failure-title">
    <FailureTitle id="home-vm-create-failure-title"><Octicon name="alert" size={24} aria-hidden="true" />VM을 만들지 못했습니다</FailureTitle>
    <CardDescription>사용 가능한 자원이 부족합니다. 잠시 후 다시 시도하거나 설정을 바꿔 주세요.</CardDescription>
    <CardDescription>· {vmCreateFailure.name} · {vmCreateFailure.cpu} vCPU · RAM {vmCreateFailure.memory} GB · SSD {vmCreateFailure.disk} GB</CardDescription>
    <CardDescription>· 이름과 사용 목적은 그대로 보관했습니다.</CardDescription>
    {vmCreateFailureError && <CardDescription role="status">{vmCreateFailureError}</CardDescription>}
    <FailureActions>
      <Button variant="ghost" icon={<Octicon name="x" size={16} />} onClick={() => void dismissVmCreateFailure()}>닫기</Button>
      <Button variant="secondary" icon={<Octicon name="pencil" size={16} />} onClick={() => void editFailedVmCreate(vmCreateFailure)}>설정 수정</Button>
      <Button variant="primary" icon={<Octicon name="sync" size={16} />} onClick={() => void retryFailedVmCreate(vmCreateFailure)}>같은 설정으로 재시도</Button>
    </FailureActions>
  </FailureCard>;
}
