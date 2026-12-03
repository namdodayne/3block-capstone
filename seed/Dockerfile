FROM node:24.11-alpine
WORKDIR /seed
COPY package.json ./
RUN npm install --omit=dev && npm cache clean --force
COPY seed.js ./
USER node
CMD ["node", "seed.js"]
