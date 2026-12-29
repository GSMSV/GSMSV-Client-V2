import { lazy } from 'react';

export const loadPublicDocs = () => import('./ui/PublicDocsPage');
export const PublicDocsPage = lazy(loadPublicDocs);
export const AuthenticatedDocsPage = lazy(() => import('./ui/AuthenticatedDocsPage'));
