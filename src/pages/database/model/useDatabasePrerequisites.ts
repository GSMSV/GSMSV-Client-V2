import { useCallback, useState } from 'react';
import { listDatabases, type DatabaseSummary } from '../../../entities/database';
import { getMyDatabaseQuota, type DatabaseQuota } from '../../../entities/quota';
import { getWorkspaceTeam, type TeamDetail } from '../../../entities/team';
import { isDemoMode, simulateDemoRequest } from '../../../shared/demo';
import { initialLoadable, loadInto, useRequest, type Loadable } from '../../../shared/lib';

export function useDatabasePrerequisites(teamId: string | undefined, invalidOwner: boolean) {
  const [quota, setQuota] = useState<Loadable<DatabaseQuota>>(initialLoadable);
  const [databases, setDatabases] = useState<Loadable<DatabaseSummary[]>>(initialLoadable);
  const [team, setTeam] = useState<Loadable<TeamDetail>>(initialLoadable);

  const load = useCallback(async (signal: AbortSignal) => {
    if (!teamId) setTeam({ value: null, loading: false, error: false });
    if (teamId || invalidOwner) setQuota({ value: null, loading: false, error: false });
    if (invalidOwner) {
      setDatabases({ value: null, loading: false, error: false });
      return;
    }

    // 데모의 지연·일회성 실패는 두 조회가 공유한다.
    const demo = isDemoMode() ? simulateDemoRequest('database-new', signal) : null;
    await Promise.all([
      loadInto(signal, async () => {
        if (!demo) return listDatabases({ owner: teamId ?? 'me', signal });
        await demo;
        const { listDemoDatabases } = await import('../../../entities/database');
        return listDemoDatabases(teamId ?? 'me');
      }, setDatabases),
      teamId
        ? loadInto(signal, async () => {
            if (demo) await demo;
            return getWorkspaceTeam(teamId, signal);
          }, setTeam)
        : loadInto(signal, async () => {
            if (!demo) return getMyDatabaseQuota(signal);
            await demo;
            const { getDemoDatabaseQuota } = await import('../../../entities/database');
            return getDemoDatabaseQuota();
          }, setQuota),
    ]);
  }, [invalidOwner, teamId]);
  const reloadPrerequisites = useRequest(load);
  const owner = teamId ? team : quota;
  const needsQuotaCheck = invalidOwner || owner.loading || databases.loading || owner.error || databases.error;

  return { team, quota, databases, needsQuotaCheck, reloadPrerequisites };
}
