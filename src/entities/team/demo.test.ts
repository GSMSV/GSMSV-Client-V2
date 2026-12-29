import { afterEach, describe, expect, it, vi } from 'vitest';
import { visitDemo } from '../../shared/testing';
import {
  acceptDemoTeamInvitation,
  createDemoTeam,
  getDemoTeam,
  getDemoTeamInvitationPreview,
  inviteDemoTeamMember,
  isDemoTeamInvitationExpired,
} from './demo';

function visit(mode: '1' | 'fixture') {
  visitDemo('?demo=' + mode);
  window.sessionStorage.setItem('gsmsv.session.user', JSON.stringify({ id: 'demo-student', name: '김지민', role: 'user' }));
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('isDemoTeamInvitationExpired', () => {
  it('treats the expiry instant and unreadable dates as expired', () => {
    const expiresAt = '2026-11-19T09:00:00.000Z';
    expect(isDemoTeamInvitationExpired({ expires_at: expiresAt }, Date.parse(expiresAt) - 1)).toBe(false);
    expect(isDemoTeamInvitationExpired({ expires_at: expiresAt }, Date.parse(expiresAt))).toBe(true);
    expect(isDemoTeamInvitationExpired({ expires_at: 'not-a-date' }, 0)).toBe(true);
  });
});

describe('acceptDemoTeamInvitation', () => {
  it('accepts the seed invitation before it expires and rejects it afterwards', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-15T12:00:00+09:00'));
    visit('fixture');
    expect(getDemoTeamInvitationPreview('demo-invite-token')?.teamName).toBe('GSM Connect');

    vi.setSystemTime(new Date('2026-11-28T12:00:00+09:00'));
    expect(getDemoTeamInvitationPreview('demo-invite-token')).toBeUndefined();
    expect(() => acceptDemoTeamInvitation('demo-invite-token')).toThrow('GONE');
    expect(getDemoTeam('demo-team')?.members).toHaveLength(3);
  });

  it('adds an invited student once and uses up the invitation', () => {
    visit('1');
    const team = createDemoTeam('영상제작팀');
    const invitation = inviteDemoTeamMember(team.id, 'serin@example.com');
    expect(acceptDemoTeamInvitation(invitation.id)).toMatchObject({ team: { id: team.id } });
    expect(getDemoTeam(team.id)?.members.map(member => member.email)).toEqual(['jimin@example.com', 'serin@example.com']);
    expect(() => acceptDemoTeamInvitation(invitation.id)).toThrow('GONE');
  });

  it('does not add a second membership for someone who is already in the team', () => {
    visit('1');
    const team = createDemoTeam('영상제작팀');
    const invitation = inviteDemoTeamMember(team.id, 'JIMIN@example.com');
    expect(acceptDemoTeamInvitation(invitation.id)).toMatchObject({ team: { id: team.id } });
    expect(getDemoTeam(team.id)?.members).toHaveLength(1);
    expect(getDemoTeamInvitationPreview(invitation.id)).toBeUndefined();
  });
});
