export {
  applyDemoMode,
  isDemoMode,
  isDemoStateKey,
  isDemoFixtureMode,
  getDemoResetGeneration,
  readDemoState,
  resetDemoState,
  persistDemoMode,
  stopDemoMode,
  writeDemoState,
} from './demoMode';
export {
  consumeDemoFailure,
  DemoSimulatedError,
  simulateDemoRequest,
  waitForDemoLatency,
} from './demoSimulation';
