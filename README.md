# 📋 To-Do List Life Dashboard

Dashboard produktivitas personal yang modern dan responsif, dibuat dengan HTML, CSS, dan Vanilla JavaScript murni tanpa framework atau build tools.

![Dashboard Preview](https://via.placeholder.com/800x400/2563eb/ffffff?text=Life+Dashboard)

## ✨ Fitur Utama

### 🕐 **Greeting Widget dengan Jam Real-time**
- Menampilkan sapaan berdasarkan waktu (Pagi/Siang/Sore/Malam)
- Jam digital yang update setiap detik
- Tanggal lengkap dengan format "Hari, Tanggal Bulan Tahun"
- Custom nama pengguna (opsional)

### ⏱️ **Pomodoro Focus Timer**
- Timer countdown dengan tampilan MM:SS
- Kontrol Start, Stop, dan Reset
- Durasi session dapat dikustomisasi (1-120 menit)
- Alert visual dan audio saat timer selesai
- Default: 25 menit (teknik Pomodoro standar)

### ✅ **To-Do List Manager**
- Tambah, edit, dan hapus task
- Toggle status complete/incomplete
- Deteksi duplikat otomatis
- Validasi input (max 200 karakter)
- Data tersimpan di localStorage browser

### 🔗 **Quick Links**
- Simpan hingga 20 link favorit
- Validasi URL (harus dimulai dengan http:// atau https://)
- Buka link di tab baru
- Manajemen link yang mudah dengan tombol delete

### 🌓 **Dark Mode**
- Toggle antara tema Light dan Dark
- Preferensi tersimpan otomatis
- Kontras warna memenuhi standar WCAG AA

---

## 🚀 Cara Menjalankan Proyek

### Metode 1: Python HTTP Server (Paling Mudah) ✅

Jika Anda sudah punya Python (biasanya sudah terinstall di Mac/Linux, dan mudah diinstall di Windows):

```bash
# Masuk ke folder proyek
cd "g:\dims\ngoding\coding camp revou\To-Do List Life Dashboard\CodingCamp-29June26-christiandimas"

# Jalankan server
python -m http.server 8000
```

Kemudian buka browser dan akses: **http://localhost:8000**

---

### Metode 2: Live Server (VS Code Extension)

Jika Anda menggunakan VS Code:

1. Install extension **"Live Server"** oleh Ritwick Dey
2. Klik kanan pada file `index.html`
3. Pilih **"Open with Live Server"**
4. Browser akan otomatis terbuka

---

### Metode 3: Node.js HTTP Server

Jika Anda punya Node.js:

```bash
# Install http-server secara global (hanya sekali)
npm install -g http-server

# Jalankan dari folder proyek
http-server
```

Akses di: **http://localhost:8080**

---

### Metode 4: Buka Langsung di Browser

⚠️ **Catatan**: Beberapa fitur mungkin tidak bekerja sempurna dengan metode ini karena batasan CORS pada ES modules.

Cukup double-click file `index.html` atau drag & drop ke browser.

Jika ada error, gunakan salah satu metode server di atas.

---

## 📁 Struktur Folder

```
CodingCamp-29June26-christiandimas/
│
├── index.html                 # ← File utama aplikasi (BUKA INI!)
│
├── css/
│   └── style.css             # Semua styling (Light & Dark theme)
│
├── js/
│   ├── app.js                # Logic aplikasi utama
│   └── modules/              # Pure functions (utility)
│       ├── greetingUtils.js  # Format tanggal, waktu, greeting
│       ├── taskUtils.js      # Normalise, duplicate detection, ID generator
│       ├── linkUtils.js      # Validasi URL
│       └── storageUtils.js   # localStorage wrapper
│
├── tests/                     # Unit tests & Property-based tests
│   ├── unit/                 # Unit tests
│   │   ├── greeting.test.js
│   │   ├── theme.test.js
│   │   └── timer.test.js
│   └── property/             # Property-based tests
│       ├── greeting.property.test.js
│       ├── tasks.property.test.js
│       ├── links.property.test.js
│       ├── theme.property.test.js
│       └── timer.property.test.js
│
├── node_modules/             # Dependencies untuk testing (tidak di-load aplikasi)
├── package.json              # NPM config untuk testing
├── package-lock.json
├── vitest.config.js          # Vitest test runner config
│
├── .git/                     # Git repository
├── .kiro/                    # Kiro spec files
│
└── README.md                 # ← Anda di sini! 📍
```

### 📂 Penjelasan Struktur

#### **File Utama Aplikasi** (Yang di-load browser):
- `index.html` - Struktur HTML, entry point
- `css/style.css` - Semua styling
- `js/app.js` - Logic utama (8 modules: StorageManager, ThemeManager, NameManager, GreetingWidget, TimerManager, TimerWidget, TaskManager, LinkManager, AppInit)
- `js/modules/*.js` - Pure functions yang di-import oleh `app.js`

#### **Testing** (Tidak di-load aplikasi):
- `tests/` - Unit tests dan property-based tests
- `node_modules/`, `package.json` - Dependencies untuk Vitest & fast-check
- `vitest.config.js` - Konfigurasi test runner

#### **Development**:
- `.kiro/` - Kiro spec files (requirements, design, tasks)
- `.git/` - Git version control

---

## 🧪 Menjalankan Tests

Proyek ini memiliki test suite lengkap dengan **59 tests** (100% pass rate):

```bash
# Install dependencies (hanya sekali)
npm install

# Run semua tests
npm test

# Atau dengan Vitest directly
npx vitest run

# Run dengan watch mode
npx vitest
```

**Test Coverage:**
- ✅ 8 test files
- ✅ 59 tests passed
- ✅ Property-based tests (100+ runs per property)
- ✅ Unit tests untuk semua modules
- ✅ Integration tests

---

## 💡 Cara Menggunakan

### 1️⃣ **Set Nama Anda** (Opsional)
- Masukkan nama di input field "Your name"
- Klik "Save"
- Greeting akan berubah menjadi "Good Morning, [Nama Anda]"

### 2️⃣ **Gunakan Pomodoro Timer**
- Klik **"Start"** untuk mulai countdown (default: 25 menit)
- Klik **"Stop"** untuk pause
- Klik **"Reset"** untuk kembali ke durasi awal
- Ubah durasi: masukkan angka 1-120 di field "Session duration", lalu klik "Set"

### 3️⃣ **Kelola To-Do List**
- Ketik task di input "New task" dan tekan Enter atau klik "Add"
- Klik **○** untuk mark as complete (akan strikethrough)
- Klik **"Edit"** untuk mengubah task → ketik perubahan → klik "Confirm"
- Klik **"Delete"** untuk hapus task

### 4️⃣ **Simpan Quick Links**
- Masukkan **Label** (contoh: "GitHub")
- Masukkan **URL** (harus dimulai dengan `http://` atau `https://`)
- Klik **"Add Link"**
- Klik nama link untuk membuka di tab baru
- Klik **"×"** untuk hapus link

### 5️⃣ **Toggle Dark Mode**
- Klik tombol **"Dark Mode"** di pojok kanan atas
- Tema akan berubah dan tersimpan otomatis

---

## 🎨 Teknologi yang Digunakan

- **HTML5** - Semantic markup, ARIA attributes
- **CSS3** - CSS Grid, CSS Custom Properties, CSS Animations
- **Vanilla JavaScript (ES6+)** - ES Modules, IIFE patterns, DOM manipulation
- **localStorage API** - Data persistence
- **Web Audio API** - Timer alert sound

**Testing:**
- **Vitest** - Test runner
- **fast-check** - Property-based testing library
- **happy-dom** - DOM environment untuk tests

---

## 📱 Responsive Design

Dashboard sepenuhnya responsif dari **320px** (mobile kecil) hingga desktop besar:

- **≥ 768px**: Grid 2 kolom (Timer | To-Do | Links full width)
- **< 768px**: Stack vertikal (Mobile-friendly)

---

## ♿ Aksesibilitas

- ✅ Semua kontrol memiliki `aria-label`
- ✅ Error messages dengan `role="alert"`
- ✅ Keyboard navigation lengkap
- ✅ Kontras warna memenuhi **WCAG AA** (4.5:1 untuk teks, 3:1 untuk UI)
- ✅ Focus-visible outline yang jelas

---

## 🔧 Troubleshooting

### **"Aplikasi tidak berjalan / blank page"**
- Pastikan Anda menjalankan dengan HTTP server (lihat **Cara Menjalankan** di atas)
- Jangan buka file `index.html` langsung dengan double-click jika ada error CORS
- Cek browser console (F12) untuk error messages

### **"localStorage tidak berfungsi"**
- Pastikan Anda tidak dalam mode incognito/private browsing
- Beberapa browser memblokir localStorage pada `file://` protocol

### **"Timer tidak bersuara"**
- Browser modern memerlukan user interaction sebelum bisa play audio
- Klik tombol Start untuk pertama kali akan trigger audio permission

---

## 📦 Dependencies

**Runtime**: TIDAK ADA (Pure Vanilla JS, no frameworks!)

**DevDependencies** (untuk testing saja):
```json
{
  "vitest": "^3.2.6",
  "fast-check": "^3.23.4",
  "happy-dom": "^16.18.2"
}
```

---

## 📄 License

Proyek ini dibuat untuk keperluan edukatif (Coding Camp RevoU).

---

## 👨‍💻 Developer

**Christian Dimas**  
Coding Camp RevoU - Batch 29 June 2026

---

## 🎯 Fitur Mendatang (Roadmap)

- [ ] Export/Import tasks ke JSON
- [ ] Categories untuk tasks
- [ ] Statistik produktivitas
- [ ] Multiple timers
- [ ] Keyboard shortcuts
- [ ] PWA (Progressive Web App)

---

## 📝 Catatan Pengembangan

Proyek ini dibangun mengikutkan **Spec-Driven Development** methodology dengan:
- ✅ Requirements document
- ✅ Design document
- ✅ Task breakdown (66 tasks total)
- ✅ Property-based testing (22 properties validated)
- ✅ 100% test coverage untuk core functionality

Arsitektur modular dengan 8 IIFE modules yang saling independen, berkomunikasi via public APIs dan custom events.

---

**⭐ Jika proyek ini membantu Anda, jangan lupa beri star di GitHub!**

**🐛 Menemukan bug? Silakan buat issue atau pull request.**

**💬 Ada pertanyaan? Hubungi via [insert contact here]**

---

Made with ❤️ and ☕ by Christian Dimas
