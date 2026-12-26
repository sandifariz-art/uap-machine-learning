"""Fungsi preprocessing dan encoding teks yang identik untuk training (Colab) dan inferensi (Web)."""

from __future__ import annotations

import re
from typing import Iterable

import numpy as np

# Placeholder dan frasa non-informatif / ambigu yang ditemukan saat EDA dataset 515K Hotel Reviews
NOISE_EXACT_TEXTS: frozenset[str] = frozenset(
    {
        "no negative",
        "no positive",
        "nothing",
        "nothing really",
        "nothing at all",
        "nothing much",
        "nothing to complain",
        "nothing to complain about",
        "nothing to dislike",
        "none",
        "n a",
        "na",
        "nil",
        "no",
        "no complaints",
        "no comment",
        "no comments",
        "all good",
        "everything was good",
        "everything is good",
        "everything good",
        "not applicable",
    }
)

_CONTRACTIONS: tuple[tuple[str, str], ...] = (
    (r"\bcan't\b", "can not"),
    (r"\bwon't\b", "will not"),
    (r"\bshan't\b", "shall not"),
    (r"n't\b", " not"),
    (r"'re\b", " are"),
    (r"'ve\b", " have"),
    (r"'ll\b", " will"),
    (r"'d\b", " would"),
    (r"'m\b", " am"),
    (r"'s\b", " is"),
)


def clean_text(text: str) -> str:
    """Membersihkan teks ulasan hotel berbahasa Inggris secara konsisten.

    Negasi seperti 'not', 'no', dan 'never' sengaja dipertahankan karena krusial
    untuk menentukan polaritas sentimen.
    """
    if not isinstance(text, str):
        return ""

    cleaned = text.lower().strip()
    for pattern, replacement in _CONTRACTIONS:
        cleaned = re.sub(pattern, replacement, cleaned)

    cleaned = re.sub(r"[^a-z\s]", " ", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


def is_valid_review(cleaned_text: str, min_words: int = 3) -> bool:
    """Memeriksa apakah teks bersih bukan noise placeholder dan memenuhi panjang minimum."""
    if not cleaned_text or cleaned_text in NOISE_EXACT_TEXTS:
        return False
    return len(cleaned_text.split()) >= min_words


def encode_texts(
    texts: Iterable[str],
    word_index: dict[str, int],
    max_len: int,
    oov_token_id: int = 1,
) -> np.ndarray:
    """Mengubah daftar teks mentah menjadi matriks sequence integer pre-padded."""
    text_list = list(texts)
    sequences = np.zeros((len(text_list), max_len), dtype=np.int32)

    for row_idx, raw_text in enumerate(text_list):
        tokens = clean_text(raw_text).split()[:max_len]
        if not tokens:
            continue
        start_col = max_len - len(tokens)
        for offset, token in enumerate(tokens):
            sequences[row_idx, start_col + offset] = word_index.get(token, oov_token_id)

    return sequences
