export {
  isDemoMode,
  isDemoStateKey,
  isDemoFixtureMode,
  getDemoResetGeneration,
  readDemoState,
  resetDemoState,
  startDemoSession,
  stopDemoMode,
  writeDemoState,
} from './model/demoMode';
export {
  consumeDemoFailure,
  DemoSimulatedError,
  simulateDemoRequest,
  waitForDemoLatency,
} from './model/demoSimulation';
