import { useKabarLangsung } from '../../hooks/useKabarLangsung';

/** Dipasang sekali di App, hanya selama ada yang masuk. */
export default function KabarLangsung() {
  useKabarLangsung();
  return null;
}
