# Klasifikasi Sentimen Ulasan Hotel Berbahasa Inggris Menggunakan LSTM dan GRU Berbasis Web

**Nama:** Sandi Fariz Ahmadi  
**NIM:** 202310370311076  
**Kelas:** Machine Learning 7B (UAP / Module Final Exam)

---

## 1. Project Description

Aplikasi web AI ini mengklasifikasikan sentimen ulasan hotel berbahasa Inggris (Positif vs Negatif) dengan membandingkan dua arsitektur Recurrent Neural Network (**LSTM** dan **GRU**), dilengkapi fitur **Explainable AI (LIME)** untuk menjelaskan kata-kata yang paling memengaruhi hasil prediksi serta fitur prediksi batch (CSV/TXT).

### Dataset
- **Sumber:** [515K Hotel Reviews Data in Europe (Kaggle)](https://www.kaggle.com/datasets/jiashenliu/515k-hotel-reviews-data-in-europe)
- **Ukuran Mentah:** 515.738 baris dan 17 kolom.
- **Pembersihan & Skema Data:**
  - Memisahkan teks dari `Positive_Review` (label `1`) dan `Negative_Review` (label `0`).
  - Memfilter placeholder dan *noise* seperti `"No Positive"`, `"No Negative"`, `"nothing"`, `"n a"`, `"none"`, `"all good"`, `"no complaints"`, serta teks $< 3$ kata.
  - Menggunakan **150.000 sampel seimbang** (75.000 Positif + 75.000 Negatif) yang memenuhi batas minimum modul (50.000 data teks).
  - *Stratified split* **70% Train / 15% Validation / 15% Test** sebelum membangun kosakata untuk mencegah kebocoran kosakata dari validation/test. Ini belum memverifikasi overlap lintas kelas atau hotel.

---

## 2. Installation Steps

### A. Training Model di Google Colab
1. Buka `notebooks/train_lstm_gru_colab.ipynb` di Google Colab (gunakan **Runtime -> Change runtime type -> T4 GPU**).
2. Unggah `Hotel_Reviews.csv.zip` ke Google Drive atau biarkan sel notebook mengunduhnya otomatis melalui `kagglehub`.
3. Jalankan seluruh sel hingga selesai.
4. Unduh `models_artifacts.zip` lalu ekstrak isinya ke dalam folder `models/`.

### B. Menjalankan Aplikasi Web Secara Lokal (Flask + React + PDM)
Pastikan Python $\ge 3.10$, **PDM**, dan **Node.js** (jika ingin build ulang frontend) sudah terpasang:
```bash
# 1. Clone repository
git clone https://github.com/sandifariz-art/uap-machine-learning.git
cd uap-machine-learning

# 2. (Opsional jika belum ada folder frontend/dist) Build frontend React
cd frontend
npm install
npm run build
cd ..

# 3. Install dependencies backend Python menggunakan PDM
pdm install

# 4. Jalankan server Flask (http://127.0.0.1:5000)
pdm run python app.py
```

*(Alternatif dengan pip)*:
```bash
pip install -r requirements.txt
python app.py
```

---

## 3. Model Description

Kedua model dilatih dengan konfigurasi hyperparameter yang setara untuk perbandingan yang adil (`vocab_size = 20.000`, `max_len = 80`, `padding = "pre"`, `embedding_dim = 128`, `rnn_units = 64`):

1. **LSTM (*Long Short-Term Memory*):**
   - `Embedding(20000, 128)` -> `SpatialDropout1D(0.2)` -> `LSTM(64)` -> `Dropout(0.3)` -> `Dense(32, relu)` -> `Dropout(0.2)` -> `Dense(1, sigmoid)`.
   - Menggunakan 3 gerbang (*input, forget, output*) dan *cell state* terpisah.
2. **GRU (*Gated Recurrent Unit*):**
   - `Embedding(20000, 128)` -> `SpatialDropout1D(0.2)` -> `GRU(64)` -> `Dropout(0.3)` -> `Dense(32, relu)` -> `Dropout(0.2)` -> `Dense(1, sigmoid)`.
   - Menggunakan 2 gerbang (*reset, update*) tanpa *cell state* terpisah sehingga lebih ringkas parameternya.
3. **Explainable AI (LIME):**
   - `LimeTextExplainer` menganalisis kontribusi tiap kata terhadap probabilitas prediksi model yang dipilih.

---

## 4. Results and Analysis

Evaluasi dilakukan pada **22.500 data uji (Test Set)** yang seimbang (`11.250` Negatif, `11.250` Positif):

| Model | Accuracy | Precision | Recall | F1-Score | ROC-AUC | Train Time (s) | Inferensi (ms/sample) | Total Params |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **LSTM** | **95,62%** | **96,85%** | 94,31% | 95,56% | **0,9854** | 29,01 | 0,0202 | 2.611.521 |
| **GRU** | **95,79%** | 96,76% | **94,76%** | **95,75%** | 0,9852 | **20,72** | **0,0174** | **2.599.361** |

**Ringkasan Analisis:**
- Dengan penggunaan *pre-padding*, baik **LSTM** maupun **GRU** konvergen mulus sejak epoch awal dan menghasilkan performa sangat kompetitif (~95,6%–95,8% akurasi).
- **GRU** unggul tipis pada Accuracy (`95,79%`), Recall (`94,76%`), F1-Score (`95,75%`), jumlah parameter lebih sedikit (`2.599.361`), serta waktu training ~28,6% lebih cepat (`20,72` detik pada 5 epoch dibanding `29,01` detik pada 6 epoch).
- **LSTM** unggul tipis pada Precision (`96,85%`) dan ROC-AUC (`0,9854`).

### Log Eksperimen & Fine-Tuning (Modul 4)

| Tahap | Perubahan | Konfigurasi | LSTM Accuracy | GRU Accuracy | Catatan |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | Baseline Post-Padding | `max_len=80, padding='post', patience=2` | 87,24% | 95,73% | Catatan historis; artefak baseline belum tersedia |
| 2 | Pre-Padding & Patience Tuning | `max_len=80, padding='pre', patience=3` | **95,62%** | **95,79%** | Artefak evaluasi akhir tersedia; peningkatan terhadap baseline belum terverifikasi |

### Visualisasi Evaluasi
![Perbandingan Metrik Model](models/model_comparison.png)
![Kurva Training History](models/training_history.png)
![Confusion Matrix LSTM vs GRU](models/confusion_matrices.png)

---

## 5. Live Demo Link

- **Demo lokal:** http://127.0.0.1:5000 setelah server dijalankan.
- **Live demo publik:** belum tersedia; proyek saat ini berjalan di localhost.
- Deployment publik dan pengumpulan URL tetap perlu diselesaikan untuk memenuhi modul secara penuh.

## 6. Menjalankan di Windows (localhost)

Dari root folder proyek, gunakan environment Python 3.10–3.12 yang sudah tersedia:

```powershell
powershell -ExecutionPolicy Bypass -File .\run-local.ps1
```

Skrip memeriksa dependensi, membangun frontend terbaru, lalu menjalankan Flask.
Python 3.13 ke atas belum termasuk rentang dukungan proyek. Jika environment belum tersedia,
gunakan executable Python 3.10–3.12 yang terpasang untuk membuatnya:

```powershell
# Ganti path ini dengan lokasi Python 3.12 Anda.
& 'C:\lokasi\Python312\python.exe' -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
powershell -ExecutionPolicy Bypass -File .\run-local.ps1
```

Alternatif pengembangan: jalankan backend dengan `.\.venv\Scripts\python.exe app.py`,
lalu `npm run dev` dari folder `frontend` pada terminal lain dan buka http://localhost:5173.

## 7. Validasi, batasan, dan bukti eksperimen

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

Pengujian integrasi memakai model asli untuk memeriksa halaman utama, pemuatan artefak,
prediksi positif/negatif, LIME kedua model, CSV/TXT, batas 200 ulasan, dan penolakan input tidak valid.
Contoh unggahan tersedia di `examples/reviews.csv`. Upload dibatasi 5 MB dan UTF-8;
CSV memakai kolom `review`, `text`, atau `ulasan`, atau kolom pertama jika tidak ditemukan.

Model tetap biner (ambang kelas 0,5). Tampilan **Netral / Campuran** hanya menandai
probabilitas antara 0,4 dan 0,6, bukan kelas ketiga hasil training. Skor probabilitas belum
merupakan confidence yang dikalibrasi. LIME menjelaskan kontribusi terhadap kelas positif:
bobot positif mendukung positif, bobot negatif mendukung negatif.
Teks dipotong ke 80 token pertama; aplikasi tidak mendeteksi bahasa secara otomatis.

Angka baseline pada log merupakan catatan historis yang belum disertai artefak.
Jalankan notebook dengan `RUN_BASELINE = True` untuk menghasilkan bukti baru pada split yang sama.
Notebook mengekspor `experiment_results.json`; API akan memakai hasil baseline baru bila tersedia.
Simpan notebook beserta output setelah eksekusi, lalu salin **seluruh artefak dari run yang sama**
ke `models/` dan restart server. Hasil lama tidak diperbarui hanya dengan mengedit notebook.
Konfigurasi baseline/final mengubah padding dan patience sekaligus sehingga tidak mengisolasi
pengaruh padding. Waktu training total juga dipengaruhi perbedaan jumlah epoch.

Panduan demonstrasi, keterbatasan analisis, dan pekerjaan pengumpulan akhir terdapat di
[Persiapan UAP](docs/persiapan-uap.md).

## 8. Deployment Railway

Panduan perbaikan error startup, build React, dan pengaturan Railway tersedia di [Deployment Railway](docs/deploy-railway.md). Dockerfile memakai Python 3.12, TensorFlow CPU, dan Gunicorn dengan entry point app:app.
