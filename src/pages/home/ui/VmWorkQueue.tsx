import type { NavigateFunction } from 'react-router';
import type { DemoVm } from '../../../entities/vm';
import { Octicon } from '../../../shared/ui/icons';
import { SectionTitle } from '../../../shared/ui/typography';
import { GraduationCount, State, WorkCopy, WorkDetails, WorkPanel, WorkRow } from './styles';

interface VmWorkQueueProps {
  queuedPersonalVms: DemoVm[];
  initializingVms: string[];
  navigate: NavigateFunction;
  onRequestCancel: (vm: DemoVm) => void;
}

/** 대기·초기 설정 중인 개인 VM 생성 요청 목록. 대기 중인 요청을 누르면 취소 확인을 연다. */
export function VmWorkQueue({ queuedPersonalVms, initializingVms, navigate, onRequestCancel }: VmWorkQueueProps) {
  return <WorkPanel aria-labelledby="home-work-title">
    <SectionTitle id="home-work-title">진행 중인 작업 · <GraduationCount>{queuedPersonalVms.length}</GraduationCount></SectionTitle>
    {queuedPersonalVms.map(vm => <WorkRow key={vm.id} type="button" aria-label={vm.name + (initializingVms.includes(vm.id) ? ' 초기 설정 확인' : ' 생성 취소')} onClick={() => {
      if (initializingVms.includes(vm.id)) {
        void navigate('/vms/' + encodeURIComponent(vm.id));
        return;
      }
      onRequestCancel(vm);
    }}>
      <Octicon name="clock" size={20} aria-hidden="true" />
      <WorkCopy><strong>{vm.name}</strong><span>{initializingVms.includes(vm.id) ? '초기 설정을 진행하고 있습니다.' : '앞에 2건이 있습니다. 차례가 오면 생성을 시작합니다.'}</span></WorkCopy>
      <WorkDetails><span>{vm.cpu} vCPU · RAM {vm.memory} GB · SSD {vm.disk} GB</span><State>{initializingVms.includes(vm.id) ? '설정 중' : '대기 중'}</State></WorkDetails>
    </WorkRow>)}
  </WorkPanel>;
}
