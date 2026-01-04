# JFDI Engine Dockerfile
# Uses Claude Agent SDK with local session authentication

FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Claude CLI for fallback session access
RUN curl -fsSL https://claude.ai/install.sh | sh || true

# Copy requirements and install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Create brain directory mount point
RUN mkdir -p /app/brain

# Expose port
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

# Run the engine
CMD ["python", "main.py"]
