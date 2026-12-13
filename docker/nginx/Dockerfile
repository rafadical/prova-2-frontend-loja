FROM nginx:stable-alpine

RUN rm /etc/nginx/conf.d/default.conf

# Na subida o nginx troca ${NGINX_PORT} pelo valor do ambiente e gera o default.conf
COPY ./docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
