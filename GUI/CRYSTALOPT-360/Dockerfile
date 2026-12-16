FROM python:3.12-slim
WORKDIR /app
COPY . .
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PORT=8501
EXPOSE 8501
CMD ["python", "app.py", "--host", "0.0.0.0", "--no-browser"]
