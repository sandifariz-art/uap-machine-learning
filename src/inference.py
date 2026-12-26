"""Utilitas pemuatan model terlatih, inferensi sentimen, dan wrapper XAI (LIME)."""

from __future__ import annotations

import json
import tempfile
import time
import zipfile
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Callable

import numpy as np

from src.preprocessing import encode_texts


@dataclass
class ModelBundle:
    """Menampung model terlatih, kosakata, konfigurasi, dan metrik evaluasi."""

    lstm_model: Any
    gru_model: Any
    word_index: dict[str, int]
    config: dict[str, Any]
    metrics: dict[str, Any] | None


_UNSUPPORTED_KERAS_KEYS = frozenset({"quantization_config", "input_axes", "output_axes"})


def _strip_keys_recursive(obj: Any, keys_to_remove: frozenset[str]) -> Any:
    if isinstance(obj, dict):
        return {
            k: _strip_keys_recursive(v, keys_to_remove)
            for k, v in obj.items()
            if k not in keys_to_remove
        }
    if isinstance(obj, list):
        return [_strip_keys_recursive(item, keys_to_remove) for item in obj]
    return obj


def _load_keras_compat(tf: Any, model_path: Path) -> Any:
    """Memuat model .keras dengan fallback kompatibilitas lintas versi Keras 3."""
    try:
        return tf.keras.models.load_model(model_path, compile=False)
    except Exception:
        pass

    with tempfile.TemporaryDirectory() as tmpdir:
        compat_path = Path(tmpdir) / model_path.name
        with zipfile.ZipFile(model_path, "r") as zin, zipfile.ZipFile(compat_path, "w") as zout:
            for item in zin.infolist():
                data = zin.read(item.filename)
                if item.filename == "config.json":
                    cfg = json.loads(data.decode("utf-8"))
                    cfg = _strip_keys_recursive(cfg, _UNSUPPORTED_KERAS_KEYS)
                    data = json.dumps(cfg).encode("utf-8")
                zout.writestr(item, data)
        return tf.keras.models.load_model(compat_path, compile=False)


def load_artifacts(models_dir: str | Path = "models") -> ModelBundle:
    """Memuat model LSTM, GRU, word_index, config, dan metrik evaluasi dari folder models/."""
    import tensorflow as tf  # Lazy import agar pengecekan file tetap cepat

    base = Path(models_dir)
    required = ["lstm_model.keras", "gru_model.keras", "word_index.json", "config.json"]
    missing = [name for name in required if not (base / name).exists()]
    if missing:
        raise FileNotFoundError(
            f"File artefak belum lengkap di '{base}': {', '.join(missing)}"
        )

    lstm_model = _load_keras_compat(tf, base / "lstm_model.keras")
    gru_model = _load_keras_compat(tf, base / "gru_model.keras")

    with (base / "word_index.json").open("r", encoding="utf-8") as f:
        word_index = json.load(f)

    with (base / "config.json").open("r", encoding="utf-8") as f:
        config = json.load(f)

    metrics_path = base / "evaluation_metrics.json"
    metrics = None
    if metrics_path.exists():
        with metrics_path.open("r", encoding="utf-8") as f:
            metrics = json.load(f)

    return ModelBundle(
        lstm_model=lstm_model,
        gru_model=gru_model,
        word_index=word_index,
        config=config,
        metrics=metrics,
    )


def interpret_sentiment(prob_positive: float) -> tuple[str, str]:
    """Mengubah probabilitas kelas positif menjadi label dan catatan keyakinan."""
    if prob_positive >= 0.60:
        return "Positif", "Tinggi" if prob_positive >= 0.80 else "Sedang"
    if prob_positive <= 0.40:
        return "Negatif", "Tinggi" if prob_positive <= 0.20 else "Sedang"
    return "Netral / Campuran", "Ragu-ragu (batas ambang)"


def predict_single(
    text: str,
    model: Any,
    word_index: dict[str, int],
    max_len: int,
) -> dict[str, Any]:
    """Menjalankan prediksi satu ulasan dan mengukur waktu inferensi (milidetik)."""
    seq = encode_texts([text], word_index=word_index, max_len=max_len)
    start = time.perf_counter()
    prob_pos = float(model.predict(seq, verbose=0)[0][0])
    elapsed_ms = (time.perf_counter() - start) * 1000.0

    prob_neg = 1.0 - prob_pos
    label, certainty = interpret_sentiment(prob_pos)
    return {
        "prob_positive": prob_pos,
        "prob_negative": prob_neg,
        "predicted_class": 1 if prob_pos >= 0.5 else 0,
        "label": label,
        "certainty": certainty,
        "inference_ms": elapsed_ms,
    }


def predict_batch(
    texts: list[str],
    model: Any,
    word_index: dict[str, int],
    max_len: int,
    batch_size: int = 128,
) -> np.ndarray:
    """Mengembalikan array probabilitas [prob_negative, prob_positive] berdimensi (N, 2)."""
    if not texts:
        return np.empty((0, 2), dtype=np.float32)

    seqs = encode_texts(texts, word_index=word_index, max_len=max_len)
    probs_pos = model.predict(seqs, batch_size=batch_size, verbose=0).reshape(-1)
    probs_neg = 1.0 - probs_pos
    return np.vstack([probs_neg, probs_pos]).T


def build_lime_predictor(
    model: Any,
    word_index: dict[str, int],
    max_len: int,
) -> Callable[[list[str]], np.ndarray]:
    """Membuat fungsi prediksi kompatibel dengan LimeTextExplainer."""

    def _predict_fn(texts: list[str]) -> np.ndarray:
        return predict_batch(texts, model=model, word_index=word_index, max_len=max_len)

    return _predict_fn
