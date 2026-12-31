import Button from './Button';
import { IkonCek } from './ikon';

const VARIAN = { primary: 'accent', danger: 'halus-bahaya', subtle: 'halus', link: 'ghost' };

/** Tombol panel admin: bentuknya sama dengan situs, dengan tombol simpan berikon centang. */
export default function AdminButton({ variant = 'secondary', compact = false, type = 'button', children, ...props }) {
  return (
    <Button {...props} type={type} variant={VARIAN[variant] || variant} size={compact ? 'sm' : 'md'}
      className={`admin-action ${props['aria-label'] ? 'tombol-ikon' : ''}`}>
      {type === 'submit' && <IkonCek />}{children}
    </Button>
  );
}
