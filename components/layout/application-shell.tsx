export function ApplicationShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="shell">
      <div className="shell-inner">{children}</div>
    </main>
  );
}
