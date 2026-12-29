import { createPersonalDatabase, createTeamDatabase, type DatabaseEngine } from '../../../entities/database';
import type { TeamDetail } from '../../../entities/team';
import { ApiRequestError } from '../../../shared/api';
import { consumeDemoFailure, isDemoMode } from '../../../shared/demo';
import { createId } from '../../../shared/lib';

interface IssueRequest {
  name: string;
  engine: DatabaseEngine;
  teamId?: string;
  team: Pick<TeamDetail, 'name' | 'my_role'> | null;
}

export type IssueError = 'count' | 'teamLimit' | 'storage' | 'permission' | 'notApproved' | 'failure';

type IssueResult =
  | { kind: 'created'; grn: string }
  | { kind: 'accepted'; operationId: string }
  | { kind: 'error'; reason: IssueError };

async function issueDemo({ name, engine, teamId, team }: IssueRequest): Promise<IssueResult> {
  if (teamId && team?.my_role !== 'leader' && team?.my_role !== 'devops') {
    return { kind: 'error', reason: 'permission' };
  }
  if (consumeDemoFailure('database-issue')) return { kind: 'error', reason: 'failure' };
  const demo = await import('../../../entities/database');
  if (teamId && demo.listDemoDatabases(teamId).length >= 4) return { kind: 'error', reason: 'teamLimit' };
  const owner = teamId ? { id: teamId, name: team?.name ?? 'GSM Connect' } : undefined;
  const { grn } = demo.createDemoDatabase(name, engine, owner, 'shared');
  if (!demo.getDemoDatabaseCredentials(grn)) return { kind: 'error', reason: 'failure' };
  return { kind: 'created', grn };
}

function issueError(error: unknown, teamId?: string): IssueError {
  if (!(error instanceof ApiRequestError)) return 'failure';
  switch (error.code) {
    case 'TEAM_NOT_APPROVED': return 'notApproved';
    case 'ACCESS_DENIED': return 'permission';
    case 'QUOTA_EXCEEDED': return teamId ? 'teamLimit' : 'count';
    case 'WRITE_LOCKED_OWNER': return 'storage';
    default: return 'failure';
  }
}

/** 폼마다 키를 격리하고, 서버 처리 여부를 모르는 요청을 그대로 재시도할 때만 재사용한다. */
export function createDatabaseIssuer() {
  let pending: { fingerprint: string; key: string } | null = null;

  return async function issueDatabase(request: IssueRequest): Promise<IssueResult> {
    const { teamId, engine, name } = request;
    try {
      if (isDemoMode()) return await issueDemo(request);
      const fingerprint = JSON.stringify([teamId, engine, name]);
      if (pending?.fingerprint !== fingerprint) pending = { fingerprint, key: createId() };
      const options = { idempotencyKey: pending.key };
      const result = teamId
        ? await createTeamDatabase(teamId, name, engine, options)
        : await createPersonalDatabase(name, engine, options);
      const operationId = result.operation.id;
      pending = null;
      return { kind: 'accepted', operationId };
    } catch (error) {
      if (error instanceof ApiRequestError && error.status !== null && error.status >= 400 && error.status < 500) pending = null;
      return { kind: 'error', reason: issueError(error, teamId) };
    }
  };
}
