# Use Python 3.11 as base image (includes Node via nodesource)
FROM python:3.11-slim

# Install Node.js 20.x
RUN apt-get update && \
    apt-get install -y curl && \
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && \
    apt-get install -y nodejs

# Install system dependencies for Coqui TTS
RUN apt-get update && apt-get install -y \
    ffmpeg \
    build-essential \
    libsndfile1 \
    git \
    && rm -rf /var/lib/apt/lists/*

# Create app directory
WORKDIR /app

# Install Coqui TTS globally
RUN pip install --no-cache-dir coqui-tts

# Copy package files first (for better caching)
COPY package*.json ./

# Install Node.js dependencies
RUN npm ci --only=production

# Copy application code
COPY . .

# Pre-download the default model to speed up first run
RUN tts --text "initialization" \
    --model_name "tts_models/en/ljspeech/tacotron2-DDC" \
    --out_path /tmp/init.wav && \
    rm -f /tmp/init.wav

# The MCP server communicates via stdio
ENTRYPOINT ["node", "index.js"]