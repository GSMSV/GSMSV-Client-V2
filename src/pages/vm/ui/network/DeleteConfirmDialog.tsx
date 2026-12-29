import type { Dispatch, SetStateAction } from 'react';
import { Button } from '../../../../shared/ui/controls';
import { Octicon } from '../../../../shared/ui/icons';
import { portLabel, ruleActionLabel, type ConfirmTarget } from '../../model/network/networkModel';
import { DialogActions, DialogCopy, InlineError } from './styles';

type DeleteConfirmDialogBodyProps = {
  confirmTarget: NonNullable<ConfirmTarget>;
  internalIp: string | undefined;
  firewallEnabled: boolean;
  error: string;
  submitting: boolean;
  setConfirmTarget: Dispatch<SetStateAction<ConfirmTarget>>;
  confirmDelete: () => Promise<void>;
};

/** 포트·방화벽 규칙·Domain 삭제 확인 대화상자 본문 */
export function DeleteConfirmDialogBody({ confirmTarget, internalIp, firewallEnabled, error, submitting, setConfirmTarget, confirmDelete }: DeleteConfirmDialogBodyProps) {
  return <>
    <DialogCopy>
      {confirmTarget.kind === 'port'
        ? confirmTarget.value.kind === 'ssh'
          ? `SSH 포트를 지우면 VM에 SSH로 접속할 수 없습니다. 접속 중인 작업을 확인해 주세요.\n· 내부 ${confirmTarget.value.internal_port} → 외부 ${confirmTarget.value.external_port} / ${confirmTarget.value.protocol.toUpperCase()}\n· SSH 접속 주소와 명령어를 더 이상 사용할 수 없습니다.\n· 다시 접속하려면 기본 포트를 복원해야 합니다.`
          : `${portLabel(confirmTarget.value)} 포트포워딩을 삭제합니다.`
        : confirmTarget.kind === 'rule'
          ? `${confirmTarget.value.protocol.toUpperCase()}${confirmTarget.value.dport ? ` ${confirmTarget.value.dport}` : ''} ${confirmTarget.value.direction === 'in' ? '수신' : '송신'} ${ruleActionLabel(confirmTarget.value.action)} 규칙이 삭제됩니다. 다른 규칙은 목록을 새로 불러온 후 삭제할 수 있습니다.\n· 출발지 ${confirmTarget.value.source ?? '0.0.0.0/0'} → 목적지 ${internalIp ?? 'VM 내부 IP'}\n· ${firewallEnabled ? '마지막 규칙을 삭제해도 방화벽은 켜진 상태로 남습니다.' : '방화벽은 꺼진 상태 그대로입니다.'}`
          : confirmTarget.value.sync_status === 'failed'
            ? `Domain 정보는 저장됐지만 연결 설정을 완료하지 못했습니다. 삭제하면 이 Domain 연결 정보가 제거됩니다. 다시 사용하려면 Domain을 새로 추가해 주세요.\n· ${confirmTarget.value.url.replace(/^https:\/\//, '')} → 내부 ${confirmTarget.value.internal_port}\n· Domain을 삭제하면 이 주소와 VM의 연결이 제거됩니다.`
            : `${confirmTarget.value.url} Domain 연결을 삭제합니다.`}
    </DialogCopy>
    {error && <InlineError role="alert">{error}</InlineError>}
    <DialogActions>
      <Button variant="secondary" icon={<Octicon name="x" size={16} />} onClick={() => setConfirmTarget(null)}>
        {confirmTarget.kind === 'domain' && confirmTarget.value.sync_status === 'failed' ? '닫기' : '취소'}
      </Button>
      <Button variant="danger" icon={<Octicon name="trashcan" size={16} />} disabled={submitting} onClick={() => void confirmDelete()}>
        {submitting ? '삭제 중…' : confirmTarget.kind === 'domain' && confirmTarget.value.sync_status === 'failed' ? 'Domain 삭제' : confirmTarget.kind === 'rule' ? '규칙 삭제' : confirmTarget.kind === 'port' && confirmTarget.value.kind === 'ssh' ? 'SSH 포트 삭제' : '삭제'}
      </Button>
    </DialogActions>
  </>;
}
