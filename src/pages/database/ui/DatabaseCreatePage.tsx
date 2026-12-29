import { useDatabaseOwner, useDatabaseScope } from '../model/useDatabaseScope';
import { OperationStatus } from './OperationStatus';
import { useId, useState } from 'react';
import { useNavigate } from 'react-router';
import type { DatabaseEngine } from '../../../entities/database';
import { createDatabaseIssuer, type IssueError } from '../api/issueDatabase';
import { useDatabasePrerequisites } from '../model/useDatabasePrerequisites';
import { getSessionUser } from '../../../entities/session';
import { isDemoMode } from '../../../shared/demo';
import { Button } from '../../../shared/ui/controls';
import { Banner, ErrorCard, LoadingCard } from '../../../shared/ui/feedback';
import { Octicon } from '../../../shared/ui/icons';
import { StudentShell } from '../../../widgets/student-shell';
import {
  Page,
  Breadcrumb,
  Heading,
  Actions,
  Summary,
  FlexibleUsageCard,
  FormCard,
  FormSection,
  Label,
  EngineChoices,
  EngineButton,
  Field,
  Notice,
  Quiet,
  Retry,
  DialogBackdrop,
  Dialog,
  DialogHeader,
  DialogLine,
  DialogActions,
} from './databaseCreateStyles';
import { Caption, Description as DialogCopy, DialogTitle, Lead, PageTitle, SectionTitle, TitleGroup } from '../../../shared/ui/typography';

type DialogState = IssueError | 'postgres' | 'accepted' | null;

function formatNumber(value: number) {
  return new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format(value);
}

export default function DatabaseCreatePage() {
  const navigate = useNavigate();
  const demo = isDemoMode();
  const { owner, teamId, invalidOwner } = useDatabaseOwner();
  const listPath = teamId ? `/databases?owner=${encodeURIComponent(teamId)}` : '/databases';
  const user = getSessionUser();
  const { team, quota, databases, needsQuotaCheck, reloadPrerequisites } = useDatabasePrerequisites(teamId, invalidOwner);
  const { scopeOptions, scopeLabel } = useDatabaseScope('/databases/new', owner, team.value);
  const [name, setName] = useState('');
  const [engine, setEngine] = useState<DatabaseEngine>('mysql');
  const [operationId, setOperationId] = useState<string>();
  const [dialog, setDialog] = useState<DialogState>(null);
  const dialogId = useId();
  const [submitting, setSubmitting] = useState(false);
  const [nameError, setNameError] = useState('');
  const [issueDatabase] = useState(createDatabaseIssuer);

  const count = quota.value?.db.count;
  const storage = quota.value?.db.shared_storage_gb;
  const writeLocked = databases.value?.some(database => database.write_locked) ?? false;
  const nameIsValid = name.trim().length >= 1 && name.trim().length <= 30;
  // 승인 전 팀도 발급을 누를 수 있어야 '팀이 승인되면 발급할 수 있습니다' 안내가 열린다.
  const canSubmit = nameIsValid && !submitting && !needsQuotaCheck;

  const submit = async () => {
    const trimmedName = name.trim();
    if (!trimmedName || trimmedName.length > 30) {
      setNameError('이름은 1자 이상 30자 이하로 입력해 주세요.');
      return;
    }
    setNameError('');
    if (needsQuotaCheck) {
      setNameError(teamId ? '팀 정보와 Database 상태를 확인한 뒤 발급할 수 있습니다.' : '사용량 정보를 확인한 뒤 발급할 수 있습니다.');
      return;
    }
    if (!teamId && count && count.used >= count.limit) { setDialog('count'); return; }
    if ((storage && storage.used > storage.limit) || writeLocked) { setDialog('storage'); return; }
    if (teamId && team.value?.status !== 'approved') { setDialog('notApproved'); return; }

    setSubmitting(true);
    try {
      const result = await issueDatabase({ name: trimmedName, engine, teamId, team: team.value });
      if (result.kind === 'error') {
        setDialog(result.reason);
      } else if (result.kind === 'accepted') {
        setOperationId(result.operationId);
        setDialog('accepted');
      } else {
        try {
          await navigate(`/databases/${encodeURIComponent(result.grn)}`);
        } catch {
          setDialog('accepted');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const storageLimit = storage ? `${formatNumber(storage.limit)} GB` : '한도';
  const dialogIcons: Record<Exclude<DialogState, null>, Parameters<typeof Octicon>[0]['name']> = {
    count: 'database', teamLimit: 'database', storage: 'alert', postgres: 'database', permission: 'lock', notApproved: 'clock', failure: 'alert', accepted: 'check-circle',
  };
  const dialogContent: Record<Exclude<DialogState, null>, { title: string; copy: string; lines?: string[] }> = {
    count: { title: 'Database를 더 발급할 수 없습니다', copy: `· 내 Database ${count ? formatNumber(count.limit) : ''}개를 모두 쓰고 있습니다.${count ? ` 개인 ${formatNumber(count.used)} / ${formatNumber(count.limit)}` : ''}`, lines: ['쓰지 않는 Database를 지우면 다시 발급할 수 있습니다.', '더 필요하면 팀을 만들어 팀 Database를 쓰세요.'] },
    teamLimit: { title: '팀 Database를 더 발급할 수 없습니다', copy: '현재 팀의 Database 발급 한도에 도달했습니다. 기존 Database를 확인한 뒤 다시 시도해 주세요.' },
    storage: { title: '용량을 먼저 줄여 주세요', copy: '쓰기 금지 중인 Database가 있어서 새 Database를 발급할 수 없습니다.', lines: [...(!teamId && storage ? [`사용 용량 ${formatNumber(storage.used)} / ${formatNumber(storage.limit)} GB`] : []), `${teamId ? '팀 용량을 한도' : storageLimit} 아래로 줄이면 쓰기 금지가 풀리고 다시 발급할 수 있습니다.`] },
    postgres: { title: 'PostgreSQL은 준비 중입니다', copy: '지금은 MySQL만 발급할 수 있습니다.' },
    permission: { title: 'Database를 발급할 권한이 없습니다', copy: '팀장 또는 DevOps만 팀 Database를 발급할 수 있습니다.' },
    notApproved: { title: '팀이 승인되면 발급할 수 있습니다', copy: '승인을 기다리는 팀은 Database를 만들 수 없습니다.', lines: ['팀원 초대와 팀장 넘기기는 지금도 할 수 있습니다.'] },
    failure: { title: '발급하지 못했습니다', copy: '잠깐 문제가 생겨 만들던 Database와 계정을 정리했습니다.', lines: ['개수와 용량은 그대로입니다. 다시 시도해 주세요.'] },
    accepted: { title: '발급 요청을 보냈습니다', copy: 'Database가 준비되는 동안 목록에서 상태를 확인할 수 있습니다. 준비가 끝나면 상세 화면에서 접속 정보를 확인하세요.' },
  };

  return (
    <StudentShell
      activeItem="database"
      scopeLabel={scopeLabel}
      scopeOptions={scopeOptions}
      teamScopeId={teamId}
      userName={user?.name ?? '사용자'}
      hasUnsavedInput={Boolean(name)}
    >
      <Page>
        <Breadcrumb>Database</Breadcrumb>
        <Heading>
          <TitleGroup>
            <PageTitle>새 Database 발급</PageTitle>
            <Lead>{demo ? '엔진과 이름을 정하면 바로 발급됩니다.' : '엔진과 이름을 정하면 발급 요청을 보냅니다.'}</Lead>
          </TitleGroup>
          <Actions>
            <Button variant="secondary" icon={<Octicon name="x" size={16} />} onClick={() => navigate(listPath)}>취소</Button>
            <Button variant="primary" icon={<Octicon name="plus" size={16} />} onClick={() => void submit()} disabled={!canSubmit || needsQuotaCheck}>
              {submitting ? '요청 중…' : '발급'}
            </Button>
          </Actions>
        </Heading>

        {demo ? (
          <Banner
            tone="neutral"
            icon={<Octicon name="info" size={20} />}
            title="발급하면 접속 정보를 바로 보여 드립니다"
            description="이 Database만 쓸 수 있는 계정을 함께 만듭니다. 인터넷에서는 바로 접속할 수 없고, 내 VM이나 쿼리 콘솔에서 씁니다."
          />
        ) : (
          <Banner
            tone="neutral"
            icon={<Octicon name="info" size={20} />}
            title={teamId ? `${team.value?.name ?? '팀'} Database를 발급합니다` : '개인 Database를 발급합니다'}
            description={`요청이 접수된 뒤 준비 상태가 ${teamId ? '팀 ' : ''}목록에 표시되며, 접속 정보는 준비 완료 후 상세 화면에서 확인할 수 있습니다.`}
          />
        )}

        {invalidOwner && <Notice role="alert">유효하지 않은 Database 소유 범위입니다. Database 목록으로 돌아가 주세요.</Notice>}
        {teamId && team.error && <ErrorCard onRetry={reloadPrerequisites} />}
        {teamId && team.value && team.value.status !== 'approved' && <Notice as="output">팀이 승인된 뒤 Database를 발급할 수 있습니다.</Notice>}

        {!teamId && <Summary aria-label="Database 사용량">
          {quota.loading ? <><LoadingCard height={152} /><LoadingCard height={152} /></> : (
            <>
              <FlexibleUsageCard
                label="내 Database"
                icon={<Octicon name="database" size={16} />}
                value={count ? `${formatNumber(count.used)} / ${formatNumber(count.limit)}` : <Quiet>— / —</Quiet>}
                meter={count && count.limit > 0 ? { value: Math.min(100, count.used / count.limit * 100), tone: count.used >= count.limit ? 'danger' : 'primary', label: 'Database 개수 사용량' } : undefined}
                caption={quota.error ? <>사용량을 불러오지 못했습니다<Retry type="button" onClick={reloadPrerequisites}>다시 시도</Retry></> : count ? `발급하면 ${formatNumber(count.used + 1)} / ${formatNumber(count.limit)}가 됩니다` : '개인 Database 발급 한도'}
              />
              <FlexibleUsageCard
                label="사용 용량"
                icon={<Octicon name="graph" size={16} />}
                value={storage ? `${formatNumber(storage.used)} / ${formatNumber(storage.limit)} GB` : <Quiet>— / — GB</Quiet>}
                meter={storage && storage.limit > 0 ? { value: Math.min(100, storage.used / storage.limit * 100), tone: storage.used > storage.limit ? 'danger' : 'primary', label: 'Database 용량 사용량' } : undefined}
                caption={quota.error ? <>사용량을 불러오지 못했습니다<Retry type="button" onClick={reloadPrerequisites}>다시 시도</Retry></> : '새 Database는 0 GB에서 시작합니다'}
              />
            </>
          )}
        </Summary>}

        {databases.error && <ErrorCard onRetry={reloadPrerequisites} />}

        <FormCard>
          <SectionTitle>Database 정보</SectionTitle>
          <FormSection>
            <Label>엔진</Label>
            <EngineChoices aria-label="Database 엔진">
              <EngineButton type="button" $selected={engine === 'mysql'} aria-pressed={engine === 'mysql'} onClick={() => setEngine('mysql')}>MySQL</EngineButton>
              <EngineButton
                type="button"
                $selected={engine === 'postgresql'}
                aria-pressed={engine === 'postgresql'}
                aria-disabled="true"
                onClick={() => setDialog('postgres')}
              >PostgreSQL</EngineButton>
            </EngineChoices>
          </FormSection>
          <FormSection>
            <Label htmlFor="database-name">이름</Label>
            <Field
              id="database-name"
              value={name}
              placeholder="예: shop-db"
              maxLength={30}
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? 'database-name-help database-name-error' : 'database-name-help'}
              onChange={event => { setName(event.target.value); setNameError(''); }}
              onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); void submit(); } }}
            />
            <Caption id="database-name-help">{demo ? 'Database를 알아볼 이름입니다. 서버에는 db-로 시작하는 id로 만들어집니다.' : '1~30자. 앞뒤 공백은 저장 전에 제거됩니다. 이름은 발급 후에도 설정에서 바꿀 수 있습니다.'}</Caption>
            {nameError && <Caption id="database-name-error" role="alert">{nameError}</Caption>}
          </FormSection>
        </FormCard>
      </Page>

      {dialog && <DialogBackdrop layout="viewport" backdrop="strong" labelledBy={`${dialogId}-title`} describedBy={`${dialogId}-copy`} onDismiss={() => setDialog(null)} dismissOnBackdrop>
        <Dialog>
          <DialogHeader><Octicon name={dialogIcons[dialog]} size={24} /><DialogTitle id={`${dialogId}-title`}>{dialogContent[dialog].title}</DialogTitle></DialogHeader>
          <DialogCopy id={`${dialogId}-copy`}>{dialogContent[dialog].copy}</DialogCopy>
          {dialog === 'accepted' && operationId && <OperationStatus key={operationId} id={operationId} label="Database 생성" />}
          {dialogContent[dialog].lines?.map(line => <DialogLine key={line}>· {line}</DialogLine>)}
          {dialog === 'postgres' ? (
            <FormSection>
              <Label as="span">엔진</Label>
              <EngineChoices aria-label="Database 엔진">
                <EngineButton type="button" $selected aria-pressed="true" onClick={() => { setEngine('mysql'); setDialog(null); }}>MySQL</EngineButton>
                <EngineButton type="button" $selected={false} disabled aria-disabled="true">PostgreSQL · 준비 중</EngineButton>
              </EngineChoices>
            </FormSection>
          ) : <DialogActions>
            {dialog === 'count' ? <>
              <Button variant="secondary" icon={<Octicon name="database" size={16} />} onClick={() => { setDialog(null); navigate(listPath); }}>Database 목록</Button>
              <Button variant="primary" icon={<Octicon name="people" size={16} />} onClick={() => { setDialog(null); navigate('/teams/new'); }}>팀 만들기</Button>
            </> : dialog === 'storage' ? <>
              <Button variant="secondary" icon={<Octicon name="book" size={16} />} onClick={() => { setDialog(null); navigate('/docs'); }}>용량 줄이는 방법</Button>
              <Button variant="primary" icon={<Octicon name="database" size={16} />} onClick={() => { setDialog(null); navigate(listPath); }}>Database 목록</Button>
            </> : dialog === 'notApproved' && teamId ? (
              <Button variant="primary" icon={<Octicon name="gear" size={16} />} onClick={() => { setDialog(null); navigate(`/teams/${encodeURIComponent(teamId)}/settings`); }}>팀 설정</Button>
            ) : dialog === 'failure' ? <>
              <Button variant="secondary" icon={<Octicon name="x" size={16} />} onClick={() => setDialog(null)}>닫기</Button>
              <Button variant="primary" icon={<Octicon name="sync" size={16} />} onClick={() => { setDialog(null); void submit(); }}>다시 시도</Button>
            </> : dialog === 'accepted' ? (
              <Button variant="primary" onClick={() => navigate(listPath)}>Database 목록</Button>
            ) : <Button variant="primary" onClick={() => setDialog(null)}>확인</Button>}
          </DialogActions>}
        </Dialog>
      </DialogBackdrop>}
    </StudentShell>
  );
}
