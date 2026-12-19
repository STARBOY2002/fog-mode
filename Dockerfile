FROM python:3.13-slim
WORKDIR /app
COPY src/ src/
COPY web/ web/
COPY dev_server.py .
ENV FOG_HOST=0.0.0.0
EXPOSE 3000
CMD ["python", "dev_server.py"]
