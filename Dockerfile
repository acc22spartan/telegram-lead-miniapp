FROM nginxinc/nginx-unprivileged:1.30.4-alpine3.24

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY public/ /usr/share/nginx/html/

USER 1000
EXPOSE 8080