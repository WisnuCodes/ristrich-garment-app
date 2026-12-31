import { useState } from 'react';
import { Link } from 'react-router-dom';
import ListSubheader from '@mui/material/ListSubheader';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ExpandMore from '@mui/icons-material/ExpandMore';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import ManageAccountsOutlined from '@mui/icons-material/ManageAccountsOutlined';
import Inisial from '../atoms/Inisial';
import { useAuthStore } from '../../stores/authStore';

const baris = { minHeight: { xs: 44, sm: 44 }, gap: '12px', px: 2, fontFamily: 'inherit', fontSize: 14, fontWeight: 500, '&&:focus-visible': { outlineOffset: '-2px' } };

export default function MenuAkun() {
  const { user, logout } = useAuthStore();
  const [jangkar, setJangkar] = useState(null);
  const admin = user?.role === 'admin';
  const nama = user?.name?.trim() || 'Akun';
  const tutup = () => setJangkar(null);

  return (
    <>
      <button
        type="button"
        onClick={(e) => setJangkar(e.currentTarget)}
        aria-haspopup="menu"
        aria-expanded={Boolean(jangkar)}
        aria-label={`Menu akun ${nama}`}
        className="flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-lg px-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 aria-expanded:bg-slate-100"
      >
        <Inisial nama={nama} ukuran="kecil" />
        <span className="hidden max-w-28 truncate md:block">{nama.split(/\s+/)[0]}</span>
        <ExpandMore className={`!hidden !text-[18px] text-slate-500 transition-transform motion-reduce:transition-none md:!block ${jangkar ? 'rotate-180' : ''}`} />
      </button>
      <Menu
        className={admin ? 'admin-frame' : ''}
        open={Boolean(jangkar)}
        anchorEl={jangkar}
        onClose={tutup}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        marginThreshold={12}
        slotProps={{
          paper: { sx: { width: 264, mt: '6px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)' } },
          list: { 'aria-label': 'Menu akun', sx: { py: 0.75 } },
        }}
      >
        <ListSubheader disableSticky role="presentation" sx={{ fontFamily: 'inherit', lineHeight: 1.5, px: 2, pt: 1, pb: 1.5, mb: 0.75, borderBottom: '1px solid #e2e8f0' }}>
          <p className="truncate text-sm font-bold text-slate-900">{nama}</p>
          <p className="break-all text-[13px] text-slate-600">{user?.email}</p>
        </ListSubheader>
        <MenuItem component={Link} to="/akun" onClick={tutup} sx={baris}>
          <ManageAccountsOutlined fontSize="small" className="text-slate-500" /> Profil dan kata sandi
        </MenuItem>
        <MenuItem onClick={() => { tutup(); logout(); }} sx={{ ...baris, color: '#9f1239' }}>
          <LogoutOutlined fontSize="small" /> Keluar
        </MenuItem>
      </Menu>
    </>
  );
}
