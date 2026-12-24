// Data kontak workshop untuk semua halaman. Email dan PDF memakai project-be/config/workshop.php, ganti keduanya.
export const WA_NOMOR = '6281234567890';
export const TELEPON = '(0271) 789-2244';
export const EMAIL = 'order@ristrich.com';
export const ALAMAT_WORKSHOP = 'Cimahi, Jawa Barat';

export const waLink = (pesan) => `https://wa.me/${WA_NOMOR}?text=${encodeURIComponent(pesan)}`;
