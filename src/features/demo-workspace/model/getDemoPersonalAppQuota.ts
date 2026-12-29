import { demoAppMemoryLimit, demoPersonalAppOwner, getDemoAppQuota } from '../../../entities/app';
import { demoHomeQuota } from '../../../entities/home';
import type { MyQuota } from '../../../entities/quota';

export function getDemoPersonalAppQuota(): MyQuota['app'] {
  const usage = getDemoAppQuota(demoPersonalAppOwner);
  return {
    count: { used: usage.count, limit: usage.limit },
    memory_mb: { used: usage.usedMemory, limit: demoAppMemoryLimit },
    always_on: { ...demoHomeQuota.app.always_on, used: usage.alwaysOn },
  };
}
