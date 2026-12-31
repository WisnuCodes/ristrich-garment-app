/** Memecah judul menjadi kata yang naik satu per satu dari balik garisnya. Geraknya diatur kelas di elemen judul. */
export default function Kata({ children }) {
  return children.split(' ').flatMap((kata, i) => [
    i > 0 && ' ',
    <span key={i} className="kata"><span style={{ '--k': i }}>{kata}</span></span>,
  ]);
}
