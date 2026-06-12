# 🚀 Deploy MyLife Manager ke GitHub Pages

## Arsitektur

```
GitHub Pages (Frontend) ←→ Google Apps Script (API) ←→ Google Sheets (Database)
```

- **GitHub Pages**: Hosting gratis untuk aplikasi React
- **Google Apps Script**: Backend API gratis dari Google
- **Google Sheets**: Database gratis, bisa dilihat & edit manual

---

## 📋 Langkah 1: Setup Google Apps Script (Backend)

### 1.1 Buat Project Baru
1. Buka [script.google.com](https://script.google.com)
2. Klik **"New Project"**
3. Beri nama: "MyLife Manager API"

### 1.2 Copy Kode Backend
1. Hapus semua isi di `Code.gs`
2. Copy seluruh isi file `GOOGLE_APPS_SCRIPT.js`
3. Paste ke editor

### 1.3 Deploy sebagai Web App
1. Klik **Deploy** → **New deployment**
2. Klik ⚙️ gear icon → pilih **"Web app"**
3. Isi:
   - Description: "MyLife API v1"
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Klik **Deploy**
5. Klik **Authorize access** → pilih akun Google → Allow
6. **COPY URL** yang muncul (simpan baik-baik!)

URL akan seperti:
```
https://script.google.com/macros/s/AKfycbxxxxxxxxx/exec
```

### 1.4 Test API
1. Di Apps Script, klik **Run** → pilih `testSetup`
2. Lihat **Execution log** untuk URL Spreadsheet
3. Buka URL Spreadsheet untuk melihat database

---

## 📋 Langkah 2: Setup Repository GitHub

### 2.1 Buat Repository
1. Buka [github.com](https://github.com) dan login
2. Klik **"+"** → **"New repository"**
3. Isi:
   - Repository name: `mylife-manager`
   - Public (agar bisa pakai GitHub Pages gratis)
4. Klik **Create repository**

### 2.2 Upload Kode

**Opsi A: Via GitHub Web (Mudah)**
1. Di repository baru, klik **"uploading an existing file"**
2. Drag & drop folder `dist` hasil build
3. Commit changes

**Opsi B: Via Git Command**
```bash
# Clone repository
git clone https://github.com/USERNAME/mylife-manager.git
cd mylife-manager

# Copy file dari dist/
cp -r /path/to/dist/* .

# Push ke GitHub
git add .
git commit -m "Initial deploy"
git push origin main
```

### 2.3 Aktifkan GitHub Pages
1. Buka repository di GitHub
2. Klik **Settings** → **Pages** (di sidebar kiri)
3. Source: **Deploy from a branch**
4. Branch: **main** / **master**, folder: **/ (root)**
5. Klik **Save**
6. Tunggu beberapa menit, refresh halaman
7. Akan muncul URL: `https://USERNAME.github.io/mylife-manager`

---

## 📋 Langkah 3: Konfigurasi Aplikasi

### 3.1 Buka Aplikasi
1. Buka `https://USERNAME.github.io/mylife-manager`
2. Klik menu **Pengaturan** ⚙️

### 3.2 Setup Google Sheets
1. Paste URL Google Apps Script yang sudah di-copy tadi
2. Klik **Simpan**
3. Jika berhasil, akan muncul ✅

### 3.3 Setup Groq AI (Gratis)
1. Buka [console.groq.com/keys](https://console.groq.com/keys)
2. Login dengan Google/GitHub
3. Klik **Create API Key**
4. Copy key (mulai dengan `gsk_`)
5. Paste di aplikasi → Simpan

### 3.4 Setup Telegram Bot (Opsional)
1. Chat [@BotFather](https://t.me/BotFather) di Telegram
2. Ketik `/newbot`
3. Ikuti instruksi, dapatkan token
4. Di **Google Apps Script**:
   - Klik ⚙️ **Project Settings**
   - Scroll ke **Script Properties**
   - Add: `TELEGRAM_BOT_TOKEN` = token Anda
   - Add: `GROQ_API_KEY` = key dari Groq
5. Jalankan fungsi `setupTelegramWebhook()`

---

## 🔄 Update Aplikasi

Setiap kali ada update kode:

1. Build ulang: `npm run build`
2. Upload isi folder `dist/` ke GitHub
3. GitHub Pages otomatis update

---

## 🛠️ Troubleshooting

### "CORS Error" saat connect ke Google Sheets
- Pastikan Apps Script sudah di-deploy dengan access "Anyone"
- Coba deploy ulang dengan versi baru

### Data tidak tersimpan
- Cek URL Google Apps Script sudah benar
- Buka Spreadsheet manual untuk verifikasi data

### AI tidak berfungsi
- Pastikan API key Groq sudah benar
- Cek quota di console.groq.com

### Telegram bot tidak respon
- Jalankan ulang `setupTelegramWebhook()`
- Cek Execution log di Apps Script

---

## 📊 Melihat Data di Spreadsheet

1. Buka [Google Sheets](https://sheets.google.com)
2. Cari file "MyLife Manager Data"
3. Anda bisa:
   - Lihat semua data
   - Edit manual jika perlu
   - Export ke Excel/CSV
   - Share ke orang lain (read-only)

---

## 💡 Tips

1. **Bookmark** URL aplikasi dan Spreadsheet
2. **Jangan share** API keys ke publik
3. Data di Spreadsheet = **backup otomatis**
4. Bisa akses dari **HP, tablet, laptop** - anywhere!

---

## 🎉 Selesai!

Aplikasi Anda sekarang:
- ✅ Online di GitHub Pages (GRATIS)
- ✅ Database di Google Sheets (GRATIS)
- ✅ AI Assistant dari Groq (GRATIS)
- ✅ Akses via Telegram (GRATIS)

Total biaya: **Rp 0** 🎊
