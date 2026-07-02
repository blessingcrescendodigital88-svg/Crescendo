# AutoEbook Studio Online HP Ready

Versi ini sudah dibuat menjadi **satu aplikasi online**:

```text
HP / Browser → Node backend → OpenAI API → hasil masuk ke editor e-book
```

Anda cukup deploy folder ini ke hosting Node.js seperti Render, Railway, atau VPS. Setelah online, buka URL aplikasi dari HP.

## Yang sudah ditambahkan

- Backend Node/Express (`server.js`)
- Endpoint kesehatan: `/api/health`
- Endpoint AI: `/api/generate-ebook`
- Frontend otomatis memanggil endpoint internal `/api/generate-ebook`
- Tombol baru di tab Brief: **Generate Online GPT**
- Static hosting frontend dari backend yang sama, jadi tidak perlu pisah Netlify + backend
- PWA basic supaya nyaman dibuka dari HP

## Penting soal API key

API key **tidak dimasukkan ke file ZIP** agar tidak bocor. Simpan API key di Environment Variable hosting:

```env
OPENAI_API_KEY=sk-proj-ISI_API_KEY_ANDA
OPENAI_MODEL=gpt-4.1-mini
```

Jika Anda sudah pernah menempelkan API key di chat, segera buat/rotasi key baru di dashboard OpenAI sebelum aplikasi dipakai publik.

## Cara tes lokal di Windows

1. Install Node.js LTS.
2. Rename `.env.example` menjadi `.env`.
3. Isi `OPENAI_API_KEY` di file `.env`.
4. Klik `install-windows.bat`.
5. Klik `start-windows.bat`.
6. Buka browser:

```text
http://localhost:3000
```

## Cara deploy ke Render agar bisa dibuka lewat HP

1. Upload folder ini ke GitHub.
2. Di Render pilih **New → Web Service**.
3. Connect repository GitHub.
4. Setting:

```text
Runtime: Node
Build Command: npm install
Start Command: npm start
```

5. Masuk ke **Environment Variables**, isi:

```env
OPENAI_API_KEY=isi_api_key_baru_anda
OPENAI_MODEL=gpt-4.1-mini
```

6. Deploy.
7. Setelah deploy berhasil, buka URL Render dari HP.

Contoh URL:

```text
https://autoebook-online-hp.onrender.com
```

## Cara pakai dari HP

1. Buka URL aplikasi online.
2. Masuk tab **Brief**.
3. Isi topik, target pembaca, masalah, promise, dan jumlah bab.
4. Klik **Generate Online GPT**.
5. Hasil masuk ke tab **Editor**.
6. Atur desain, preview, lalu Print/Save PDF.

## Troubleshooting

### Error: OPENAI_API_KEY belum diatur
Berarti environment variable belum diisi di hosting atau file `.env` lokal belum dibuat.

### Error 401 / incorrect API key
API key salah, sudah dicabut, atau bukan key API OpenAI yang valid.

### Error server tidur / lama di awal
Hosting gratis biasanya sleep. Tunggu 30-60 detik lalu coba lagi.

### HP tidak bisa membuka localhost
`localhost` hanya untuk perangkat yang menjalankan server. Untuk HP dari mana saja, gunakan URL hosting online.
