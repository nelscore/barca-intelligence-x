FROM python:3.12-slim
WORKDIR /opt/bx
COPY serving.txt .
RUN pip install --no-cache-dir -r serving.txt
COPY api.py .
COPY dist/ dist/
USER 65532:65532
EXPOSE 8000
HEALTHCHECK --interval=30s CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/health',timeout=4)"
CMD ["uvicorn","api:app","--host","0.0.0.0","--port","8000"]
