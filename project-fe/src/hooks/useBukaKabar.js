import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useKabarStore } from '../stores/kabarStore';

/** Membuka halaman tujuan sebuah kabar dan menandainya dibaca. Kabar chat membuka percakapan. */
export function useBukaKabar() {
  const navigate = useNavigate();
  const admin = useAuthStore((s) => s.user?.role === 'admin');
  const { tandaiDibaca, bukaChat } = useKabarStore.getState();

  return (kabar) => {
    if (kabar.chat) {
      if (admin) navigate('/admin/chat');
      else bukaChat();
      return;
    }
    if (!kabar.dibaca) tandaiDibaca(kabar.id);
    navigate(kabar.tautan);
  };
}
