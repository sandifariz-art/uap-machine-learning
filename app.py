"""Backend Flask API dan server aplikasi web React untuk Klasifikasi Sentimen Ulasan Hotel (LSTM vs GRU)."""

from __future__ import annotations

import os
import re
import json
from threading import Lock
from pathlib import Path
from typing import Any

import pandas as pd
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from lime.lime_text import LimeTextExplainer
from werkzeug.exceptions import HTTPException

from src.inference import (
    ModelBundle,
    build_lime_predictor,
    load_artifacts,
    predict_batch,
    predict_single,
)
from src.preprocessing import clean_text

BASE_DIR = Path(__file__).resolve().parent
MODELS_DIR = BASE_DIR / "models"
FRONTEND_DIST = BASE_DIR / "frontend" / "dist"

ALLOWED_ARTIFACT_IMAGES = frozenset(
    {
        "eda_class_length.png",
        "training_history.png",
        "confusion_matrices.png",
        "model_comparison.png",
    }
)

EXPERIMENT_LOG = [
    {
        "step": 1,
        "change": "Baseline Post-Padding",
        "setting": "max_len=80, padding='post', patience=2, epochs=8",
        "lstm_acc": "87.24%",
        "gru_acc": "95.73%",
        "notes": "Catatan historis; artefak baseline belum tersedia, sehingga peningkatannya belum terverifikasi.",
        "evidence": "Belum terverifikasi",
    },
    {
        "step": 2,
        "change": "Pre-Padding & Patience Tuning",
        "setting": "max_len=80, padding='pre', patience=3, epochs=10",
        "lstm_acc": "95.62%",
        "gru_acc": "95.79%",
        "notes": "Hasil akhir dari evaluation_metrics.json; bukan bukti peningkatan terhadap baseline.",
        "evidence": "Artefak evaluasi akhir",
    },
]

app = Flask(__name__, static_folder=str(FRONTEND_DIST), static_url_path="")
CORS(app)
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024

_bundle: ModelBundle | None = None
_bundle_lock = Lock()


def get_bundle() -> ModelBundle:
    """Memuat model dan artefak sekali saja (singleton) agar inferensi cepat."""
    global _bundle
    with _bundle_lock:
        if _bundle is None:
            _bundle = load_artifacts(MODELS_DIR)
    return _bundle


@app.get("/api/health")
def health() -> Any:
    try:
        bundle = get_bundle()
        return jsonify(
            {
                "status": "ok",
                "models_loaded": True,
                "vocab_size": len(bundle.word_index),
                "max_len": bundle.config.get("max_len"),
            }
        )
    except Exception as exc:
        return jsonify({"status": "error", "models_loaded": False, "detail": str(exc)}), 500


@app.get("/api/overview")
def overview() -> Any:
    bundle = get_bundle()
    experiments = [dict(row) for row in EXPERIMENT_LOG]
    for name, key in (("LSTM", "lstm_acc"), ("GRU", "gru_acc")):
        metric = (bundle.metrics or {}).get(name, {}).get("accuracy")
        experiments[1][key] = f"{metric * 100:.2f}%" if metric is not None else "Tidak tersedia"
    evidence_path = MODELS_DIR / "experiment_results.json"
    if evidence_path.exists():
        with evidence_path.open(encoding="utf-8") as stream:
            evidence = json.load(stream)
        baseline = evidence.get("baseline")
        if evidence.get("baseline_executed") and baseline:
            experiments[0].update(
                lstm_acc=f"{baseline['LSTM']['accuracy'] * 100:.2f}%",
                gru_acc=f"{baseline['GRU']['accuracy'] * 100:.2f}%",
                evidence="Artefak eksperimen ulang",
                notes="Hasil baseline pada split yang sama; padding dan patience diubah bersamaan.",
            )
    return jsonify(
        {
            "config": bundle.config,
            "metrics": bundle.metrics,
            "experiments": experiments,
        }
    )


@app.post("/api/predict")
def predict() -> Any:
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Body harus berupa objek JSON."}), 400
    if not isinstance(payload.get("text"), str):
        return jsonify({"error": "Teks ulasan harus berupa string."}), 400
    text = payload["text"].strip()
    if not text:
        return jsonify({"error": "Teks ulasan tidak boleh kosong."}), 400

    cleaned = clean_text(text)
    if not cleaned:
        return jsonify({"error": "Masukkan ulasan berbahasa Inggris yang memiliki kata valid."}), 400
    if len(text) > 20000:
        return jsonify({"error": "Ulasan maksimal 20.000 karakter."}), 400
    explain = payload.get("explain", True)
    if not isinstance(explain, bool):
        return jsonify({"error": "Parameter explain harus boolean."}), 400
    explain_model_name = str(payload.get("explain_model", "GRU")).upper()
    if explain_model_name not in {"LSTM", "GRU"}:
        return jsonify({"error": "Model penjelasan harus LSTM atau GRU."}), 400
    unique_tokens = len(set(re.findall(r"[A-Za-z0-9_']+", text)))
    raw_nf = payload.get("num_features")
    if raw_nf in (None, "", 0, "all"):
        num_features = max(1, min(150, unique_tokens))
    elif isinstance(raw_nf, int) and not isinstance(raw_nf, bool) and 1 <= raw_nf <= 150:
        num_features = raw_nf
    else:
        return jsonify({"error": "num_features harus bilangan bulat 1–150 atau 'all'."}), 400

    bundle = get_bundle()
    max_len = int(bundle.config["max_len"])

    lstm_res = predict_single(text, bundle.lstm_model, bundle.word_index, max_len)
    gru_res = predict_single(text, bundle.gru_model, bundle.word_index, max_len)

    response: dict[str, Any] = {
        "input_text": text,
        "cleaned_text": cleaned,
        "lstm": lstm_res,
        "gru": gru_res,
        "agreement": lstm_res["predicted_class"] == gru_res["predicted_class"],
    }

    if explain:
        target_model = bundle.lstm_model if explain_model_name == "LSTM" else bundle.gru_model
        predict_fn = build_lime_predictor(target_model, bundle.word_index, max_len)
        explainer = LimeTextExplainer(class_names=["Negatif", "Positif"], random_state=42)
        exp = explainer.explain_instance(
            text,
            predict_fn,
            num_features=num_features,
            num_samples=300,
            labels=(1,),
        )
        response["lime"] = {
            "model": "LSTM" if explain_model_name == "LSTM" else "GRU",
            "target_class": "Positif",
            "weights": [
                {"word": word, "weight": round(float(weight), 4)}
                for word, weight in exp.as_list()
            ],
        }

    return jsonify(response)


@app.post("/api/predict-batch")
def predict_batch_endpoint() -> Any:
    uploaded = request.files.get("file")
    if uploaded is None or not uploaded.filename:
        return jsonify({"error": "File CSV atau TXT tidak ditemukan."}), 400

    filename = uploaded.filename.lower()
    if not filename.endswith((".txt", ".csv")):
        return jsonify({"error": "Format file harus .csv atau .txt."}), 400
    try:
        if filename.endswith(".txt"):
            raw_text = uploaded.read().decode("utf-8-sig")
            candidates = raw_text.splitlines()
        else:
            df = pd.read_csv(uploaded, encoding="utf-8-sig")
            columns = [c for c in df.columns if c.strip().lower() in {"review", "text", "ulasan"}]
            target_col = columns[0] if columns else df.columns[0]
            candidates = df[target_col].dropna().astype(str).tolist()
    except (UnicodeError, pd.errors.EmptyDataError, pd.errors.ParserError, IndexError):
        return jsonify({"error": "File kosong, CSV tidak valid, atau encoding bukan UTF-8."}), 400
    texts = [t.strip() for t in candidates if clean_text(t.strip())]
    if any(len(t) > 20000 for t in texts[:200]):
        return jsonify({"error": "Setiap ulasan maksimal 20.000 karakter."}), 400
    valid_count = len(texts)
    texts = texts[:200]

    if not texts:
        return jsonify({"error": "Tidak ada ulasan valid di dalam file."}), 400

    bundle = get_bundle()
    max_len = int(bundle.config["max_len"])
    p_lstm = predict_batch(texts, bundle.lstm_model, bundle.word_index, max_len)[:, 1]
    p_gru = predict_batch(texts, bundle.gru_model, bundle.word_index, max_len)[:, 1]

    rows = []
    for idx, (review_text, pl, pg) in enumerate(zip(texts, p_lstm, p_gru), start=1):
        pl_f = float(pl)
        pg_f = float(pg)
        rows.append(
            {
                "id": idx,
                "review": review_text,
                "lstm_prob_positive": round(pl_f, 4),
                "lstm_label": "Positif" if pl_f >= 0.5 else "Negatif",
                "gru_prob_positive": round(pg_f, 4),
                "gru_label": "Positif" if pg_f >= 0.5 else "Negatif",
            }
        )

    return jsonify({"count": len(rows), "results": rows, "truncated": valid_count > 200})


@app.errorhandler(HTTPException)
def http_error(exc: HTTPException) -> Any:
    if exc.code == 404:
        return fallback_spa(exc)
    message = "Ukuran upload maksimal 5 MB." if exc.code == 413 else exc.description
    return jsonify({"error": message}), exc.code


@app.errorhandler(Exception)
def unexpected_error(exc: Exception) -> Any:
    app.logger.exception("Permintaan gagal diproses")
    return jsonify({"error": "Pemrosesan gagal. Periksa log server dan kelengkapan model di folder models/."}), 500


@app.get("/artifacts/<path:filename>")
def serve_artifact_image(filename: str) -> Any:
    if filename not in ALLOWED_ARTIFACT_IMAGES:
        return jsonify({"error": "Artifact not found"}), 404
    return send_from_directory(MODELS_DIR, filename)


@app.get("/")
def serve_index() -> Any:
    if not (FRONTEND_DIST / "index.html").exists():
        return (
            "Frontend belum di-build. Jalankan `cd frontend && npm install && npm run build`.",
            503,
        )
    return send_from_directory(FRONTEND_DIST, "index.html")


@app.errorhandler(404)
def fallback_spa(_err: Any) -> Any:
    if request.path.startswith("/api/"):
        return jsonify({"error": "Endpoint tidak ditemukan."}), 404
    if (FRONTEND_DIST / "index.html").exists():
        return send_from_directory(FRONTEND_DIST, "index.html")
    return jsonify({"error": "Not found"}), 404


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="0.0.0.0", port=port, debug=False)
