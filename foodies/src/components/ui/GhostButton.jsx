export default function GhostButton({
  as: Component = "button",
  className = "",
  children,
  ...props
}) {
  return (
    <Component
      className={`ui-ghost-button ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
}
