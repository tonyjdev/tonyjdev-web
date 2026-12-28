# Sitio estático servido por nginx.
FROM nginx:1.27-alpine

# Configuración de nginx
COPY docker/nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY docker/nginx/default.conf /etc/nginx/conf.d/default.conf

# Contenido del sitio
WORKDIR /usr/share/nginx/html
COPY index.html comming-soon.html ./
COPY assets/ ./assets/
COPY data/ ./data/
COPY images/ ./images/
COPY legal/ ./legal/

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
    CMD wget -qO- http://127.0.0.1/healthz || exit 1
