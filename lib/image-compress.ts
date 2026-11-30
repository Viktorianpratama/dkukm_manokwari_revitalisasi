/**
 * Kompresi gambar KTP di sisi browser agar ukuran akhir ~50-180 KB,
 * hemat kuota 3G dan muat di dokumen privat Firestore (100% Gratis Spark Plan).
 */
export async function compressImageToDataUrl(
  file: File,
  maxWidth = 900,
  initialQuality = 0.72
): Promise<{ dataUrl: string; sizeKb: number }> {
  const imageSrc = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("File gambar tidak valid atau rusak."));
    el.src = imageSrc;
  });

  const ratio = img.width > maxWidth ? maxWidth / img.width : 1;
  const targetWidth = Math.max(1, Math.round(img.width * ratio));
  const targetHeight = Math.max(1, Math.round(img.height * ratio));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Browser tidak mendukung kompresi gambar.");
  }

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  let dataUrl = canvas.toDataURL("image/jpeg", initialQuality);

  // Pastikan ukuran base64 aman di bawah batas dokumen Firestore (target < 450 KB)
  if (dataUrl.length > 450 * 1024) {
    dataUrl = canvas.toDataURL("image/jpeg", 0.5);
  }
  if (dataUrl.length > 600 * 1024) {
    throw new Error(
      "Ukuran gambar setelah kompresi masih terlalu besar. Gunakan foto yang lebih ringkas."
    );
  }

  const sizeKb = Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));
  return { dataUrl, sizeKb };
}
