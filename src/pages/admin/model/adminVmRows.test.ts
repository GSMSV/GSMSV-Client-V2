import { describe, expect, it } from 'vitest';
import { filterVmRows, paginateVmRows, type VmRow } from './adminVmRows';

const rows: VmRow[] = [
  { key: 'a', node: 'a', name: 'Api', ownerEmail: 'owner@example.org', status: 'running', grn: 'vm-a', vmid: 12 },
  { key: 'b', node: 'b', name: 'Cache', ownerEmail: '—', status: '고아 VM', grn: null, vmid: 13 },
];
const filters = { search: '', node: 'all', status: 'all' };

describe('admin VM list', () => {
  it('combines node, status and expiry without matching unowned VMs', () => {
    const expiring = { ...filters, expiringGrns: ['vm-a'] };
    expect(filterVmRows(rows, expiring)).toEqual([rows[0]]);
    expect(filterVmRows(rows, { ...expiring, node: 'b' })).toEqual([]);
    expect(filterVmRows(rows, { ...expiring, status: 'stopped' })).toEqual([]);
    expect(filterVmRows(rows, { ...filters, expiringGrns: [] })).toEqual([]);
  });

  it('finds names, email, identifiers and purposes including VMs without a GRN', () => {
    const details = { 'vm-a': { purpose: 'Study' } };
    for (const search of [' API ', 'owner@', 'vm-a', 'study']) {
      expect(filterVmRows(rows, { ...filters, search, details })).toEqual([rows[0]]);
    }
    expect(filterVmRows(rows, { ...filters, search: '13' })).toEqual([rows[1]]);
  });

  it('keeps the selection on the visible page and clamps after filtering', () => {
    expect(paginateVmRows(rows, 1, 'b').selectedRow).toEqual(rows[1]);
    expect(paginateVmRows(rows, 7, 'missing')).toMatchObject({ safePage: 1, selectedRow: rows[0] });
    expect(paginateVmRows([], 7, 'b')).toEqual({ pageCount: 0, safePage: 1, visibleRows: [], selectedRow: null });
  });
});
