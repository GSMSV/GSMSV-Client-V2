import type { Loadable } from '../../../../shared/lib';
import type { Dispatch, SetStateAction } from 'react';
import { Button } from '../../../../shared/ui/controls';
import { LoadingCard } from '../../../../shared/ui/feedback';
import { Octicon } from '../../../../shared/ui/icons';
import { SectionTitle } from '../../../../shared/ui/typography';
import type { ActionKind, ConfirmTarget, RuleList } from '../../model/network/networkModel';
import {
  Banner,
  BannerCaption,
  BannerText,
  ErrorPanel,
  FirewallControl,
  FirewallFoot,
  FirewallLabel,
  IconButton,
  Muted,
  RuleAction,
  SectionActions,
  SectionHeading,
  Surface,
  SwitchThumb,
  SwitchTrack,
  Table,
  TableActions,
  TableWrap,
} from './styles';

type FirewallSectionProps = {
  rules: Loadable<RuleList>;
  demoMode: boolean;
  busy: boolean;
  refreshing: boolean;
  readOnly: boolean;
  firewallEnabled: boolean;
  firewallApplying: boolean;
  firewallAllowRuleCount: number;
  ruleRemaining: number;
  internalIp: string | undefined;
  reload: () => void;
  toggleFirewall: () => void;
  openAction: (kind: ActionKind) => void;
  setError: Dispatch<SetStateAction<string>>;
  setConfirmTarget: Dispatch<SetStateAction<ConfirmTarget>>;
};

/** 허용 규칙 없이 켜진 방화벽 경고와 방화벽 규칙 표 */
export function FirewallSection({
  rules,
  demoMode,
  busy,
  refreshing,
  readOnly,
  firewallEnabled,
  firewallApplying,
  firewallAllowRuleCount,
  ruleRemaining,
  internalIp,
  reload,
  toggleFirewall,
  openAction,
  setError,
  setConfirmTarget,
}: FirewallSectionProps) {
  return <>
    {demoMode && firewallEnabled && firewallAllowRuleCount === 0 && <Banner aria-live="polite" aria-atomic="true">
      <Octicon name="alert" size={20} />
      <BannerText><strong>모든 수신 접속이 막혀 있습니다</strong><BannerCaption>방화벽이 켜져 있지만 허용 규칙이 없습니다. SSH로도 접속할 수 없습니다.</BannerCaption></BannerText>
      <SectionActions>
        <Button variant="secondary" disabled={readOnly} onClick={toggleFirewall}>방화벽 끄기</Button>
        <Button variant="primary" disabled={readOnly || ruleRemaining <= 0} onClick={() => openAction('rule')}>규칙 추가</Button>
      </SectionActions>
    </Banner>}
    {rules.error ? <ErrorPanel $height={335} onRetry={reload} /> : <Surface>
      <SectionHeading>
        <SectionTitle>방화벽 규칙 · {rules.value ? firewallEnabled ? '켜짐' : '꺼짐' : '—'}</SectionTitle>
        <SectionActions>
          <Button variant="secondary" icon={<Octicon name="plus" size={16} />} disabled={readOnly || firewallApplying || ruleRemaining <= 0 || !rules.value} onClick={() => openAction('rule')}>규칙 추가</Button>
        </SectionActions>
      </SectionHeading>
      {busy && <LoadingCard height={160} />}
      {!busy && rules.value && <>
        <TableWrap>
          <Table>
            <thead><tr><th>동작 · 방향</th><th>프로토콜 · 포트</th><th>출발지</th><th>목적지</th><th>관리</th></tr></thead>
            <tbody>
              {rules.value.items.length === 0 ? <tr><td colSpan={5}>등록된 방화벽 규칙이 없습니다.</td></tr> : rules.value.items.map(rule => (
                <tr key={rule.id}>
                  <td><RuleAction $allowed={rule.action === 'accept'}>{rule.action === 'accept' ? '허용' : rule.action === 'drop' ? '차단' : '거부'} · {rule.direction === 'in' ? '수신' : '송신'}</RuleAction></td>
                  <td>{rule.protocol.toUpperCase()}{rule.dport ? ` · ${rule.dport}` : ''}</td>
                  <td>{rule.source ?? '0.0.0.0/0'}</td>
                  <td>{internalIp ?? '—'}</td>
                  <td><TableActions><IconButton type="button" aria-label="방화벽 규칙 삭제" title="삭제" disabled={readOnly || firewallApplying} onClick={() => { setConfirmTarget({ kind: 'rule', value: rule }); setError(''); }}><Octicon name="trashcan" size={16} /></IconButton></TableActions></td>
                </tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
        <FirewallFoot>
          <div><FirewallLabel>방화벽 사용</FirewallLabel><Muted>수신은 허용한 규칙만 통과하고 송신은 허용됩니다. 끄면 모든 수신 접속이 허용되므로 확인이 필요합니다.</Muted></div>
          <FirewallControl
            type="button"
            $enabled={firewallEnabled}
            role="switch"
            aria-checked={firewallEnabled}
            aria-label="방화벽 사용 상태"
            disabled={readOnly || firewallApplying || !demoMode || !rules.value || refreshing}
            title={!demoMode ? '계약에 방화벽 켜기/끄기 API가 없습니다.' : undefined}
            onClick={toggleFirewall}
          >
            <SwitchTrack $enabled={firewallEnabled} aria-hidden="true"><SwitchThumb $enabled={firewallEnabled} /></SwitchTrack>
            {firewallEnabled ? '켜짐' : '꺼짐'}
          </FirewallControl>
        </FirewallFoot>
      </>}
    </Surface>}
  </>;
}
