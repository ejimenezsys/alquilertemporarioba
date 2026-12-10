FROM python:3.11-slim

WORKDIR /app

RUN mkdir -p /app/data

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

ENV DB_PATH=/app/data/alquilertemporarioba.db

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
