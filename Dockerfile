# Simple Dockerfile for Smithery - without Coqui TTS for now
# We'll make it work as a stub first, then add TTS later

FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install Node.js dependencies
RUN npm ci --only=production

# Copy application code
COPY . .

# Use stub version for Smithery (no Python/TTS dependencies)
RUN mv index-stub.js index-smithery.js

# The MCP server runs via stdio
# Use the stub version that doesn't require Coqui TTS
ENTRYPOINT ["node", "index-smithery.js"]