// Base URL untuk backend ServerNotes (json-server) yang jalan LOKAL di komputer development.
//
// PENTING:
// - Ganti IP di bawah sesuai IP komputer kamu saat menjalankan `npm start` di folder ServerNotes/
//   (cek dengan `ipconfig` di Windows atau `ifconfig`/`ip a` di Mac/Linux).
// - HP/emulator harus berada di jaringan WiFi yang SAMA dengan komputer yang menjalankan server ini.
// - Set ke `null` kalau kamu tidak menjalankan backend sama sekali — aplikasi tetap berfungsi
//   penuh secara offline lewat AsyncStorage, sync ke server ini sifatnya best-effort saja
//   (lihat screens/NotesScreen.js, TambahNoteScreen.js, EditNoteScreen.js, CalendarScreen.js).
export const API_BASE_URL = "http://192.168.1.11:8081";
