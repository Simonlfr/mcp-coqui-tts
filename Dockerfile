# Dockerfile for Smithery deployment
FROM node:20-alpine

# Install basic system dependencies
RUN apk add --no-cache \
    python3 \
    py3-pip \
    ffmpeg \
    build-base

# Set working directory
WORKDIR /app

# Copy package files and install Node dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy application code
COPY . .

# Create a startup script that handles mode selection
RUN echo '#!/bin/sh' > /app/start.sh && \
    echo 'MODE=${MODE:-stub}' >> /app/start.sh && \
    echo '' >> /app/start.sh && \
    echo 'if [ "$MODE" = "stub" ]; then' >> /app/start.sh && \
    echo '    echo "Starting in stub mode (no TTS installation)" >&2' >> /app/start.sh && \
    echo '    exec node index-stub.js' >> /app/start.sh && \
    echo 'else' >> /app/start.sh && \
    echo '    echo "Starting in local mode (checking for TTS)" >&2' >> /app/start.sh && \
    echo '    exec node index.js' >> /app/start.sh && \
    echo 'fi' >> /app/start.sh

# Make startup script executable
RUN chmod +x /app/start.sh

# Default entrypoint uses the startup script
ENTRYPOINT ["/app/start.sh"]