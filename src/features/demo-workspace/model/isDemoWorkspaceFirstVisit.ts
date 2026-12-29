import { getDemoApps } from '../../../entities/app';
import { getDemoDatabaseState } from '../../../entities/database';
import { getDemoServerlessFunctions } from '../../../entities/serverless';
import { getDemoVmState } from '../../../entities/vm';

export function isDemoWorkspaceFirstVisit(): boolean {
  return getDemoVmState().vms.every(vm => vm.owner !== 'personal')
    && getDemoServerlessFunctions().length === 0
    && getDemoDatabaseState().databases.every(database => database.owner.type !== 'user')
    && getDemoApps().every(app => app.owner?.type !== 'user');
}
