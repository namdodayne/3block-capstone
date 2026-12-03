FROM node:16-bullseye-slim
WORKDIR /seed
COPY package*.json ./
RUN npm install --omit=dev
COPY seed.js ./
CMD ["node", "seed.js"]
