import { getOperationUrl } from '../../../../shared/api';
import { getSafeRedirect } from '../../../../shared/lib';

export function startDataGsmLogin(returnTo: string | null = null) {
  const query = { redirect: getSafeRedirect(returnTo) };
  window.location.assign(getOperationUrl('startDatagsmLogin', { query }));
}
