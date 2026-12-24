export { DEMO_TEAM, DEMO_USER } from './model/demoIdentity';
export {
  DEMO_STORAGE_VERSION,
  isDemoMode,
  isDemoStateKey,
  isDemoFixtureMode,
  getDemoResetGeneration,
  getDemoStorageGeneration,
  readDemoState,
  resetDemoState,
  startDemoSession,
  stopDemoMode,
  writeDemoState,
} from './model/demoMode';
export {
  createDemoStore,
  DEMO_DATABASE_STATE_CHANGE_EVENT,
  DEMO_SERVERLESS_STATE_CHANGE_EVENT,
  DEMO_STATE_CHANGE_EVENT,
  notifyDemoStateChange,
  subscribeDemoState,
  type DemoStateChangeDetail,
  type DemoStore,
  type DemoStoreOptions,
} from './model/demoStore';
export {
  consumeDemoFailure,
  DemoSimulatedError,
  simulateDemoRequest,
  waitForDemoLatency,
} from './model/demoSimulation';
