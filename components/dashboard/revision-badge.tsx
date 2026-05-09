export function RevisionBadge({ revised }: { revised: boolean }) {
  if (!revised) {
    return null;
  }
  return <span className="badge revised">revised</span>;
}
