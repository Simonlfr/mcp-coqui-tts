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
RUN cat > /app/start.sh << 'EOF'
#!/bin/sh
MODE=${MODE:-stub}

if [ "$MODE" = "stub" ]; then
    echo "Starting in stub mode (no TTS installation)" >&2
    exec node index-stub.js
else
    echo "Starting in local mode (checking for TTS)" >&2
    exec node index.js
fi
EOF

# Make startup script executable
RUN chmod +x /app/start.sh

# Default entrypoint uses the startup script
ENTRYPOINT ["/app/start.sh"]