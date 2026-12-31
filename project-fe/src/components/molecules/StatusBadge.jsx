import Badge from '../atoms/Badge';
import { getStatusTheme } from '../../utils/formatters';

export default function StatusBadge({ status }) {
  const { variant, label, tahap } = getStatusTheme(status);
  return <Badge variant={variant} tahap={tahap}>{label}</Badge>;
}
