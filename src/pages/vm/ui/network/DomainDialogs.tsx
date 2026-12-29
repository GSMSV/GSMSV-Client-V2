import type { Loadable } from '../../../../shared/lib';
import type { Dispatch, FormEvent, SetStateAction } from 'react';
import type { Domain } from '../../../../entities/vm';
import { Button } from '../../../../shared/ui/controls';
import { Octicon } from '../../../../shared/ui/icons';
import type { ConfirmTarget, DomainFormState, DomainList } from '../../model/network/networkModel';
import { DialogActions, DialogCopy, FieldGroup, FieldHint, Form, InlineError, Input } from './styles';

type DomainAddDialogBodyProps = {
  domains: Loadable<DomainList>;
  domainForm: DomainFormState;
  setDomainForm: Dispatch<SetStateAction<DomainFormState>>;
  error: string;
  submitting: boolean;
  submitDomain: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  finishAction: () => void;
};

/** "HTTPS Domain 추가" 대화상자 본문 */
export function DomainAddDialogBody({ domains, domainForm, setDomainForm, error, submitting, submitDomain, finishAction }: DomainAddDialogBodyProps) {
  return <>
    <DialogCopy>인증서가 자동 적용됩니다. VM 하나에 Domain {domains.value?.limits.per_vm ?? 2}개까지 연결할 수 있습니다.</DialogCopy>
    <DialogCopy>· {domainForm.subdomain.trim() || 'subdomain'}.https.gsmsv.site{'\n'}· admin·api·www·status·app·mail·ftp·gsmsv는 사용할 수 없습니다.</DialogCopy>
    <Form noValidate onSubmit={event => void submitDomain(event)}>
      <FieldGroup>Subdomain<Input required maxLength={63} value={domainForm.subdomain} onChange={event => setDomainForm(current => ({ ...current, subdomain: event.target.value }))} placeholder="예: portfolio-preview" /><FieldHint>영문 소문자·숫자·하이픈 1–63자</FieldHint></FieldGroup>
      <FieldGroup>내부 포트<Input type="number" required min="1" max="65535" value={domainForm.internalPort} onChange={event => setDomainForm(current => ({ ...current, internalPort: event.target.value }))} placeholder="예: 3000" /><FieldHint>서비스가 실행 중인 내부 포트</FieldHint></FieldGroup>
      {error && <InlineError role="alert">{error}</InlineError>}
      <DialogActions><Button variant="secondary" icon={<Octicon name="x" size={16} />} onClick={finishAction}>취소</Button><Button type="submit" variant="primary" icon={<Octicon name="plus" size={16} />} disabled={submitting}>{submitting ? '연결 중…' : 'Domain 추가'}</Button></DialogActions>
    </Form>
  </>;
}

type DomainDetailsDialogBodyProps = {
  domainDetails: Domain;
  error: string;
  readOnly: boolean;
  submitting: boolean;
  setDomainDetailsId: Dispatch<SetStateAction<string | undefined>>;
  setConfirmTarget: Dispatch<SetStateAction<ConfirmTarget>>;
  retryDomain: (domain: Domain) => Promise<void>;
};

/** 동기화 중이거나 실패한 Domain의 연결 상태 대화상자 본문 */
export function DomainDetailsDialogBody({ domainDetails, error, readOnly, submitting, setDomainDetailsId, setConfirmTarget, retryDomain }: DomainDetailsDialogBodyProps) {
  return <>
    {domainDetails.sync_status === 'pending'
      ? <DialogCopy>· {domainDetails.url.replace(/^https:\/\//, '')} → 내부 {domainDetails.internal_port}{'\n'}· 5분마다 자동으로 다시 연결합니다. 3번 모두 실패하면 원인을 알려드립니다.</DialogCopy>
      : <>
        <DialogCopy>내부 {domainDetails.internal_port} 포트가 응답하지 않습니다. VM에서 서비스가 {domainDetails.internal_port} 포트로 실행 중인지 확인하세요.</DialogCopy>
        <DialogCopy>· 자동 재시도 3회 실패</DialogCopy>
      </>}
    {error && <InlineError role="alert">{error}</InlineError>}
    <DialogActions>
      {domainDetails.sync_status === 'failed' ? <>
        <Button variant="secondary" disabled={readOnly} icon={<Octicon name="trashcan" size={16} />} onClick={() => { setDomainDetailsId(undefined); setConfirmTarget({ kind: 'domain', value: domainDetails }); }}>Domain 삭제</Button>
        <Button variant="primary" disabled={readOnly || submitting} icon={<Octicon name="sync" size={16} />} onClick={() => void retryDomain(domainDetails)}>다시 연결</Button>
      </> : <Button variant="secondary" onClick={() => setDomainDetailsId(undefined)}>닫기</Button>}
    </DialogActions>
  </>;
}
