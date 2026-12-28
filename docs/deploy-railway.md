# Memperbaiki deployment Railway

## Penyebab dari log yang diberikan

Gunicorn berhasil bind ke port 8080, tetapi worker gagal boot dengan
`ModuleNotFoundError: No module named 'main'` sebanyak 19 kali.
Modul aplikasi sebenarnya adalah `app.py`, dengan objek Flask `app`.
Perintah yang benar: `gunicorn --config gunicorn.conf.py app:app`.

`main.py` sekarang juga mengekspor objek Flask yang sama agar perintah lama
`gunicorn main:app` tetap dapat bekerja. Root Directory harus menunjuk ke root
repository yang berisi `app.py`, bukan `frontend/`.

## Deployment dengan Dockerfile

Dockerfile membangun React di tahap Node.js, lalu menyalin hasilnya ke image
Python 3.12. Folder `frontend/dist` diabaikan oleh Git, sehingga harus dibangun
saat deployment. Image runtime memuat kode backend serta seluruh folder `models/`.
TensorFlow CPU dan versi library utama disesuaikan dengan lingkungan lokal yang
telah diuji; requirements lokal dan lock PDM tidak diubah.

1. Commit dan push seluruh perubahan ini ke branch GitHub yang terhubung dengan Railway.
2. Pada service Railway, pastikan Root Directory adalah root repository (`/`).
3. Gunakan Dockerfile di root proyek sebagai builder.
4. Hapus custom Start Command agar Docker CMD dipakai, atau set tepat:
   `gunicorn --config gunicorn.conf.py app:app`.
5. Hapus custom Build Command lama jika ada; proses install/build kini ada di Dockerfile.
6. Set Healthcheck Path ke `/api/health`, dengan timeout 300 detik.
7. Deploy commit baru, lalu periksa log build dan runtime.

Tidak perlu menulis `$PORT` dalam Start Command: konfigurasi Gunicorn membaca
variabel `PORT` dari Railway dan bind ke `0.0.0.0`. Satu worker dipakai untuk
menghindari penggandaan model di memori. Timeout worker 180 detik memberi waktu
untuk pemuatan model dan LIME; nilai ini bukan jaminan latency setiap request.

Boot hook memeriksa frontend dan memuat kedua model. Pesan siap:
`HotelSense ready: frontend, LSTM and GRU loaded.`
HTTP `/api/health` harus merespons 200 dan `models_loaded: true`.
Setelah itu uji halaman utama, prediksi, LIME, dan unggahan CSV/TXT pada domain publik.

## Pemeriksaan lokal

```powershell
.\.venv\Scripts\python.exe -B -m unittest discover -s tests -v
```

Jika Docker tersedia, lakukan pengujian Linux/image secara terpisah:

```sh
docker build -t hotelsense .
docker run --rm -p 8080:8080 -e PORT=8080 hotelsense
```

Buka http://localhost:8080 dan http://localhost:8080/api/health.

Gunicorn hanya berjalan pada Linux; pengujian Windows memeriksa import `main:app`,
konfigurasi port, boot hook, model asli, dan API. Pengujian tersebut tidak sama
dengan membangun image Docker atau memverifikasi deployment Railway.

Jika crash berikutnya berbeda, gunakan log deployment terbaru. Log yang diberikan
belum menunjukkan error model, kehabisan memori, atau kegagalan build frontend,
karena worker berhenti sebelum mengimpor kode aplikasi.

Referensi:
- https://docs.railway.com/builds/dockerfiles
- https://docs.railway.com/deployments/start-command
- https://docs.railway.com/deployments/healthchecks

## Hasil verifikasi perubahan ini

Sembilan pengujian integrasi Windows lulus, termasuk alias main:app, port dinamis,
boot hook model, kondisi frontend hilang, prediksi, LIME, batch, dan validasi input.
Docker/WSL tidak tersedia pada komputer pengujian; image Linux dan deployment
Railway belum diverifikasi. Perubahan masih berupa file lokal sampai di-commit
dan di-push ke branch yang digunakan service.
