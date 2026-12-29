import { describe, expect, it } from 'vitest';
import { formatShortfall, validateVmDraft } from './vmDraftValidation';

describe('VM draft validation', () => {
  const draft = { name: '  Api_1  ', purpose: '개발 서버' };
  const vms = [{ name: 'api_1', owner: 'team', teamId: 'team-a' }] as const;

  it('compares trimmed names case-insensitively within the owner only', () => {
    expect(validateVmDraft(draft, 'team', 'team-a', vms)?.name).toContain('중복');
    expect(validateVmDraft(draft, 'team', 'team-b', vms)).toBeNull();
    expect(validateVmDraft(draft, 'personal', 'team-a', vms)).toBeNull();
    expect(validateVmDraft(draft, 'personal', '', [{ name: 'API_1', owner: 'personal' }])?.name).toContain('중복');
  });

  it('allows a generated name and accepts the exact length limits', () => {
    expect(validateVmDraft({ ...draft, name: ' ' }, 'personal', '', [])).toBeNull();
    expect(validateVmDraft({ name: 'a'.repeat(40), purpose: '가'.repeat(100) }, 'personal', '', [])).toBeNull();
  });

  it('reports both invalid fields and prioritizes the purpose in the summary', () => {
    const result = validateVmDraft({ name: '_bad', purpose: '  ' }, 'personal', '', []);
    expect(result?.name).toBeDefined();
    expect(result?.purpose).toBeDefined();
    expect(result?.summary).toContain('사용 목적');
    const long = validateVmDraft({ name: 'a'.repeat(41), purpose: '가'.repeat(101) }, 'personal', '', []);
    expect(long?.name).toBeDefined();
    expect(long?.purpose).toBeDefined();
  });

  it('only displays positive resource shortfalls', () => {
    expect(formatShortfall({ cpu: 0, memory: 2, disk: 10 })).toBe('RAM 2 GB · SSD 10 GB');
  });
});
