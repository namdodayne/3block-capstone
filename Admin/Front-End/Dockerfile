FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY --chown=nginx:nginx . /usr/share/nginx/html
# The envsubst entrypoint writes config.js into the web root, so the non-root user needs write access there.
USER root
RUN chown nginx /usr/share/nginx/html
USER nginx
# config.js is rendered from API_URL/AUTH_URL at start by the stock envsubst entrypoint.
COPY docker/config.js.template /etc/nginx/templates/config.js.template
ENV NGINX_ENVSUBST_OUTPUT_DIR=/usr/share/nginx/html API_URL=http://localhost:5000 AUTH_URL=http://localhost:4001
EXPOSE 8080
