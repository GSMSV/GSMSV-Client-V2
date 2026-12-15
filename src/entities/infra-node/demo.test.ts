import { afterEach, describe, expect, it } from 'vitest';
import { deleteDemoAdminVm, getDemoInfraSnapshot, updateDemoAdminVmDetails } from './demo';

// 체험 공간(VM 저장소 기반) 경우는 shared/demo/model/workspaceEmpty.test.ts에서 확인한다.
function visitFixture() {
  const data = new Map<string, string>();
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      location: { search: '?demo=fixture' },
      addEventListener: () => undefined,
      localStorage: {
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => { data.set(key, value); },
        removeItem: (key: string) => { data.delete(key); },
        key: (index: number) => [...data.keys()][index] ?? null,
        get length() { return data.size; },
      },
      sessionStorage: { getItem: () => null, setItem: () => undefined, removeItem: () => undefined },
      dispatchEvent: () => true,
    },
  });
}

afterEach(() => { Reflect.deleteProperty(globalThis, 'window'); });

describe('admin VM edits in Figma fixture mode', () => {
  it('updates and deletes inside the stored infra snapshot', () => {
    visitFixture();
    const target = getDemoInfraSnapshot().resources.find(item => item.name === 'portfolio-api')!;
    expect(getDemoInfraSnapshot().vmDetails[target.grn]).toMatchObject({ externalPorts: 3, httpsDomains: 1 });
    expect(updateDemoAdminVmDetails(target.grn, { purpose: '변경한 목적', retainedSnapshots: 2 })).toBe(true);
    expect(getDemoInfraSnapshot().vmDetails[target.grn]).toMatchObject({ purpose: '변경한 목적', retainedSnapshots: 2 });

    const before = getDemoInfraSnapshot();
    expect(deleteDemoAdminVm(target.grn)).toBe(true);
    const after = getDemoInfraSnapshot();
    expect(after.resources.some(item => item.grn === target.grn)).toBe(false);
    expect(Object.values(after.nodeVms).flat().some(item => item.grn === target.grn)).toBe(false);
    expect(after.vmDetails[target.grn]).toBeUndefined();
    expect(after.expiringGrns).not.toContain(target.grn);
    expect(after.expiringWithinThreeDays).toBe(before.expiringWithinThreeDays - 1);
  });

  it('reports unknown VMs as not saved', () => {
    visitFixture();
    expect(updateDemoAdminVmDetails('grn:missing', { purpose: 'x' })).toBe(false);
    expect(deleteDemoAdminVm('grn:missing')).toBe(false);
  });
});
