/** Nom « G.I.E.E.B.I » dans la police du logo (Abril Fatface), points en rouge. */
export function BrandName({ className = "" }: { className?: string }) {
  const letters = ["G", "I", "E", "E", "B", "I"];
  return (
    <span className={`brand-name ${className}`}>
      <span className="sr-only">G.I.E.E.B.I</span>
      {letters.map((l, i) => (
        <span key={i} aria-hidden="true">
          {l}
          {i < letters.length - 1 && <i>.</i>}
        </span>
      ))}
    </span>
  );
}
