/** The six-petal flower from Amnaya's divider line. */
export function Petals({ className = "size-4" }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="-50 -50 100 100" className={`petals shrink-0 ${className}`} fill="currentColor">
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <path key={a} transform={`rotate(${a})`} d="M0 0A46 46 0 0 1 0 -46A46 46 0 0 1 0 0Z" />
      ))}
    </svg>
  );
}
