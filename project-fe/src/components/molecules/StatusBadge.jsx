import Badge from '../atoms/Badge';
import { getStatusTheme } from '../../utils/formatters';

export default function StatusBadge({ status }) {
  const { variant, label } = getStatusTheme(status);
  return <Badge variant={variant}>{label}</Badge>;
}
