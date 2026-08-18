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

```bash
cp .env.example .env      # ajusta HTTP_PORT si el 8080 está ocupado
docker compose up -d --build
```

Queda servido en `http://localhost:8080` (o el puerto de `HTTP_PORT`). Lo habitual es
poner delante el proxy inverso del servidor, que resuelve dominio y HTTPS apuntando a ese puerto.

Comandos útiles:

| Acción | Comando |
| --- | --- |
| Publicar cambios | `docker compose up -d --build` |
| Ver logs | `docker compose logs -f web` |
| Parar | `docker compose down` |
| Estado / salud | `docker compose ps` |

El contenedor expone `/healthz` para el healthcheck.

### Ficheros

- `Dockerfile` — imagen basada en `nginx:1.27-alpine`.
- `docker-compose.yml` — servicio `web`, reinicio automático y healthcheck.
- `docker/nginx/default.conf` — gzip, cabeceras de caché y de seguridad.
