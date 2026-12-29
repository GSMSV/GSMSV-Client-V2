import { describe, expect, it } from 'vitest';
import { isCurrentUserMember } from './teamsHomeModel';

describe('isCurrentUserMember', () => {
  const me = { id: 'demo-student', name: '김지민', role: 'user' as const };

  it('marks only the signed-in member, not everyone with the same role', () => {
    expect(isCurrentUserMember({ member_id: 'demo-student' }, me)).toBe(true);
    expect(isCurrentUserMember({ member_id: 'demo-member-2' }, me)).toBe(false);
  });

  it('marks nobody without a session', () => {
    expect(isCurrentUserMember({ member_id: 'demo-student' }, null)).toBe(false);
  });
});
