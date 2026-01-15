# Multi-stage build for React/Vite frontend application
FROM node:latest AS builder

# Increase Node heap
ENV NODE_OPTIONS="--max-old-space-size=4096"

# Set working directory
WORKDIR /app

# Copy package files first (for better layer caching)
COPY package*.json ./
COPY .npmrc ./

# Install dependencies
RUN npm install --legacy-peer-deps

# Copy .env.production file BEFORE copying source code
COPY .env.production .env.production

# Copy source code
COPY . .

# Build the application
# Vite automatically reads .env.production during build
RUN npx vite build

# Production stage
FROM node:alpine

# Set working directory
WORKDIR /app

# Install serve package globally (lightweight static server)
RUN npm install -g serve

# Copy built files from builder stage
COPY --from=builder /app/dist ./dist

COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

# Fix potential line ending issues and make executable
RUN sed -i 's/\r$//' /entrypoint.sh && chmod +x /entrypoint.sh

# Expose port 3000
EXPOSE 3000

ENTRYPOINT ["/entrypoint.sh"]

# Start serving the static files
# -s flag enables single-page application mode (SPA)
# -l flag sets the port
CMD ["serve", "-s", "dist", "-l", "3000"]