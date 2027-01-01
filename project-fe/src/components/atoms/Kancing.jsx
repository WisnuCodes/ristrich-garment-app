/** Kancing empat lubang untuk tahap yang sudah dilewati. Tahap yang belum hanya lubang kancingnya. */
export default function Kancing({ terpasang, className = '' }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" data-terpasang={terpasang || undefined} className={`kancing ${className}`}>
      <circle cx="16" cy="16" r="14" fill="#fff" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 3.33" />
      <path d="M16 10V22" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
      <g className="kancing-isi" stroke="#1e293b">
        <circle cx="16" cy="16" r="14" fill="#f59e0b" strokeWidth="2" />
        <circle cx="16" cy="16" r="10" fill="none" strokeWidth="1.2" />
        <path d="M13 13 19 19M19 13 13 19" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}
