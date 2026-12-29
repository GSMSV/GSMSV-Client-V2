import type { AdminResource, InfraNode, NodeVm } from './model/types';
import { getDemoVmState, removeDemoVm, saveDemoVmState } from '../vm/@x/infra-node';
import { DEMO_TEAM, DEMO_USER, isDemoFixtureMode, readDemoState, writeDemoState } from '../../shared/demo';

export interface DemoInfraFailure {
  name: string;
  reason: string;
  occurredAt: string;
  category: string;
  vmGrn: string | null;
}

export interface DemoInfraSnapshot {
  nodes: InfraNode[];
  resources: AdminResource[];
  nodeVms: Record<string, NodeVm[]>;
  nodeKinds: Record<string, string>;
  creationInProgress: number;
  expiringWithinThreeDays: number;
  expiringToday: number;
  deletionGrace: number;
  recentFailures: DemoInfraFailure[];
  expiringGrns: string[];
  vmDetails: Record<string, DemoVmDetails>;
}

export interface DemoVmDetails {
  ownerName: string;
  expiresAt: string;
  purpose: string;
  tier: string;
  vcpu: number;
  ramGb: number;
  diskGb: number;
  os: string;
  createdAt: string;
  uptime: string;
  sshUser: string;
  internalIp: string;
  sshCommand: string;
  initialPassword: string;
  autoSnapshot: boolean;
  retainedSnapshots: number;
  externalPorts: number;
  externalPortLimit: number;
  httpsDomains: number;
  httpsDomainLimit: number;
}

const nodes: InfraNode[] = [
  {
    node: 'node-01', online: true,
    usage: { cpu_percent: 34, memory_used_gb: 39.68, memory_total_gb: 64, uptime_sec: 18 * 86_400 + 6 * 3_600 },
    allocation: { vcpu: { allocated: 28, allocatable: 48 }, ram_gb: { allocated: 40, allocatable: 64 }, ssd_gb: { allocated: 420, allocatable: 800 } },
    clone_queue_length: 1,
  },
  {
    node: 'node-02', online: true,
    usage: { cpu_percent: 21, memory_used_gb: 30.72, memory_total_gb: 64, uptime_sec: 12 * 86_400 + 3 * 3_600 },
    allocation: { vcpu: { allocated: 20, allocatable: 48 }, ram_gb: { allocated: 31, allocatable: 64 }, ssd_gb: { allocated: 350, allocatable: 800 } },
    clone_queue_length: 2,
  },
  {
    node: 'node-03', online: false,
    usage: { cpu_percent: 0, memory_used_gb: 0, memory_total_gb: 0, uptime_sec: 0 },
    allocation: { vcpu: { allocated: 0, allocatable: 0 }, ram_gb: { allocated: 0, allocatable: 0 }, ssd_gb: { allocated: 0, allocatable: 0 } },
    clone_queue_length: 0,
  },
];

const vmSeeds = [
  ['portfolio-api', 'node-01', DEMO_USER.email, '실행 중', 'running'],
  ['meal-web', 'node-01', 'seojun@example.com', '실행 중', 'running'],
  ['club-storage', 'node-01', 'jiwoo@example.com', '만료 정지', 'stopped'],
  ['study-api', 'node-01', 'doyun@example.com', '실행 중', 'running'],
  ['image-worker', 'node-01', DEMO_USER.email, '실행 중', 'running'],
  ['notice-api', 'node-01', 'seojun@example.com', '실행 중', 'running'],
  ['club-web', 'node-01', 'jiwoo@example.com', '정지됨', 'stopped'],
  ['attendance-api', 'node-01', 'doyun@example.com', '실행 중', 'running'],
  ['portfolio-db', 'node-01', DEMO_USER.email, '실행 중', 'running'],
  ['weather-worker', 'node-01', 'seojun@example.com', '실행 중', 'running'],
  ['school-map', 'node-01', 'jiwoo@example.com', '실행 중', 'running'],
  ['schedule-api', 'node-01', 'doyun@example.com', '실행 중', 'running'],
  ['project-docs', 'node-01', DEMO_USER.email, '실행 중', 'running'],
  ['image-cache', 'node-01', 'seojun@example.com', '실행 중', 'running'],
  ['connect-api', 'node-02', DEMO_TEAM.name, '실행 중', 'running'],
  ['connect-db', 'node-02', DEMO_TEAM.name, '실행 중', 'running'],
  ['connect-web', 'node-02', DEMO_TEAM.name, '실행 중', 'running'],
  ['team-bot', 'node-02', DEMO_TEAM.name, '실행 중', 'running'],
  ['deploy-runner', 'node-02', DEMO_TEAM.name, '정지됨', 'stopped'],
  ['docs-preview', 'node-02', DEMO_TEAM.name, '실행 중', 'running'],
  ['monitoring', 'node-02', DEMO_TEAM.name, '실행 중', 'running'],
  ['student-api', 'node-02', DEMO_USER.email, '실행 중', 'running'],
  ['cron-worker', 'node-02', 'seojun@example.com', '실행 중', 'running'],
  ['mail-relay', 'node-02', 'jiwoo@example.com', '정지됨', 'stopped'],
] as const;

const resources: AdminResource[] = vmSeeds.map(([name, node, owner, status, power], index) => ({
  grn: `grn:gsmsv:vm:demo-${String(index + 1).padStart(3, '0')}`,
  type: 'vm', name, node,
  vmid: index < 14 ? 191 + index : 301 + index - 14,
  owner_email: owner,
  status,
  power_state: power,
}));

const featuredVmDetails: Record<string, Pick<DemoVmDetails, 'ownerName' | 'expiresAt' | 'purpose' | 'vcpu' | 'ramGb' | 'diskGb' | 'createdAt' | 'uptime' | 'internalIp' | 'sshCommand'>> = {
  'portfolio-api': { ownerName: DEMO_USER.name, expiresAt: '2026.10.03 14:00', purpose: '포트폴리오 프로젝트의 API 서버 운영', vcpu: 2, ramGb: 4, diskGb: 20, createdAt: '2026.09.26 14:00', uptime: '2일 19시간', internalIp: '10.20.0.104', sshCommand: 'ssh ubuntu@ssh.gsmsv.site -p 32104' },
  'meal-web': { ownerName: '이서준', expiresAt: '2026.10.01 14:00', purpose: '급식 알림 서비스', vcpu: 2, ramGb: 4, diskGb: 20, createdAt: '2026.09.24 11:20', uptime: '4일 21시간', internalIp: '10.20.0.105', sshCommand: 'ssh ubuntu@ssh.gsmsv.site -p 32105' },
  'club-storage': { ownerName: '박지우', expiresAt: '2026.09.28 14:00', purpose: '동아리 모집 자료 보관', vcpu: 2, ramGb: 4, diskGb: 20, createdAt: '2026.09.21 09:40', uptime: '만료로 정지됨', internalIp: '10.20.0.106', sshCommand: 'ssh ubuntu@ssh.gsmsv.site -p 32106' },
  'connect-api': { ownerName: `팀 ${DEMO_TEAM.name}`, expiresAt: '2026.10.30 14:00', purpose: `${DEMO_TEAM.name} API 서버 운영`, vcpu: 4, ramGb: 8, diskGb: 60, createdAt: '2026.09.30 10:00', uptime: '1일 23시간', internalIp: '10.20.1.101', sshCommand: 'ssh ubuntu@ssh.gsmsv.site -p 32201' },
};

const vmDetails = Object.fromEntries(resources.map((resource, index) => {
  const featured = featuredVmDetails[resource.name];
  const ownerName = featured?.ownerName ?? (resource.owner_email === DEMO_TEAM.name
    ? `팀 ${DEMO_TEAM.name}`
    : ({ [DEMO_USER.email]: DEMO_USER.name, 'seojun@example.com': '이서준', 'jiwoo@example.com': '박지우', 'doyun@example.com': '한도윤' }[resource.owner_email] ?? resource.owner_email));
  const createdAt = featured?.createdAt ?? `2026.09.${String(18 + (index % 12)).padStart(2, '0')} 10:00`;
  const port = 32104 + index;
  return [resource.grn, {
    ownerName,
    expiresAt: featured?.expiresAt ?? `2026.10.${String(5 + (index % 25)).padStart(2, '0')} 14:00`,
    purpose: featured?.purpose ?? `${resource.name} 서비스 개발 및 운영`,
    tier: resource.node === 'node-02' ? 'GPU Node' : 'Standard',
    vcpu: featured?.vcpu ?? (resource.node === 'node-02' ? 4 : 2),
    ramGb: featured?.ramGb ?? (resource.node === 'node-02' ? 8 : 4),
    diskGb: featured?.diskGb ?? (resource.node === 'node-02' ? 60 : 20),
    os: 'Linux Ubuntu 22.04 LTS',
    createdAt,
    uptime: featured?.uptime ?? `${1 + (index % 3)}일 ${4 + (index % 20)}시간`,
    sshUser: 'ubuntu',
    internalIp: featured?.internalIp ?? `10.20.${resource.node === 'node-02' ? '1' : '0'}.${100 + index}`,
    sshCommand: featured?.sshCommand ?? `ssh ubuntu@ssh.gsmsv.site -p ${port}`,
    initialPassword: '[REDACTED]',
    autoSnapshot: true,
    retainedSnapshots: 1,
    externalPorts: index === 0 ? 3 : 1 + (index % 3),
    externalPortLimit: 30,
    httpsDomains: index === 0 ? 1 : index % 2,
    httpsDomainLimit: 2,
  } satisfies DemoVmDetails];
}));

function nodeVms(node: string, count: number): NodeVm[] {
  return resources.filter(resource => resource.node === node).slice(0, count).map((resource, index) => ({
    vmid: resource.vmid ?? index + 1,
    proxmox_name: resource.name,
    classification: resource.name === 'club-storage' ? 'orphan' : 'managed',
    grn: resource.grn,
  }));
}

const snapshot: DemoInfraSnapshot = {
  nodes,
  resources,
  nodeVms: { 'node-01': nodeVms('node-01', 14), 'node-02': nodeVms('node-02', 10), 'node-03': [] },
  nodeKinds: { 'node-01': '일반', 'node-02': '팀 GPU', 'node-03': '조회 실패' },
  creationInProgress: 1,
  expiringWithinThreeDays: 4,
  expiringToday: 1,
  deletionGrace: 1,
  recentFailures: [
    { name: 'study-api', reason: 'Node의 사용 가능한 자원이 부족합니다.', occurredAt: '2분 전 · 용량 부족', category: 'quota', vmGrn: null },
    { name: 'image-worker', reason: '생성 중 내부 오류가 발생했습니다.', occurredAt: '28분 전 · 내부 오류', category: 'internal', vmGrn: null },
  ],
  expiringGrns: resources.filter(resource => ['portfolio-api', 'meal-web', 'club-storage', 'connect-api'].includes(resource.name)).map(resource => resource.grn),
  vmDetails,
};

export function getDemoInfraSnapshot(): DemoInfraSnapshot {
  const empty: DemoInfraSnapshot = {
    nodes: [], resources: [], nodeVms: {}, nodeKinds: {}, creationInProgress: 0,
    expiringWithinThreeDays: 0, expiringToday: 0, deletionGrace: 0,
    recentFailures: [], expiringGrns: [], vmDetails: {},
  };
  if (isDemoFixtureMode()) return readDemoState('admin.infraSnapshot', structuredClone(snapshot));
  const saved = readDemoState('admin.infraSnapshot', empty);
  const vms = getDemoVmState().vms;
  return {
    ...saved,
    resources: vms.map(vm => ({
      grn: vm.grn, type: 'vm', name: vm.name, node: 'V1 VM', vmid: null,
      owner_email: vm.owner === 'team' ? vm.teamName ?? vm.teamId ?? '' : vm.creator,
      status: vm.status === 'queued' ? 'creating' : 'active',
      power_state: vm.status === 'running' ? 'running' : 'stopped',
    })),
    creationInProgress: vms.filter(vm => vm.status === 'queued').length,
    vmDetails: Object.fromEntries(vms.map(vm => [vm.grn, {
      ownerName: vm.owner === 'team' ? vm.teamName ?? vm.creator : vm.creator,
      expiresAt: vm.expiresAt, purpose: vm.purpose, tier: vm.nodeType,
      vcpu: vm.cpu, ramGb: vm.memory, diskGb: vm.disk, os: vm.os,
      createdAt: vm.createdAt, uptime: vm.status === 'running' ? '실행 중' : '정지',
      sshUser: vm.sshUser, internalIp: '—',
      sshCommand: (vm.sshPort ? `ssh ${vm.sshUser}@ssh.gsmsv.site -p ${vm.sshPort}` : ''), initialPassword: vm.password,
      autoSnapshot: vm.autoSnapshots, retainedSnapshots: vm.snapshotRetention ?? vm.snapshots.length,
      externalPorts: vm.sshPort ? 1 : 0, externalPortLimit: 30,
      httpsDomains: 0, httpsDomainLimit: 2,
    } satisfies DemoVmDetails])),
  };
}

export function saveDemoInfraSnapshot(next: DemoInfraSnapshot): boolean {
  return writeDemoState('admin.infraSnapshot', next);
}

export function setDemoAdminVmPower(grn: string, powerState: 'running' | 'stopped'): boolean {
  if (isDemoFixtureMode()) {
    const snapshot = getDemoInfraSnapshot();
    if (!snapshot.resources.some(resource => resource.grn === grn)) return false;
    return saveDemoInfraSnapshot({
      ...snapshot,
      resources: snapshot.resources.map(resource => resource.grn === grn
        ? { ...resource, power_state: powerState, status: powerState === 'running' ? '실행 중' : '정지됨' }
        : resource),
    });
  }
  const state = getDemoVmState();
  if (!state.vms.some(vm => vm.grn === grn)) return false;
  return saveDemoVmState({ ...state, vms: state.vms.map(vm => vm.grn === grn ? { ...vm, status: powerState } : vm) });
}

/** 관리자 VM 상세에서 바꿀 수 있는 운영 정보. */
export type DemoAdminVmDetailsPatch = Partial<Pick<DemoVmDetails, 'purpose' | 'autoSnapshot' | 'retainedSnapshots'>>;

/**
 * 관리자 VM 상세의 사용 목적·자동 Snapshot 설정을 저장한다.
 * 체험 공간에서는 관리자 스냅샷이 VM 저장소에서 다시 만들어지므로 VM 저장소에 직접 쓴다.
 */
export function updateDemoAdminVmDetails(grn: string, patch: DemoAdminVmDetailsPatch): boolean {
  if (isDemoFixtureMode()) {
    const snapshot = getDemoInfraSnapshot();
    const details = snapshot.vmDetails[grn];
    if (!details) return false;
    return saveDemoInfraSnapshot({ ...snapshot, vmDetails: { ...snapshot.vmDetails, [grn]: { ...details, ...patch } } });
  }
  const state = getDemoVmState();
  if (!state.vms.some(vm => vm.grn === grn)) return false;
  return saveDemoVmState({
    ...state,
    vms: state.vms.map(vm => vm.grn === grn
      ? {
        ...vm,
        ...(patch.purpose !== undefined && { purpose: patch.purpose }),
        ...(patch.autoSnapshot !== undefined && { autoSnapshots: patch.autoSnapshot }),
        ...(patch.retainedSnapshots !== undefined && { snapshotRetention: patch.retainedSnapshots }),
      }
      : vm),
  });
}

/** 관리자가 VM을 삭제한다. 체험 공간에서는 VM 저장소에서 지워 새로고침 뒤에도 되살아나지 않는다. */
export function deleteDemoAdminVm(grn: string): boolean {
  if (isDemoFixtureMode()) {
    const snapshot = getDemoInfraSnapshot();
    if (!snapshot.resources.some(resource => resource.grn === grn)) return false;
    const vmDetails = { ...snapshot.vmDetails };
    delete vmDetails[grn];
    return saveDemoInfraSnapshot({
      ...snapshot,
      resources: snapshot.resources.filter(resource => resource.grn !== grn),
      nodeVms: Object.fromEntries(Object.entries(snapshot.nodeVms).map(([node, items]) => [node, items.filter(item => item.grn !== grn)])),
      vmDetails,
      expiringGrns: snapshot.expiringGrns.filter(item => item !== grn),
      expiringWithinThreeDays: Math.max(0, snapshot.expiringWithinThreeDays - Number(snapshot.expiringGrns.includes(grn))),
    });
  }
  const state = getDemoVmState();
  const target = state.vms.find(vm => vm.grn === grn);
  if (!target) return false;
  return saveDemoVmState(removeDemoVm(state, target));
}
