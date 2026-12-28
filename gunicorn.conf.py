"""Production settings for the Flask app on Railway (Linux)."""

import os

# Keep CPU thread pools bounded on small containers; TensorFlow is imported lazily.
os.environ.setdefault("TF_NUM_INTRAOP_THREADS", "1")
os.environ.setdefault("TF_NUM_INTEROP_THREADS", "1")
os.environ.setdefault("OMP_NUM_THREADS", "1")

bind = f"0.0.0.0:{int(os.environ.get('PORT', '8080'))}"
workers = 1  # Each worker otherwise loads a separate copy of both neural networks.
worker_class = "sync"
threads = 1
timeout = 180  # Loading TensorFlow and explaining predictions can exceed 30 seconds.
graceful_timeout = 30
accesslog = "-"
errorlog = "-"
capture_output = True


def post_worker_init(worker):
    """Fail with a useful log if the deployed image lacks the UI or model files."""
    from app import FRONTEND_DIST, get_bundle

    if not (FRONTEND_DIST / "index.html").is_file():
        raise RuntimeError("Frontend build missing: build frontend with npm ci && npm run build.")
    get_bundle()
    worker.log.info("HotelSense ready: frontend, LSTM and GRU loaded.")
