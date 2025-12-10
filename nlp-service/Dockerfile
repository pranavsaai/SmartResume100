# Dockerfile
FROM python:3.11-slim

WORKDIR /app

# system deps for some packages (if needed)
RUN apt-get update && apt-get install -y build-essential gcc libsndfile1 ffmpeg && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

RUN pip install --upgrade pip
RUN pip install -r requirements.txt

# copy app files
COPY app.py skills_list.json ./

EXPOSE 8000
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
