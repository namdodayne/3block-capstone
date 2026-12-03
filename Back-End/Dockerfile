FROM node:16-bullseye-slim
WORKDIR /app
# takeScreenShot.js is opt-in only; skip the Chromium download.
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 5000
# Plain node instead of the pm2 cluster used on Heroku.
CMD ["node", "index.js"]
