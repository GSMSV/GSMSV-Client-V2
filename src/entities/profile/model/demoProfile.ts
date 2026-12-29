import { listDemoTeams } from '../../team/@x/profile';
import { createDemoStore, DEMO_TEAM, DEMO_USER, isDemoFixtureMode, isDemoMode } from '../../../shared/demo';
import { createId } from '../../../shared/lib';

export interface DemoProfile {
  name: string;
  grade: number;
  classNumber: number;
  studentNumber: number;
  major: string;
  email: string;
  userId: string;
  joinedAt: string;
  teamName: string;
  teamRole: string;
  photoDataUrl: string | null;
  github: string | null;
  discordConnected: boolean;
  cliDevices: Array<{ id: string; name: string; platform?: string; lastUsed: string }>;
  accountDeleted: boolean;
  signedOut?: boolean;
};

const seedProfile: DemoProfile = {
  name: DEMO_USER.name,
  grade: 2,
  classNumber: 1,
  studentNumber: 7,
  major: '소프트웨어개발과',
  email: DEMO_USER.email,
  userId: 'user-8hq2m5v7c3kx',
  joinedAt: '2026-03-02',
  teamName: DEMO_TEAM.name,
  teamRole: '팀장',
  photoDataUrl: null,
  github: '@gsm-jimin',
  discordConnected: false,
  cliDevices: [
    { id: 'device-macbook', name: 'MacBook-Air', platform: 'macOS', lastUsed: '마지막 사용 2시간 전' },
    { id: 'device-lab', name: 'lab-pc-12', platform: 'Ubuntu', lastUsed: '마지막 사용 3일 전' },
  ],
  accountDeleted: false,
};

const profileStore = createDemoStore<DemoProfile>({
  slice: 'profile',
  seed: () => isDemoFixtureMode() ? seedProfile : {
    ...seedProfile,
    joinedAt: new Date().toISOString().slice(0, 10),
    teamName: '', teamRole: '', github: null, cliDevices: [],
  },
});

export function getDemoProfile(): DemoProfile | null {
  if (!isDemoMode()) return null;
  const profile = profileStore.get();
  if (isDemoFixtureMode()) return profile;
  const teams = listDemoTeams();
  const team = teams.find(item => item.status === 'approved') ?? teams[0];
  return {
    ...profile,
    teamName: team?.name ?? '',
    teamRole: team?.my_role === 'leader' ? '팀장' : team?.my_role === 'devops' ? 'DevOps' : team?.my_role === 'member' ? '팀원' : '',
  };
}

export function saveDemoProfile(profile: DemoProfile): boolean {
  return isDemoMode() && profileStore.save(profile);
}

export function updateDemoProfile(changes: Partial<DemoProfile>): DemoProfile | null {
  const current = getDemoProfile();
  if (!current) return null;
  const next = { ...current, ...changes };
  return saveDemoProfile(next) ? next : null;
}

export function signOutDemoProfile(): boolean {
  return Boolean(updateDemoProfile({ signedOut: true }));
}

export function resumeDemoProfile(): boolean {
  const profile = getDemoProfile();
  if (!profile) return false;
  if (!profile.accountDeleted) return !profile.signedOut || Boolean(updateDemoProfile({ signedOut: false }));

  return saveDemoProfile({
    ...profile,
    userId: `user-${createId().slice(0, 12)}`,
    joinedAt: new Date().toISOString().slice(0, 10),
    accountDeleted: false,
    signedOut: false,
  });
}
