# 📱 MyLife Manager - Setup Guide

Panduan lengkap untuk mengintegrasikan Google Sheets, AI (Groq), dan Telegram Bot.

---

## 🗂️ 1. Setup Google Sheets Database

### Langkah-langkah:

1. **Buka Google Apps Script**
   - Kunjungi [script.google.com](https://script.google.com)
   - Klik "New Project"

2. **Copy Kode**
   - Buka file `GOOGLE_APPS_SCRIPT.js` dari folder `public/`
   - Copy seluruh isi file
   - Paste ke editor Google Apps Script (ganti Code.gs)

3. **Deploy sebagai Web App**
   - Klik "Deploy" → "New deployment"
   - Klik ⚙️ → "Web app"
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Klik "Deploy"
   - Copy URL yang diberikan

4. **Test Setup**
   - Jalankan fungsi `testSetup()` di Apps Script
   - Cek log untuk melihat URL Spreadsheet

5. **Paste di Aplikasi**
   - Buka MyLife Manager → Pengaturan
   - Paste URL di bagian "Google Sheets Database"
   - Klik Simpan

---

## 🤖 2. Setup Groq AI (GRATIS!)

### Langkah-langkah:

1. **Daftar Groq**
   - Kunjungi [console.groq.com](https://console.groq.com)
   - Login dengan Google atau GitHub

2. **Buat API Key**
   - Klik "API Keys" di sidebar
   - Klik "Create API Key"
   - Copy key yang dihasilkan (mulai dengan `gsk_`)

3. **Paste di Aplikasi**
   - Buka MyLife Manager → Pengaturan
   - Paste API Key di bagian "Groq AI"
   - Klik Simpan

### Fitur AI:
- 💬 Chat dengan asisten AI
- 📊 Analisis keuangan otomatis
- 📋 Prioritas tugas cerdas
- 💡 Ringkasan dan saran harian

### Limit Gratis:
- 30 request/menit
- Model: Llama 3.3 70B (sangat powerful!)
- Unlimited usage

---

## 📱 3. Setup Telegram Bot

### Langkah-langkah:

1. **Buat Bot di BotFather**
   - Buka Telegram, cari [@BotFather](https://t.me/BotFather)
   - Ketik `/newbot`
   - Ikuti instruksi (beri nama dan username)
   - Copy token yang diberikan

2. **Simpan Token di Apps Script**
   - Buka Google Apps Script project Anda
   - Klik ⚙️ Project Settings
   - Scroll ke "Script Properties"
   - Klik "Add script property"
   - Name: `TELEGRAM_BOT_TOKEN`
   - Value: Token bot Anda
   - Klik Save

3. **Simpan Groq Key di Apps Script** (untuk AI di Telegram)
   - Tambah property lagi:
   - Name: `GROQ_API_KEY`
   - Value: API key dari Groq
   - Klik Save

4. **Setup Webhook**
   - Di Google Apps Script
   - Jalankan fungsi `setupTelegramWebhook()`
   - Cek log untuk konfirmasi

5. **Test Bot**
   - Buka bot Anda di Telegram
   - Ketik `/start`
   - Bot harus merespons!

### Perintah Bot:

| Perintah | Fungsi |
|----------|--------|
| `/start` | Tampilkan bantuan |
| `/tugas` | Lihat tugas pending |
| `/selesai [nomor]` | Tandai tugas selesai |
| `/tambahtugas [judul]` | Tambah tugas baru |
| `/keuangan` | Ringkasan keuangan |
| `/pengeluaran [jumlah] [kategori] [desc]` | Catat pengeluaran |
| `/pemasukan [jumlah] [kategori] [desc]` | Catat pemasukan |
| `/ai [pertanyaan]` | Tanya AI |
| `/ringkasan` | Ringkasan harian AI |

### Contoh Penggunaan:

```
/tambahtugas Meeting dengan klien
✅ Tugas ditambahkan: Meeting dengan klien

/pengeluaran 50000 Makanan Makan siang
✅ Pengeluaran dicatat:
💸 Rp 50,000
📂 Makanan
📝 Makan siang

/ai Bagaimana kondisi keuangan saya bulan ini?
🤖 Berdasarkan data Anda...
```

---

## 🔧 Troubleshooting

### Google Sheets tidak tersambung:
1. Pastikan Apps Script sudah di-deploy
2. Pastikan access: "Anyone"
3. Coba re-deploy dengan versi baru

### AI tidak merespons:
1. Cek API key sudah benar
2. Pastikan tidak melebihi rate limit (30 req/menit)
3. Coba refresh halaman

### Telegram bot tidak merespons:
1. Pastikan token benar di Script Properties
2. Jalankan `setupTelegramWebhook()` lagi
3. Cek log di Apps Script untuk error

---

## 📊 Struktur Data di Spreadsheet

Aplikasi akan membuat sheet berikut:
- `tasks` - Tugas harian
- `transactions` - Transaksi keuangan
- `projects` - Proyek bisnis
- `goals` - Target dan goals
- `notes` - Catatan
- `habits` - Kebiasaan
- `events` - Kalender/agenda

---

## 💡 Tips

1. **Sinkronisasi Manual**
   - Klik "Sinkronkan" di halaman Pengaturan untuk memastikan semua data tersimpan

2. **Backup Data**
   - Data tersimpan di Google Sheets, jadi otomatis terbackup!
   - Bisa akses spreadsheet langsung untuk edit manual

3. **Multi Device**
   - Gunakan URL yang sama di device berbeda
   - Atau akses via Telegram dari mana saja!

4. **AI Context**
   - AI bisa melihat semua data Anda
   - Tanya hal spesifik seperti "berapa total pengeluaran makanan bulan ini?"

---

## 🚀 Selamat!

Aplikasi MyLife Manager Anda sekarang:
- ✅ Tersimpan di Google Sheets
- ✅ Dilengkapi AI Assistant
- ✅ Bisa diakses via Telegram

Enjoy managing your life! 🎉
