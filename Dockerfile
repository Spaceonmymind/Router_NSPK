FROM nginxinc/nginx-unprivileged:1.29.2-alpine
COPY deploy/default.conf /etc/nginx/conf.d/default.conf
COPY dist/router/ /usr/share/nginx/html/innorouter/
EXPOSE 8090
