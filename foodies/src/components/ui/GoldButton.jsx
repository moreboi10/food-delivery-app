export default function GoldButton({
  as: Component = "button",
  className = "",
  children,
  ...props
}) {
  return (
    <Component
      className={`ui-gold-button ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
}
