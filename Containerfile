ARG BUN_VERSION=1.4.5
FROM docker.io/oven/bun:${BUN_VERSION} AS bun
FROM docker.io/library/node:24-bookworm-slim AS build
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
ARG STORAGE_DRIVER=local
RUN STORAGE_DRIVER="$STORAGE_DRIVER" bun run build

FROM docker.io/library/node:24-bookworm-slim
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4321
COPY --from=build /app/package.json /app/package.json
COPY --from=build /app/node_modules /app/node_modules
COPY --from=build /app/dist /app/dist
RUN install -d -o node -g node /var/lib/emdash
WORKDIR /var/lib/emdash
USER node
CMD ["node", "/app/dist/server/entry.mjs"]
