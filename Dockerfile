FROM node:22-alpine AS frontend-build
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    TF_NUM_INTRAOP_THREADS=1 \
    TF_NUM_INTEROP_THREADS=1 \
    OMP_NUM_THREADS=1
WORKDIR /app
RUN apt-get update \
    && apt-get install -y --no-install-recommends libgomp1 \
    && rm -rf /var/lib/apt/lists/*
COPY requirements-railway.txt ./
RUN pip install --no-cache-dir -r requirements-railway.txt
COPY app.py main.py gunicorn.conf.py ./
COPY src/ ./src/
COPY models/ ./models/
COPY --from=frontend-build /frontend/dist/ ./frontend/dist/
CMD ["gunicorn", "--config", "gunicorn.conf.py", "app:app"]
