# Hasil validasi localhost

Validasi dilakukan pada Windows dengan Python 3.12.10, TensorFlow 2.19.1,
model LSTM/GRU yang sudah tersimpan, serta frontend Vite 5.4.21.

## Hasil

- `python -B -m unittest discover -s tests -v`: **6 pengujian lulus**.
- Kedua model berhasil dimuat dan memprediksi contoh positif/negatif.
- LIME berhasil menghasilkan bobot kata untuk kedua model.
- Upload CSV/TXT, penyaringan baris nonteks, dan pembatasan 200 ulasan berhasil.
- Input JSON tidak valid, CSV kosong, encoding tidak valid, format terlarang,
  dan upload lebih dari 5 MB menghasilkan respons error JSON yang sesuai.
- Pembacaan artefak baseline diuji memakai data sintetis dalam direktori sementara.
  Ini menguji fungsi pembacaan, **bukan** hasil eksperimen baseline yang nyata.
- `run-local.ps1` berhasil membangun frontend dan menjalankan Flask.
- HTTP GET `/`: **200**, dokumen berisi root aplikasi React.
- HTTP GET `/api/health`: **200**, `models_loaded=true`, kosakata 20.000, panjang sequence 80.
- Sintaks Python dan semua sel kode notebook valid. `git diff --check` tidak menemukan error whitespace.

## Batas pemeriksaan

Pengujian ini bukan penghitungan ulang akurasi pada 22.500 data test dan bukan pelatihan ulang.
Notebook belum dijalankan ulang di Colab; output training/baseline nyata tetap perlu disimpan
setelah eksekusi. Perubahan notebook tidak mengubah artefak model/metrik lama.
Build frontend dan respons HTTP telah diperiksa; interaksi visual di browser serta seluruh
ukuran layar belum diuji secara manual. Deployment publik belum dilakukan.

Library Keras/NumPy mengeluarkan peringatan deprecation dan TensorFlow/Keras mengeluarkan
peringatan resource internal saat pengujian; seluruh pengujian tetap lulus tanpa exception.
Peringatan tersebut tidak disembunyikan. Validasi ulang diperlukan jika versi dependensi berubah.
