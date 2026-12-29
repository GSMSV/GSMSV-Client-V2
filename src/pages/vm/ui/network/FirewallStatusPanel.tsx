import { Button } from '../../../../shared/ui/controls';
import { Octicon } from '../../../../shared/ui/icons';
import type { ActionKind, RuleList } from '../../model/network/networkModel';
import {
  DialogCopy,
  FirewallControl,
  FirewallFoot,
  InlineStateTitle,
  Muted,
  SectionActions,
  Surface,
  SwitchThumb,
  SwitchTrack,
} from './styles';

type FirewallStatusPanelProps = {
  firewallApplying: boolean;
  applyingRuleCount: number;
  demoMode: boolean;
  busy: boolean;
  rules: RuleList | null;
  firewallEnabled: boolean;
  readOnly: boolean;
  submitting: boolean;
  ruleRemaining: number;
  toggleFirewall: () => void;
  openAction: (kind: ActionKind) => void;
};

/** 방화벽을 켜는 중이거나 규칙 없이 꺼져 있을 때 표 위에 보여 주는 상태 안내 */
export function FirewallStatusPanel({
  firewallApplying,
  applyingRuleCount,
  demoMode,
  busy,
  rules,
  firewallEnabled,
  readOnly,
  submitting,
  ruleRemaining,
  toggleFirewall,
  openAction,
}: FirewallStatusPanelProps) {
  return firewallApplying ? <Surface aria-live="polite">
    <InlineStateTitle><Octicon name="sync" size={24} />방화벽을 켜는 중입니다</InlineStateTitle>
    <DialogCopy>허용 규칙 {applyingRuleCount}개를 적용하고 있습니다. 적용이 끝날 때까지 규칙을 추가하거나 삭제할 수 없습니다.</DialogCopy>
    <SectionActions>
      <Button variant="secondary" disabled icon={<Octicon name="sync" size={16} />}>적용 중</Button>
      <Button variant="secondary" disabled icon={<Octicon name="plus" size={16} />}>규칙 추가</Button>
    </SectionActions>
    <Muted>적용이 끝나면 다시 사용할 수 있습니다.</Muted>
  </Surface> : demoMode && !busy && rules && !firewallEnabled && rules.items.length === 0 && <Surface>
    <InlineStateTitle><Octicon name="shield" size={24} />방화벽이 꺼져 있습니다</InlineStateTitle>
    <DialogCopy>규칙이 없어서 모든 수신 접속이 허용됩니다. 첫 규칙을 추가하면 방화벽이 켜집니다.</DialogCopy>
    <FirewallFoot>
      <Muted>방화벽 사용</Muted>
      <FirewallControl type="button" $enabled={false} role="switch" aria-checked={false} aria-label="방화벽 사용" disabled={readOnly || submitting} onClick={toggleFirewall}>
        <SwitchTrack $enabled={false} aria-hidden="true"><SwitchThumb $enabled={false} /></SwitchTrack>꺼짐
      </FirewallControl>
    </FirewallFoot>
    <SectionActions>
      <Button variant="primary" icon={<Octicon name="plus" size={16} />} disabled={readOnly || ruleRemaining <= 0} onClick={() => openAction('rule')}>규칙 추가</Button>
    </SectionActions>
  </Surface>;
}
