export default function Pilihan({ type = 'checkbox', name, checked, onChange, label, harga }) {
  return (
    <label className="peraga-bahan">
      <input type={type} name={name} className="sr-only" checked={checked} onChange={onChange} />
      <span className="block font-semibold leading-snug">{label}</span>
      {harga && <span className="block text-sm tabular-nums">{harga}</span>}
    </label>
  );
}
