# Kode dan dependensi lengkap; dipakai juga untuk menjalankan migrasi database.
FROM node:22-bookworm-slim AS alat
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .

FROM alat AS build
RUN --mount=type=secret,id=env,target=/app/.env npm run build && rm -f .next/standalone/.env*

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=127.0.0.1 PORT=3104
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
RUN mkdir -p .next/cache && chmod -R a+rwX .next
CMD ["node", "--env-file=/app/.env", "server.js"]
