# tonyjdev

Sitio web personal. HTML, CSS y JavaScript estáticos: no hay build ni dependencias.

## Desarrollo local (sin Docker)

Abre `index.html` en el navegador o levanta un servidor estático cualquiera:

```bash
python3 -m http.server 8000
```

El contenido de las secciones se lee de `data/content.json` (ver `data/content.example.json`).

## Despliegue con Docker

El sitio se empaqueta en una imagen de nginx con todo el contenido dentro (despliegue
inmutable: para publicar cambios hay que reconstruir la imagen).

### En Dokploy

`docker-compose.yml` está preparado para Dokploy: el contenedor no publica puertos en el
host porque el tráfico entra por Traefik. En la aplicación de tipo *Docker Compose*:

1. Apunta al repositorio; el compose está en la raíz.
2. En **Domains**, añade el dominio con el servicio `web` y el puerto `80`.
3. Deploy. Dokploy inyecta por su cuenta los labels de Traefik y la red.

Para publicar cambios basta con volver a desplegar (reconstruye la imagen).

### En local con Docker

El fichero `docker-compose.local.yml` añade el mapeo de puerto que Dokploy no necesita:

```bash
cp .env.example .env      # ajusta HTTP_PORT si el 8080 está ocupado
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build
```

Queda servido en `http://localhost:8080` (o el puerto de `HTTP_PORT`).

| Acción | Comando |
| --- | --- |
| Levantar | `docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build` |
| Ver logs | `docker compose logs -f web` |
| Parar | `docker compose down` |

El contenedor expone `/healthz` para el healthcheck.

### Ficheros

- `Dockerfile` — imagen basada en `nginx:1.27-alpine`.
- `docker-compose.yml` — servicio `web`, reinicio automático y healthcheck. Es el que usa Dokploy.
- `docker-compose.local.yml` — solo en local: publica el puerto en el host.
- `docker/nginx/default.conf` — gzip, cabeceras de caché y de seguridad.
