import { describe, expect, it } from 'vitest';
import { studentPaths } from './navigation';

describe('student navigation', () => {
  it('uses personal destinations when no team is selected', () => {
    expect(studentPaths(undefined, true)).toEqual({
      home: '/', team: '/teams', apps: '/apps', database: '/databases',
      'vm-create': '/vms/new', serverless: '/serverless', settings: '/settings',
      docs: '/help', support: '/support/inquiries',
    });
  });

  it('keeps the team scope and encodes path and query values once', () => {
    expect(studentPaths('team/a +b', true)).toMatchObject({
      home: '/teams/team%2Fa%20%2Bb',
      team: '/teams/team%2Fa%20%2Bb',
      apps: '/teams/team%2Fa%20%2Bb/apps',
      database: '/databases?owner=team%2Fa%20%2Bb',
      'vm-create': '/teams/team%2Fa%20%2Bb/vms/new',
      settings: '/teams/team%2Fa%20%2Bb/settings',
    });
  });

  it('leaves demo-only destinations unavailable in API mode', () => {
    const paths = studentPaths('team-a', false);
    expect(paths['vm-create']).toBeUndefined();
    expect(paths.support).toBeUndefined();
    expect(paths.database).toBe('/databases?owner=team-a');
  });
});
