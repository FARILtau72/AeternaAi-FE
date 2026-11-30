FROM node:22-slim

WORKDIR /app

# Dependensi build Next.js + Prisma SQLite/libSQL
COPY package*.json ./
RUN npm ci --ignore-scripts

COPY . .

# Gunakan SQLite /tmp secara default jika belum diatur env DATABASE_URL eksternal (Turso)
ENV NODE_ENV=production \
    PORT=7860 \
    HOSTNAME=0.0.0.0 \
    DATABASE_URL="file:/tmp/aeterna.db"

RUN npx prisma generate && npm run build

EXPOSE 7860

CMD ["sh", "-c", "npx prisma db push --accept-data-loss && node prisma/seed.mjs && npm run start -- -H 0.0.0.0 -p 7860"]

