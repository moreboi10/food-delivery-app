export default function BrandBadge({ children, className = "" }) {
  return (
    <span className={`brand-badge ${className}`.trim()}>
      {children}
    </span>
  );
}
