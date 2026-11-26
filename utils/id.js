// Generate id unik di sisi client, supaya note bisa langsung disimpan ke
// AsyncStorage tanpa menunggu response dari server (local-first).
// Cukup untuk kebutuhan app ini (bukan untuk keperluan yang butuh jaminan
// keunikan lintas-sistem seperti UUID v4 asli).
export function generateId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}
