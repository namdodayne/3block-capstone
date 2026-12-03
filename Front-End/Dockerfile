# syntax=docker/dockerfile:1
FROM node:24.11-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps --ignore-scripts
COPY . .
# CRA bakes REACT_APP_* into the bundle at build time.
ARG REACT_APP_API_URL=http://localhost:5000
ARG REACT_APP_AUTH_URL=http://localhost:4001
ARG REACT_APP_FIREBASE_API_KEY=
ARG REACT_APP_FIREBASE_AUTH_DOMAIN=
ARG REACT_APP_FIREBASE_PROJECT_ID=
ARG REACT_APP_FIREBASE_STORAGE_BUCKET=
ARG REACT_APP_FIREBASE_MESSAGING_SENDER_ID=
ARG REACT_APP_FIREBASE_APPID=
ARG REACT_APP_FIREBASE_MEASUREMENT_ID=
ARG REACT_APP_MAPBOX=
# react-scripts 4 / webpack 4 needs md4, removed from OpenSSL 3.
ENV NODE_OPTIONS=--openssl-legacy-provider GENERATE_SOURCEMAP=false
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 8080
