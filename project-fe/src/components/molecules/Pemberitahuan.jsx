import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';

export default function Pemberitahuan({ sukses = false, children }) {
  if (!children) return null;
  const Ikon = sukses ? CheckCircleOutlined : ErrorOutlineOutlinedIcon;
  return (
    <div
      role={sukses ? 'status' : 'alert'}
      className={`p-3 rounded-lg border text-sm flex items-start gap-2 ${
        sukses ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-800'
      }`}
    >
      <Ikon sx={{ fontSize: 18, mt: '1px' }} />
      <span>{children}</span>
    </div>
  );
}
