import type { DemoVm, VmDraft, VmOwner } from '../../../entities/vm';

export interface DraftValidation {
  summary: string;
  name?: string;
  purpose?: string;
}

export function formatShortfall(parts: { cpu: number; memory: number; disk: number }) {
  return [
    parts.cpu > 0 ? `vCPU ${parts.cpu}개` : '',
    parts.memory > 0 ? `RAM ${parts.memory} GB` : '',
    parts.disk > 0 ? `SSD ${parts.disk} GB` : '',
  ].filter(Boolean).join(' · ');
}

export function validateVmDraft(
  draft: Pick<VmDraft, 'purpose' | 'name'>,
  owner: VmOwner,
  teamId: string,
  vms: readonly Pick<DemoVm, 'owner' | 'teamId' | 'name'>[],
): DraftValidation | null {
  const purpose = !draft.purpose.trim() || draft.purpose.trim().length > 100
    ? '사용 목적을 100자 이내로 입력해 주세요. 공백만 입력할 수 없습니다.'
    : undefined;
  const trimmedName = draft.name.trim();
  let name: string | undefined;
  if (trimmedName.length > 40 || (trimmedName && !/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(trimmedName))) {
    name = '영문·숫자로 시작하는 40자 이내 이름을 입력해 주세요. 영문, 숫자, 하이픈, 밑줄만 사용할 수 있습니다.';
  } else if (trimmedName && vms.some(vm => vm.owner === owner
    && (owner !== 'team' || vm.teamId === teamId)
    && vm.name.toLowerCase() === trimmedName.toLowerCase())) {
    name = '같은 소유자 안에서 VM 이름을 중복해서 사용할 수 없습니다. 다른 이름을 입력해 주세요.';
  }
  if (!purpose && !name) return null;
  return {
    summary: !draft.purpose.trim() ? '사용 목적은 반드시 입력해야 합니다.' : purpose ? '사용 목적은 100자 이내로 입력해야 합니다.' : 'VM 이름을 확인해 주세요.',
    name,
    purpose,
  };
}
