FROM python:3.13-slim
RUN apt-get update && apt-get install -y --no-install-recommends libpq-dev libgomp1 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt
COPY backend backend
COPY database database
COPY pipeline pipeline
COPY models models
COPY data data
ENV PUBLIC_DEMO=1
CMD ["sh", "-c", "uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
