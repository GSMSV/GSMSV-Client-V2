import type { Loadable } from '../../../../shared/lib';
import type { Dispatch, FormEvent, SetStateAction } from 'react';
import type { NetworkProtocol } from '../../../../entities/vm';
import { Button } from '../../../../shared/ui/controls';
import { Octicon } from '../../../../shared/ui/icons';
import type { PortFormState, PortList } from '../../model/network/networkModel';
import {
  DialogActions,
  DialogCopy,
  FieldGroup,
  FieldHint,
  Form,
  InlineError,
  Input,
  Segment,
  Segmented,
} from './styles';

type PortAddDialogBodyProps = {
  ports: Loadable<PortList>;
  portForm: PortFormState;
  setPortForm: Dispatch<SetStateAction<PortFormState>>;
  error: string;
  submitting: boolean;
  submitPort: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  finishAction: () => void;
};

/** "외부 접속 포트 추가" 대화상자 본문 */
export function PortAddDialogBody({ ports, portForm, setPortForm, error, submitting, submitPort, finishAction }: PortAddDialogBodyProps) {
  return <>
    <DialogCopy>외부 포트는 30000–39999 중 사용 가능한 번호가 자동 배정됩니다.</DialogCopy>
    {ports.value && <DialogCopy>· 현재 {ports.value.items.length}/{ports.value.limits.custom}개 사용 중</DialogCopy>}
    <Form noValidate onSubmit={event => void submitPort(event)}>
      <FieldGroup>내부 포트<Input type="number" min="1" max="65535" required value={portForm.internalPort} onChange={event => setPortForm(current => ({ ...current, internalPort: event.target.value }))} placeholder="예: 8080" /><FieldHint>1–65535</FieldHint></FieldGroup>
      <FieldGroup>프로토콜<Segmented aria-label="프로토콜">{(['tcp', 'udp'] as const).map(value => <Segment key={value} type="button" $active={portForm.protocol === value} aria-pressed={portForm.protocol === value} onClick={() => setPortForm(current => ({ ...current, protocol: value as NetworkProtocol }))}>{value.toUpperCase()}</Segment>)}</Segmented></FieldGroup>
      <FieldGroup>출발지<Input value={portForm.allowedSource} onChange={event => setPortForm(current => ({ ...current, allowedSource: event.target.value }))} placeholder="IP 또는 CIDR" /><FieldHint>IP 또는 CIDR · 미입력 시 모든 출발지</FieldHint></FieldGroup>
      <FieldGroup>설명<Input value={portForm.description} onChange={event => setPortForm(current => ({ ...current, description: event.target.value }))} placeholder="접속 목적" /></FieldGroup>
      {error && <InlineError role="alert">{error}</InlineError>}
      <DialogActions><Button variant="secondary" icon={<Octicon name="x" size={16} />} onClick={finishAction}>취소</Button><Button type="submit" variant="primary" icon={<Octicon name="plus" size={16} />} disabled={submitting}>{submitting ? '추가 중…' : '포트 추가'}</Button></DialogActions>
    </Form>
  </>;
}

type RestoreDefaultsDialogBodyProps = {
  error: string;
  submitting: boolean;
  restoreDefaults: () => Promise<void>;
  finishAction: () => void;
};

/** "기본 포트를 복원할까요?" 대화상자 본문 */
export function RestoreDefaultsDialogBody({ error, submitting, restoreDefaults, finishAction }: RestoreDefaultsDialogBodyProps) {
  return <>
    <DialogCopy>SSH, HTTP, SVC 기본 포트 중 빠진 항목만 다시 추가합니다.</DialogCopy>
    {error && <InlineError role="alert">{error}</InlineError>}
    <DialogActions><Button variant="secondary" icon={<Octicon name="x" size={16} />} onClick={finishAction}>취소</Button><Button variant="primary" icon={<Octicon name="history" size={16} />} disabled={submitting} onClick={() => void restoreDefaults()}>{submitting ? '복원 중…' : '기본 포트 복원'}</Button></DialogActions>
  </>;
}
