# The travel site for the UzCloud server. The build context is the repository root:
#   docker compose -f deploy/uzcloud/compose.yaml build
FROM node:22-bookworm-slim AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build:uzcloud

FROM node:22-bookworm-slim
# node:sqlite still prints an "experimental" notice on Node 22.
ENV NODE_ENV=production NODE_OPTIONS=--disable-warning=ExperimentalWarning PORT=3000 UNISTAY_DATA_DIR=/data
WORKDIR /sayt
COPY --from=build --chown=node:node /src/dist/uzcloud/ ./
RUN mkdir /data && chown node:node /data && chmod 700 /data
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "sayt.mjs"]
