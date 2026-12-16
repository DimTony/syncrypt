export default function Status({ children }: { children: string }) {
  const key = children.toLowerCase().replace(" ", "-");
  return (
    <span className={`status status-${key}`}>
      <span className="status-dot" />
      <span>{children}</span>
    </span>
  );
}
