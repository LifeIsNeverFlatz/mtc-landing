ARG BUN_VERSION=1.4.5
FROM docker.io/oven/bun:${BUN_VERSION} AS bun
FROM docker.io/library/node:24-bookworm-slim AS build
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
RUN bun install --frozen-lockfile
COPY . .
ARG STORAGE_DRIVER=local
RUN STORAGE_DRIVER="$STORAGE_DRIVER" bun run build

FROM docker.io/library/node:24-bookworm-slim
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4321
COPY --from=build /app/package.json /app/package.json
COPY --from=build /app/node_modules /app/node_modules
COPY --from=build /app/dist /app/dist
COPY --from=build /app/seed /app/seed
COPY --from=build /app/scripts/migrate-excerpt.mjs /app/scripts/seed.mjs /app/scripts/load-env.mjs /app/scripts/storage-env.mjs /app/scripts/dated-media-key.mjs /app/scripts/local-dated-storage.mjs /app/scripts/s3-dated-storage.mjs /app/scripts/

RUN install -d -o node -g node /var/lib/emdash
WORKDIR /var/lib/emdash
USER node
EXPOSE 4321
CMD ["node", "/app/dist/server/entry.mjs"]
