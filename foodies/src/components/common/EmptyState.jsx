export default function EmptyState({
  title = "Nothing here yet",
  message = "",
}) {
  return (
    <div className="text-center py-5">
      <h2 className="h5">{title}</h2>
      {message && <p className="text-muted mb-0">{message}</p>}
    </div>
  );
}
