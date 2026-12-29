import type { Loadable } from '../../../../shared/lib';
import type { Dispatch, SetStateAction } from 'react';
import { Button } from '../../../../shared/ui/controls';
import { LoadingCard } from '../../../../shared/ui/feedback';
import { Octicon } from '../../../../shared/ui/icons';
import { SectionTitle } from '../../../../shared/ui/typography';
import { portLabel, type ActionKind, type ConfirmTarget, type PortList } from '../../model/network/networkModel';
import {
  ErrorPanel,
  IconButton,
  Muted,
  SectionActions,
  SectionHeading,
  Surface,
  Table,
  TableActions,
  TableWrap,
} from './styles';

type PortForwardSectionProps = {
  ports: Loadable<PortList>;
  demoMode: boolean;
  busy: boolean;
  readOnly: boolean;
  customPortCount: number;
  portsRemaining: number;
  publicHost: string | undefined;
  reload: () => void;
  setAction: Dispatch<SetStateAction<ActionKind>>;
  setError: Dispatch<SetStateAction<string>>;
  setNotice: Dispatch<SetStateAction<string>>;
  setConfirmTarget: Dispatch<SetStateAction<ConfirmTarget>>;
  openAction: (kind: ActionKind) => void;
};

/** 외부 접속 포트(포트포워딩) 표 */
export function PortForwardSection({
  ports,
  demoMode,
  busy,
  readOnly,
  customPortCount,
  portsRemaining,
  publicHost,
  reload,
  setAction,
  setError,
  setNotice,
  setConfirmTarget,
  openAction,
}: PortForwardSectionProps) {
  return ports.error ? <ErrorPanel $height={348} onRetry={reload} /> : <Surface>
    <SectionHeading>
      <SectionTitle>외부 접속 포트{ports.value ? (demoMode ? ` · ${ports.value.items.length}/${ports.value.limits.custom}` : ` · 커스텀 ${customPortCount}/${ports.value.limits.custom}`) : ''}</SectionTitle>
      <SectionActions>
        <Button variant="secondary" icon={<Octicon name="history" size={16} />} disabled={readOnly} onClick={() => { setAction('restore'); setError(''); }}>기본 포트 복원</Button>
        <Button variant="primary" icon={<Octicon name="plus" size={16} />} disabled={readOnly || portsRemaining <= 0 || !ports.value} onClick={() => openAction('port')}>포트 추가</Button>
      </SectionActions>
    </SectionHeading>
    {busy && <LoadingCard height={142} />}
    {!busy && ports.value && <TableWrap>
      <Table>
        <thead><tr><th>이름</th><th>내부 → 외부</th><th>프로토콜</th><th>출발지</th><th>관리</th></tr></thead>
        <tbody>
          {ports.value.items.length === 0 ? <tr><td colSpan={5}>등록된 포트포워딩이 없습니다.</td></tr> : ports.value.items.map(port => (
            <tr key={port.id}>
              <td>{portLabel(port)}</td>
              <td>{port.internal_port} → {port.external_port}</td>
              <td>{port.protocol.toUpperCase()}</td>
              <td>{port.allowed_source ?? '0.0.0.0/0'}</td>
              <td><TableActions>
                {publicHost && <IconButton type="button" aria-label={`${portLabel(port)} 주소 복사`} title="주소 복사" onClick={() => void navigator.clipboard?.writeText(`${publicHost}:${port.external_port}`).then(() => setNotice('접속 주소를 복사했습니다.')).catch(() => setNotice('주소 복사에 실패했습니다.'))}><Octicon name="copy" size={16} /></IconButton>}
                <IconButton type="button" aria-label={`${portLabel(port)} 삭제`} title="삭제" disabled={readOnly} onClick={() => { setConfirmTarget({ kind: 'port', value: port }); setError(''); }}><Octicon name="trashcan" size={16} /></IconButton>
              </TableActions></td>
            </tr>
          ))}
        </tbody>
      </Table>
    </TableWrap>}
    {ports.value && !demoMode && <Muted>외부 주소: {publicHost ?? '계약 응답에 호스트 정보가 없습니다.'}</Muted>}
  </Surface>;
}
