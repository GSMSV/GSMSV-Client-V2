import { afterEach, describe, expect, it, vi } from 'vitest';
import { visitDemo } from '../../../../shared/testing';
import { updateDemoProfile } from '../../../../entities/profile';
import { getDemoInquiries } from '../../../../entities/demo-workflows';
import { createDemoInquiry, formatDemoInquiryTime, getDemoStudentId, submitDemoInquiry } from './createDemoInquiry';

afterEach(() => { vi.unstubAllGlobals(); });

describe('formatDemoInquiryTime', () => {
  it('formats in Korea time rather than UTC', () => {
    expect(formatDemoInquiryTime(new Date('2026-12-15T15:30:00Z'))).toBe('2026.12.16 00:30');
    expect(formatDemoInquiryTime(new Date('2026-03-02T00:05:00+09:00'))).toBe('2026.03.02 00:05');
  });
});

describe('getDemoStudentId', () => {
  it('pads the student number', () => {
    expect(getDemoStudentId({ grade: 2, classNumber: 1, studentNumber: 7 })).toBe('2107');
    expect(getDemoStudentId({ grade: 3, classNumber: 4, studentNumber: 18 })).toBe('3418');
  });
});

describe('createDemoInquiry', () => {
  it('takes the author from the current profile', () => {
    visitDemo();
    expect(updateDemoProfile({ name: '오세린', grade: 1, classNumber: 2, studentNumber: 5 })).not.toBeNull();
    const inquiry = createDemoInquiry({ content: '  SSH 접속이 안 됩니다  ', vmName: 'my-vm', now: new Date('2026-12-15T15:30:00Z') });
    expect(inquiry).toMatchObject({
      title: 'SSH 접속이 안 됩니다',
      content: 'SSH 접속이 안 됩니다',
      author: '오세린',
      studentId: '1205',
      createdAt: '2026.12.16 00:30',
      vmName: 'my-vm',
      status: '대기 중',
      isMine: true,
    });
    expect(inquiry).not.toHaveProperty('source');
  });

  it('shortens long titles and keeps the source article', () => {
    visitDemo();
    const inquiry = createDemoInquiry({ content: '가'.repeat(60), source: { title: 'SSH 접속', url: '/docs#ssh' } });
    expect(inquiry.title).toBe(`${'가'.repeat(48)}…`);
    expect(inquiry.source).toEqual({ title: 'SSH 접속', url: '/docs#ssh' });
  });
});

describe('submitDemoInquiry', () => {
  it('stores the new inquiry first', () => {
    visitDemo();
    const updated = submitDemoInquiry({ content: '첫 문의' });
    expect(updated?.[0].content).toBe('첫 문의');
    expect(getDemoInquiries()[0].content).toBe('첫 문의');
  });
});
