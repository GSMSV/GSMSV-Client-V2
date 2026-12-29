import type { Loadable } from '../../../../shared/lib';
import type { Dispatch, SetStateAction } from 'react';
import { Button } from '../../../../shared/ui/controls';
import { LoadingCard } from '../../../../shared/ui/feedback';
import { Octicon } from '../../../../shared/ui/icons';
import { SectionTitle } from '../../../../shared/ui/typography';
import { syncLabel, type ActionKind, type ConfirmTarget, type DomainList } from '../../model/network/networkModel';
import {
  ErrorPanel,
  IconButton,
  SectionActions,
  SectionHeading,
  Surface,
  Synced,
  Table,
  TableActions,
  TableWrap,
} from './styles';

type DomainSectionProps = {
  domains: Loadable<DomainList>;
  demoMode: boolean;
  busy: boolean;
  readOnly: boolean;
  domainRemaining: number;
  reload: () => void;
  openAction: (kind: ActionKind) => void;
  setDomainDetailsId: Dispatch<SetStateAction<string | undefined>>;
  setError: Dispatch<SetStateAction<string>>;
  setNotice: Dispatch<SetStateAction<string>>;
  setConfirmTarget: Dispatch<SetStateAction<ConfirmTarget>>;
};

/** HTTPS Domain 표 */
export function DomainSection({
  domains,
  demoMode,
  busy,
  readOnly,
  domainRemaining,
  reload,
  openAction,
  setDomainDetailsId,
  setError,
  setNotice,
  setConfirmTarget,
}: DomainSectionProps) {
  return domains.error ? <ErrorPanel $height={212} onRetry={reload} /> : <Surface>
    <SectionHeading>
      <SectionTitle>HTTPS Domain · {domains.value ? `${domains.value.items.length}/${domains.value.limits.per_vm}` : '—'}</SectionTitle>
      <SectionActions>
        <Button variant="primary" icon={<Octicon name="plus" size={16} />} disabled={readOnly || domainRemaining <= 0 || !domains.value} onClick={() => openAction('domain')}>Domain 추가</Button>
      </SectionActions>
    </SectionHeading>
    {busy && <LoadingCard height={140} />}
    {!busy && domains.value && <TableWrap>
      <Table>
        <thead><tr><th>Domain</th><th>내부 포트</th><th>동기화</th><th>관리</th></tr></thead>
        <tbody>
          {domains.value.items.length === 0 ? <tr><td colSpan={4}>연결된 HTTPS Domain이 없습니다.</td></tr> : domains.value.items.map(domain => (
            <tr key={domain.id}>
              <td>{domain.url.replace(/^https?:\/\//, '')}</td>
              <td>{domain.internal_port}</td>
              <td><Synced $status={domain.sync_status}>{syncLabel(domain.sync_status)}</Synced></td>
              <td><TableActions>
                {demoMode && domain.sync_status !== 'synced'
                  ? <IconButton type="button" aria-label="Domain 연결 상태 보기" title="연결 상태" onClick={() => { setDomainDetailsId(domain.id); setError(''); }}><Octicon name="info" size={16} /></IconButton>
                  : <IconButton as="a" href={domain.url} target="_blank" rel="noreferrer" aria-label="Domain 열기" title="열기"><Octicon name="link-external" size={16} /></IconButton>}
                <IconButton type="button" aria-label="Domain 주소 복사" title="복사" onClick={() => void navigator.clipboard?.writeText(domain.url).then(() => setNotice('Domain 주소를 복사했습니다.')).catch(() => setNotice('주소 복사에 실패했습니다.'))}><Octicon name="copy" size={16} /></IconButton>
                <IconButton type="button" aria-label="Domain 삭제" title="삭제" disabled={readOnly} onClick={() => { setConfirmTarget({ kind: 'domain', value: domain }); setError(''); }}><Octicon name="trashcan" size={16} /></IconButton>
              </TableActions></td>
            </tr>
          ))}
        </tbody>
      </Table>
    </TableWrap>}
  </Surface>;
}
