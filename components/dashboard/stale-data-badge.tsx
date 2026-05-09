export function StaleDataBadge({ status }: { status: string }) {
  return <span className={`badge ${status}`}>{status}</span>;
}
