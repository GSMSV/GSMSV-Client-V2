export const formatGb = (mb: number) => new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 1 }).format(mb / 1024);

export function getPath(appId: string, serviceId: string, tab = "deployments") {
  return `/apps/${encodeURIComponent(appId)}/services/${encodeURIComponent(serviceId)}/${tab}`;
}
