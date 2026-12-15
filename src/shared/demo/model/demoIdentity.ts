/**
 * 목데이터에서 로그인한 학생과 그 학생이 팀장인 팀. Figma 화면의 예시 계정을 따른다.
 * 목데이터 곳곳에 같은 값을 다시 쓰지 말고 이 상수를 쓴다.
 */
export const DEMO_USER = {
  id: 'demo-student',
  name: '김지민',
  email: 'jimin@example.com',
} as const;

export const DEMO_TEAM = {
  id: 'demo-team',
  name: 'GSM Connect',
} as const;
