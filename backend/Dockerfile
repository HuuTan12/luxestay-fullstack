# Stage 1: Builder (cài đủ devDependencies để chạy Prisma CLI chính xác theo lockfile)
FROM node:22-alpine AS builder
RUN apk add --no-cache openssl
WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/
COPY prisma.config.ts ./

RUN npm ci && npx prisma generate

# Stage 2: Production Runtime (siêu nhẹ, chỉ cài dependencies production & non-root user)
FROM node:22-alpine
RUN apk add --no-cache openssl
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

# Sao chép Prisma Client đã sinh từ Stage 1 sang Runtime
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

COPY --chown=node:node . .
RUN mkdir -p public/images && chown -R node:node /app

ENV NODE_ENV=production
USER node

EXPOSE 3069

CMD ["node", "server.js"]
