import type { NavigateFunction } from 'react-router';
import type { DemoVm } from '../../../entities/vm';
import { Button } from '../../../shared/ui/controls';
import { Banner } from '../../../shared/ui/feedback';
import { Octicon } from '../../../shared/ui/icons';

interface VmExpiryBannerProps {
  expiringPersonalVm: DemoVm;
  personalExtensionNotice: string;
  initialExpiry: boolean;
  navigate: NavigateFunction;
  onExtend: () => void;
}

/** 곧 만료되는 개인 VM의 사용 기간 연장 배너. */
export function VmExpiryBanner({ expiringPersonalVm, personalExtensionNotice, initialExpiry, navigate, onExtend }: VmExpiryBannerProps) {
  return <Banner
    title={personalExtensionNotice || `${expiringPersonalVm.name} · ${initialExpiry ? '만료까지 4일' : '사용 기간'}`}
    description={personalExtensionNotice
      ? `${expiringPersonalVm.expiresAt}까지 사용할 수 있습니다.`
      : initialExpiry
        ? '10월 3일 14:00에 만료됩니다. 지금 연장하면 10월 17일까지 사용할 수 있습니다.'
        : `${expiringPersonalVm.expiresAt}에 만료됩니다. 지금 연장하면 14일 더 사용할 수 있습니다.`}
    tone="primary"
    icon={<Octicon name="clock" size={20} />}
    secondaryAction={<Button variant="ghost" icon={<Octicon name="chevron-right" size={16} />} onClick={() => navigate(`/vms/${encodeURIComponent(expiringPersonalVm.id)}`)}>VM 관리</Button>}
    action={<Button variant="primary" disabled={Boolean(personalExtensionNotice)} onClick={onExtend}>{personalExtensionNotice ? '연장 완료' : '14일 연장'}</Button>}
  />;
}
