FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    CONSTELLATION_ELEMENTS=1000000

WORKDIR /app
COPY requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r /app/requirements.txt

COPY constellation_cloud_upgrade_runner.py /app/constellation_cloud_upgrade_runner.py

ENTRYPOINT ["python", "/app/constellation_cloud_upgrade_runner.py"]
