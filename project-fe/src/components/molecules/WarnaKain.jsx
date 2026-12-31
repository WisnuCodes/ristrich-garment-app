export default function WarnaKain({ value }) {
  if (!value) return '-';
  const hexes = value.match(/#[0-9A-Fa-f]{6}/g) || [];
  const teks = value.replace(/\s*\(#[0-9A-Fa-f]{6}\)/g, '');
  return (
    <span className="inline-flex items-start gap-2">
      {hexes.length > 0 && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {hexes.map((hex, i) => (
            <span
              key={hex + i}
              className={`w-5 h-5 rounded-[4px] ring-1 ring-inset ring-black/10 ${i > 0 ? '-ml-1.5' : ''}`}
              style={{ backgroundColor: hex }}
            />
          ))}
        </span>
      )}
      <span>{teks}</span>
    </span>
  );
}
