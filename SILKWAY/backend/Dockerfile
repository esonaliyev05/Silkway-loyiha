FROM node:24-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NODE_ENV=production UPLOAD_DIR=/data/uploads
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
# postinstall Prisma mijozini yaratadi, u bazaga ulanmaydi
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build npm ci --omit=dev
COPY src ./src
RUN mkdir -p /data/uploads && chown -R node:node /data
USER node
EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s CMD node -e "fetch('http://127.0.0.1:5000/api/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"
CMD ["sh", "-c", "node_modules/.bin/prisma migrate deploy && exec node src/index.js"]
