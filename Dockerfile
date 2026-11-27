FROM node:20-slim

# Install system dependencies needed for Prisma and network checks
RUN apt-get update -y && apt-get install -y openssl netcat-openbsd ca-certificates && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy dependency specifications
COPY package.json package-lock.json ./
COPY prisma ./prisma/

# Install dependencies (skipping optional scripts, but allowing prisma client generation)
RUN npm ci

# Copy application source code
COPY . .

# Generate Prisma Client for Linux
RUN npx prisma generate

# Build Next.js application for production
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
RUN npm run build

# Make entrypoint script executable and ensure Unix line endings
RUN sed -i 's/\r$//' ./docker-entrypoint.sh && chmod +x ./docker-entrypoint.sh

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

ENTRYPOINT ["./docker-entrypoint.sh"]
CMD ["npm", "start"]
