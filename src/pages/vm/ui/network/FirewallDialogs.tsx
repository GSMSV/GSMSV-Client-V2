import type { Dispatch, FormEvent, SetStateAction } from 'react';
import type { FirewallProtocol } from '../../../../entities/vm';
import { Button } from '../../../../shared/ui/controls';
import { LoadingCard } from '../../../../shared/ui/feedback';
import { Octicon } from '../../../../shared/ui/icons';
import { portLabel, ruleActionLabel, type ActionKind, type Loadable, type PortList, type RuleFormState } from '../../model/network/networkModel';
import {
  BannerCaption,
  BannerText,
  DialogActions,
  DialogCopy,
  FieldGroup,
  FieldHint,
  FirewallControl,
  FirewallFoot,
  Form,
  InlineError,
  Input,
  Segment,
  Segmented,
  SwitchThumb,
  SwitchTrack,
} from './styles';

type RuleAddDialogBodyProps = {
  ruleForm: RuleFormState;
  setRuleForm: Dispatch<SetStateAction<RuleFormState>>;
  internalIp: string | undefined;
  error: string;
  submitting: boolean;
  submitRule: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  finishAction: () => void;
};

/** "방화벽 규칙 추가" 대화상자 본문 */
export function RuleAddDialogBody({ ruleForm, setRuleForm, internalIp, error, submitting, submitRule, finishAction }: RuleAddDialogBodyProps) {
  return <>
    <DialogCopy>추가하면 바로 적용됩니다. 목적지는 이 VM의 내부 IP로 고정됩니다.</DialogCopy>
    <Form noValidate onSubmit={event => void submitRule(event)}>
      <FieldGroup>동작<Segmented role="group" aria-label="규칙 동작">{(['accept', 'drop', 'reject'] as const).map(value => <Segment key={value} type="button" $active={ruleForm.action === value} aria-pressed={ruleForm.action === value} onClick={() => setRuleForm(current => ({ ...current, action: value }))}>{ruleActionLabel(value)}</Segment>)}</Segmented></FieldGroup>
      <FieldGroup>방향<Segmented role="group" aria-label="규칙 방향">{(['in', 'out'] as const).map(value => <Segment key={value} type="button" $active={ruleForm.direction === value} aria-pressed={ruleForm.direction === value} onClick={() => setRuleForm(current => ({ ...current, direction: value }))}>{value === 'in' ? '수신' : '송신'}</Segment>)}</Segmented></FieldGroup>
      <FieldGroup>프로토콜<Segmented role="group" aria-label="프로토콜">{(['tcp', 'udp', 'icmp'] as const).map(value => <Segment key={value} type="button" $active={ruleForm.protocol === value} aria-pressed={ruleForm.protocol === value} onClick={() => setRuleForm(current => ({ ...current, protocol: value as FirewallProtocol }))}>{value.toUpperCase()}</Segment>)}</Segmented></FieldGroup>
      {ruleForm.protocol !== 'icmp' && <FieldGroup>포트<Input value={ruleForm.dport} onChange={event => setRuleForm(current => ({ ...current, dport: event.target.value }))} placeholder="예: 80 또는 80:443" /><FieldHint>단일 포트 80 또는 범위 80:443</FieldHint></FieldGroup>}
      <FieldGroup>출발지<Input value={ruleForm.source} onChange={event => setRuleForm(current => ({ ...current, source: event.target.value }))} placeholder="IP 또는 CIDR" /><FieldHint>IP 또는 CIDR{internalIp ? ` · 목적지 ${internalIp}` : ''}</FieldHint></FieldGroup>
      {error && <InlineError role="alert">{error}</InlineError>}
      <DialogActions><Button variant="secondary" icon={<Octicon name="x" size={16} />} onClick={finishAction}>취소</Button><Button type="submit" variant="primary" icon={<Octicon name="plus" size={16} />} disabled={submitting}>{submitting ? '추가 중…' : '규칙 추가'}</Button></DialogActions>
    </Form>
  </>;
}

type FirewallConfirmDialogBodyProps = {
  ruleForm: RuleFormState;
  setRuleForm: Dispatch<SetStateAction<RuleFormState>>;
  demoMode: boolean;
  ports: Loadable<PortList>;
  autoAllowOpenPorts: boolean;
  setAutoAllowOpenPorts: Dispatch<SetStateAction<boolean>>;
  error: string;
  setAction: Dispatch<SetStateAction<ActionKind>>;
  confirmFirewallRule: () => Promise<void>;
};

/** "방화벽을 켜고 규칙을 추가하시겠습니까?" 대화상자 본문 */
export function FirewallConfirmDialogBody({
  ruleForm,
  setRuleForm,
  demoMode,
  ports,
  autoAllowOpenPorts,
  setAutoAllowOpenPorts,
  error,
  setAction,
  confirmFirewallRule,
}: FirewallConfirmDialogBodyProps) {
  return <>
    <DialogCopy>방화벽이 켜지면 허용하지 않은 수신 접속이 모두 막힙니다.</DialogCopy>
    <FieldGroup as="div">동작<Segmented role="group" aria-label="규칙 동작">{(['accept', 'drop', 'reject'] as const).map(value => <Segment key={value} type="button" $active={ruleForm.action === value} aria-pressed={ruleForm.action === value} onClick={() => setRuleForm(current => ({ ...current, action: value }))}>{ruleActionLabel(value)}</Segment>)}</Segmented></FieldGroup>
    {ruleForm.protocol !== 'icmp' && <FieldGroup>포트<Input value={ruleForm.dport} onChange={event => setRuleForm(current => ({ ...current, dport: event.target.value }))} placeholder="예: 80 또는 80:443" /></FieldGroup>}
    {demoMode && ports.value && ports.value.items.length > 0 && <FirewallFoot>
      <BannerText>
        <strong>지금 열린 포트 자동 허용</strong>
        <BannerCaption>{ports.value.items.map(port => `${portLabel(port).replace(' · 기본', '')} ${port.internal_port}`).join(' · ')}</BannerCaption>
      </BannerText>
      <FirewallControl type="button" $enabled={autoAllowOpenPorts} role="switch" aria-checked={autoAllowOpenPorts} aria-label="지금 열린 포트 자동 허용" onClick={() => setAutoAllowOpenPorts(value => !value)}>
        <SwitchTrack $enabled={autoAllowOpenPorts} aria-hidden="true"><SwitchThumb $enabled={autoAllowOpenPorts} /></SwitchTrack>
        {autoAllowOpenPorts ? '켜짐' : '꺼짐'}
      </FirewallControl>
    </FirewallFoot>}
    {error && <InlineError role="alert">{error}</InlineError>}
    <DialogActions>
      <Button variant="secondary" icon={<Octicon name="x" size={16} />} onClick={() => setAction('rule')}>취소</Button>
      <Button variant="primary" icon={<Octicon name="plus" size={16} />} onClick={() => void confirmFirewallRule()}>규칙 추가</Button>
    </DialogActions>
  </>;
}

type FirewallErrorDialogBodyProps = {
  error: string;
  finishAction: () => void;
  confirmFirewallRule: () => Promise<void>;
};

/** 규칙을 추가하며 방화벽을 켜지 못했을 때의 대화상자 본문 */
export function FirewallErrorDialogBody({ error, finishAction, confirmFirewallRule }: FirewallErrorDialogBodyProps) {
  return <>
    <DialogCopy>방화벽은 꺼진 상태 그대로입니다. 추가하려던 규칙은 아직 적용되지 않았습니다.</DialogCopy>
    {error && <InlineError role="alert">{error}</InlineError>}
    <DialogActions>
      <Button variant="secondary" onClick={finishAction}>나중에</Button>
      <Button variant="primary" icon={<Octicon name="sync" size={16} />} onClick={() => void confirmFirewallRule()}>다시 켜기</Button>
    </DialogActions>
  </>;
}

type FirewallDisableConfirmDialogBodyProps = {
  finishAction: () => void;
  setFirewallState: (enabled: boolean) => Promise<void>;
};

/** "방화벽을 끄시겠습니까?" 대화상자 본문 */
export function FirewallDisableConfirmDialogBody({ finishAction, setFirewallState }: FirewallDisableConfirmDialogBodyProps) {
  return <>
    <DialogCopy>모든 수신 접속이 허용됩니다. 규칙은 지워지지 않고, 다시 켜면 그대로 적용됩니다.</DialogCopy>
    <DialogActions>
      <Button variant="secondary" icon={<Octicon name="x" size={16} />} onClick={finishAction}>취소</Button>
      <Button variant="danger" icon={<Octicon name="shield" size={16} />} onClick={() => void setFirewallState(false)}>방화벽 끄기</Button>
    </DialogActions>
  </>;
}

type FirewallToggleErrorDialogBodyProps = {
  firewallAllowRuleCount: number;
  error: string;
  finishAction: () => void;
  setFirewallState: (enabled: boolean) => Promise<void>;
};

/** 스위치로 방화벽을 켜지 못했을 때의 대화상자 본문 */
export function FirewallEnableErrorDialogBody({ firewallAllowRuleCount, error, finishAction, setFirewallState }: FirewallToggleErrorDialogBodyProps) {
  return <>
    <DialogCopy>방화벽은 꺼진 상태 그대로입니다. 추가한 규칙 {firewallAllowRuleCount}개는 저장됐지만 아직 적용되지 않았습니다.</DialogCopy>
    {error && <InlineError role="alert">{error}</InlineError>}
    <DialogActions>
      <Button variant="secondary" onClick={finishAction}>나중에</Button>
      <Button variant="primary" icon={<Octicon name="sync" size={16} />} onClick={() => void setFirewallState(true)}>다시 켜기</Button>
    </DialogActions>
  </>;
}

/** "방화벽을 끄는 중입니다" 대화상자 본문 */
export function FirewallDisableLoadingDialogBody() {
  return <>
    <DialogCopy>방화벽을 끄고 있습니다. 규칙은 보관되며, 모든 수신 접속이 허용됩니다.</DialogCopy>
    <LoadingCard height={72} />
  </>;
}

/** 방화벽을 끄지 못했을 때의 대화상자 본문 */
export function FirewallDisableErrorDialogBody({ firewallAllowRuleCount, error, finishAction, setFirewallState }: FirewallToggleErrorDialogBodyProps) {
  return <>
    <DialogCopy>방화벽은 켜진 상태 그대로입니다. 허용 규칙 {firewallAllowRuleCount}개가 계속 적용됩니다.</DialogCopy>
    {error && <InlineError role="alert">{error}</InlineError>}
    <DialogActions>
      <Button variant="secondary" onClick={finishAction}>닫기</Button>
      <Button variant="primary" icon={<Octicon name="sync" size={16} />} onClick={() => void setFirewallState(false)}>다시 시도</Button>
    </DialogActions>
  </>;
}
