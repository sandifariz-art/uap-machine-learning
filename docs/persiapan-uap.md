# Persiapan demonstrasi UAP

## Status saat ini

Aplikasi disiapkan untuk localhost. Localhost bukan link live demo publik.
Deployment publik, pengisian spreadsheet, pemeriksaan keunikan topik, dan demonstrasi
kepada asisten tetap harus diselesaikan sebelum pengumpulan akhir sesuai modul.

## Langkah demonstrasi

1. Dari root proyek jalankan `powershell -ExecutionPolicy Bypass -File .\run-local.ps1`.
2. Buka http://127.0.0.1:5000 dan pastikan indikator model siap.
3. Buka Predict Sentiment; coba ulasan positif, negatif, dan campuran.
4. Tunjukkan hasil kedua model dan penjelasan LIME untuk masing-masing model.
5. Upload `examples/reviews.csv` pada Batch Check, lalu unduh hasilnya.
6. Buka Model Report untuk tabel metrik, kurva training, dan confusion matrix.
7. Buka Dataset & EDA dan Fine-Tuning Log; jelaskan status bukti baseline secara jujur.

## Bukti pelatihan

- Jalankan notebook di Colab dan simpan salinan beserta output eksekusi.
- Set `RUN_BASELINE = True` untuk membandingkan baseline dengan konfigurasi akhir.
- Kedua konfigurasi menggunakan split dan vocabulary yang sama. Seed diatur, tetapi
  hasil tidak dijamin identik antar perangkat/versi library.
- Notebook mengekspor `experiment_results.json` dan model baseline hanya bila baseline dijalankan.
- Ekstrak seluruh artefak dari run yang sama ke `models/`; jangan mencampur model,
  vocabulary, config, dan metrik dari run berbeda. Restart Flask setelah mengganti artefak.
- Perubahan padding dan patience dilakukan bersamaan; jangan menyimpulkan padding
  sebagai satu-satunya penyebab peningkatan. Untuk mengisolasinya, lakukan eksperimen tambahan
  dengan hanya satu faktor berubah.

## Pokok penjelasan kepada asisten

- Target adalah dua kelas; label Netral / Campuran di UI adalah peringatan skor ambigu.
- Label berasal dari kolom Positive_Review dan Negative_Review, bukan Reviewer_Score.
- Kosakata dibangun dari train saja. Split 105.000 / 22.500 / 22.500.
- Negasi dipertahankan; angka/tanda baca dihapus; 80 token pertama dipakai, PAD di awal.
- LSTM memiliki cell state dan tiga gerbang; GRU memiliki dua gerbang dan parameter lebih sedikit.
- Precision/recall/F1 yang dilaporkan menggunakan kelas positif sebagai kelas target.
- GRU unggul tipis pada accuracy/F1; LSTM pada precision/AUC menurut hasil tersimpan.
- Waktu training berasal dari run dengan jumlah epoch berbeda. Itu bukan bukti perbandingan
  kecepatan per epoch atau per perangkat yang setara.
- Waktu inferensi batch di notebook tidak sama dengan latency satu request web, yang juga
  mencakup overhead dan bisa menjalankan LIME.
- LIME merupakan pendekatan lokal, bukan bukti sebab-akibat atau jaminan kebenaran prediksi.
- Dataset seimbang dan domain hotel tidak menjamin hasil yang sama pada bahasa/domain lain.
- Dedup dilakukan per kelas sebelum split; ini belum membuktikan bebas overlap lintas kelas,
  hotel, atau sumber review. Hindari klaim bebas seluruh jenis data leakage.

## Pemeriksaan akhir

- Jalankan `.\.venv\Scripts\python.exe -m unittest discover -s tests -v`.
- Pastikan model, notebook, sumber frontend, dan dokumentasi ada di GitHub.
- Tambahkan URL deployment ke README dan spreadsheet setelah tersedia.
- Verifikasi topik sesuai spreadsheet dan tidak identik dengan peserta lain.
- Uji URL publik dari perangkat lain sebelum demonstrasi.
