const SISI_MAKS = 1600;

/** Foto kamera HP sering di atas 5 MB. Dikecilkan di browser supaya cepat terkirim. */
export async function kecilkanFoto(file) {
  try {
    const gambar = await createImageBitmap(file);
    const skala = Math.min(1, SISI_MAKS / Math.max(gambar.width, gambar.height));
    const kanvas = document.createElement('canvas');
    kanvas.width = Math.round(gambar.width * skala);
    kanvas.height = Math.round(gambar.height * skala);
    const ctx = kanvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, kanvas.width, kanvas.height);
    ctx.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
    gambar.close();
    const blob = await new Promise((selesai) => kanvas.toBlob(selesai, 'image/jpeg', 0.85));
    return blob ? new File([blob], 'foto.jpg', { type: 'image/jpeg' }) : file;
  } catch {
    return file;
  }
}
