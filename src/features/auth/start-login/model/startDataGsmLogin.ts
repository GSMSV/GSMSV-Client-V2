import { getApiUrl } from '../../../../shared/api';

export function startDataGsmLogin() {
  const authorizeUrl = getApiUrl('/api/v2/auth/datagsm/authorize?redirect=%2F');

  window.location.assign(authorizeUrl);
}
