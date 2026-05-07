# Booking Kelas Frontend

Frontend aplikasi untuk sistem booking ruang kelas, dibangun dengan React + Vite + Tailwind CSS v4.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Aplikasi akan berjalan di `http://localhost:5174` (atau port lain jika 5173 sedang digunakan).

## 📋 Fitur

- ✅ **Autentikasi**: Login & Register dengan JWT
- ✅ **Dashboard**: Interface utama untuk booking
- ✅ **Cek Ketersediaan**: Real-time availability checking
- ✅ **Booking Management**: Create & delete bookings
- ✅ **Protected Routes**: Route guards untuk halaman yang memerlukan auth
- ✅ **Responsive Design**: Mobile-friendly interface

## 🏗️ Tech Stack

- **React** 19.2.0
- **Vite** 7.2.4
- **Tailwind CSS** 4.1.18
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client dengan JWT interceptors
- **Lucide React** - Icon library

## 📁 Struktur Project

```
src/
├── api/
│   └── axios.js              # Axios instance dengan JWT interceptors
├── components/
│   └── ProtectedRoute.jsx    # Route guard component
├── contexts/
│   └── AuthContext.jsx       # Global auth state
├── pages/
│   ├── Login.jsx
│   ├── Register.jsx
│   └── Dashboard.jsx
├── services/
│   ├── auth.service.js       # Auth API calls
│   └── booking.service.js    # Booking API calls
├── utils/
│   └── constants.js          # RUANGAN_LIST & JAM_LIST
├── App.jsx                   # Main app dengan routing
└── main.jsx                  # Entry point
```

## 🔧 Konfigurasi

### Environment Variables

File `.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

Ubah URL sesuai dengan backend API Anda.

## 📖 Cara Penggunaan

### 1. Register Akun Baru

- Kunjungi `/register`
- Isi nama, email, dan password (min 6 karakter)
- Klik "Daftar"
- Otomatis login dan redirect ke Dashboard

### 2. Login

- Kunjungi `/login`
- Masukkan email dan password
- Klik "Login"
- Redirect ke Dashboard

### 3. Membuat Booking

Di Dashboard:
1. Pilih **Tanggal** (minimal hari ini)
2. Pilih **Ruangan** (A101, B202, C303, D404)
3. Pilih **Jam** (slot yang tersedia akan aktif, yang sudah terisi akan disabled)
4. Klik **"Booking Sekarang"**

### 4. Melihat & Menghapus Booking

- Booking Anda akan muncul di panel "Booking Saya"
- Klik tombol **"Hapus"** untuk membatalkan booking

## 🔐 Autentikasi

Aplikasi menggunakan JWT token yang disimpan di `localStorage`:
- Token otomatis ditambahkan ke setiap request via Axios interceptor
- Jika token expired (401), user otomatis logout dan redirect ke `/login`

## 🎨 UI/UX

- **Modern Design**: Gradient backgrounds, rounded corners, shadows
- **Responsive**: Grid layout yang adaptif
- **Loading States**: Visual feedback saat API calls
- **Error Handling**: Pesan error yang jelas untuk user
- **Icons**: Lucide React icons untuk visual yang lebih baik

## 🧪 Testing

Untuk testing manual:
1. Jalankan backend API di `http://localhost:5000`
2. Jalankan frontend dengan `npm run dev`
3. Test flow: Register → Login → Create Booking → View Bookings → Delete Booking

## 📦 Build Production

```bash
npm run build
```

Output akan ada di folder `dist/`.

## 🔗 API Endpoints

Aplikasi ini terhubung ke backend API dengan endpoints:

**Auth**:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

**Booking**:
- `GET /api/bookings` - Get all bookings
- `GET /api/bookings/my` - Get my bookings
- `GET /api/bookings/availability` - Check availability
- `POST /api/bookings` - Create booking
- `DELETE /api/bookings/:id` - Delete booking

Lihat dokumentasi lengkap di `booking-kelas-api/README.md`.

## 📝 Catatan

- Pastikan backend API sudah running sebelum menjalankan frontend
- Jika port 5173 sudah digunakan, Vite akan otomatis mencoba port lain (5174, 5175, dst)
- Token JWT berlaku 7 hari sesuai konfigurasi backend

## 🎉 Selesai!

Aplikasi siap digunakan. Untuk dokumentasi lengkap, lihat file `walkthrough.md` di folder artifacts.
