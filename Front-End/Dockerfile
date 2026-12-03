FROM node:16-bullseye
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps
COPY . .
EXPOSE 3000
# CRA dev server; REACT_APP_* values come from the compose environment.
CMD ["npm", "start"]
