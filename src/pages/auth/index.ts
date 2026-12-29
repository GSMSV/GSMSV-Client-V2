import { lazy } from 'react';

export const LoginPage = lazy(() => import('./ui/LoginPage'));
export const CliLoginApprovalDemoPage = lazy(() => import('./ui/CliLoginApprovalDemoPage'));
export const CliLoginEntryDemoPage = lazy(() => import('./ui/CliLoginEntryDemoPage'));
export { loginCallbackLoader } from './model/loginCallbackLoader';
export const loadRoleSelection = () => import('./ui/RoleSelectionDemoPage');
