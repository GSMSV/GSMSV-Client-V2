import type { TeamRole } from './types';

export const teamRoleLabel: Record<TeamRole, string> = {
  leader: '팀장',
  devops: 'DevOps',
  member: '팀원',
};

export const teamRoleName: Record<TeamRole, string> = {
  leader: '팀장',
  devops: 'DevOps 엔지니어',
  member: '일반 팀원',
};
