import { Button } from '../../../shared/ui/controls';
import { ModalSurface } from '../../../shared/ui/feedback';
import { Octicon } from '../../../shared/ui/icons';
import { formatGraduationDate, type CancelDialogState, type GraduationNotice } from '../model/homeModel';
import { GraduationCount, WorkDialog, WorkDialogActions, WorkDialogTitle } from './styles';

interface GraduationNoticeDialogProps {
  graduationNotice: GraduationNotice;
  closeGraduationNotice: (openDocs: boolean) => Promise<void>;
}

/** 졸업일이 가까울 때 자료를 미리 옮기라고 안내하는 대화상자. */
export function GraduationNoticeDialog({ graduationNotice, closeGraduationNotice }: GraduationNoticeDialogProps) {
  return <ModalSurface labelledBy="home-graduation-title" onDismiss={() => void closeGraduationNotice(false)}>
    <WorkDialog>
      <WorkDialogTitle id="home-graduation-title"><Octicon name="alert" size={24} aria-hidden="true" />졸업 전에 자료를 옮겨주세요</WorkDialogTitle>
      <p>{formatGraduationDate(graduationNotice.date)} 졸업 후에는 GSM SV에 로그인할 수 없습니다.<br />필요한 코드와 데이터를 미리 옮기세요.</p>
      <p>· 개인 VM <GraduationCount>{graduationNotice.vmCount}개</GraduationCount> · 함수 <GraduationCount>{graduationNotice.functionCount}개</GraduationCount></p>
      <p>· 졸업 처리 3일 뒤 삭제됩니다.</p>
      <WorkDialogActions><Button variant="secondary" icon={<Octicon name="book" size={16} />} onClick={() => void closeGraduationNotice(true)}>Docs 보기</Button></WorkDialogActions>
    </WorkDialog>
  </ModalSurface>;
}

interface VmCancelDialogProps {
  cancelDialog: CancelDialogState;
  cancelError: string;
  onClose: () => void;
  cancelQueuedVm: (vmId: string) => Promise<void>;
}

/** 대기 중인 VM 생성 요청 취소를 확인하거나, 이미 생성이 시작됐음을 알리는 대화상자. */
export function VmCancelDialog({ cancelDialog, cancelError, onClose, cancelQueuedVm }: VmCancelDialogProps) {
  return <ModalSurface labelledBy="home-vm-cancel-title" onDismiss={() => onClose()}>
    <WorkDialog>
      <WorkDialogTitle id="home-vm-cancel-title">
        <Octicon name={cancelDialog.phase === 'confirm' ? 'x' : 'clock'} size={24} aria-hidden="true" />
        {cancelDialog.phase === 'confirm' ? '생성을 취소하시겠습니까?' : '생성이 이미 시작됐습니다'}
      </WorkDialogTitle>
      {cancelDialog.phase === 'confirm' ? <>
        <p>{cancelDialog.name} 생성 요청을 취소합니다. 입력한 이름과 사용 목적은 사라지고, 할당량이 바로 돌아옵니다.</p>
        {cancelError && <p role="alert">{cancelError}</p>}
        <WorkDialogActions>
          <Button variant="secondary" onClick={() => onClose()}>닫기</Button>
          <Button variant="danger" onClick={() => void cancelQueuedVm(cancelDialog.id)}>생성 취소</Button>
        </WorkDialogActions>
      </> : <>
        <p>지금은 취소할 수 없습니다. 생성이 끝난 뒤 VM을 삭제할 수 있습니다.</p>
        <WorkDialogActions><Button variant="primary" onClick={() => onClose()}>확인</Button></WorkDialogActions>
      </>}
    </WorkDialog>
  </ModalSurface>;
}
