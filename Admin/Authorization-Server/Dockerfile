# syntax=docker/dockerfile:1
FROM node:24.11-alpine AS deps
WORKDIR /app
# Screenshot feature is opt-in only; never download Chromium.
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true PUPPETEER_SKIP_DOWNLOAD=true
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force

FROM node:24.11-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=4001
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node . .
USER node
EXPOSE 4001
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=5 \
  CMD wget -qO- http://127.0.0.1:$PORT/health >/dev/null || exit 1
CMD ["node", "index.js"]
