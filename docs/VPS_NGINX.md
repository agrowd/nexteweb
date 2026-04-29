## Objetivo

Servir el CMS (panel + landings) desde un VPS usando **Nginx** como reverse proxy, permitiendo:

- Subdominios tipo `sitio.tu-dominio.com`
- Dominios custom tipo `cliente.com`

La app Next.js resuelve el `Site` a partir del header **Host**.

## DNS

### Wildcard de subdominios (recomendado)

En tu DNS para `tu-dominio.com`:

- `A` `*` -> `IP_DEL_VPS`
- (opcional) `A` `@` -> `IP_DEL_VPS` (si también querés servir el root)

### Dominio custom del cliente

En el DNS del cliente:

- `A` `@` -> `IP_DEL_VPS`
- (opcional) `CNAME` `www` -> `cliente.com`

## Nginx (HTTP)

Ejemplo `/etc/nginx/sites-available/cms-landings.conf`:

```nginx
server {
  listen 80;
  server_name _;

  client_max_body_size 25m;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;

    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
  }
}
```

Activar:

```bash
sudo ln -s /etc/nginx/sites-available/cms-landings.conf /etc/nginx/sites-enabled/cms-landings.conf
sudo nginx -t
sudo systemctl reload nginx
```

## TLS (HTTPS)

Opciones típicas:

- **Wildcard TLS** (`*.tu-dominio.com`) con DNS challenge (ej: Certbot + plugin DNS). Ideal para subdominios.
- **Cert por dominio** para cada `cliente.com` (puede automatizarse, pero es más trabajo).
- **Proxy/CDN (Cloudflare)**: el cliente apunta DNS a Cloudflare y Cloudflare al VPS, simplifica certs.

## App (variables)

En el entorno del proceso (ej: systemd / pm2 / docker):

- `DATABASE_URL`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL` (ej: `https://panel.tu-dominio.com` o `http://IP:3000` en dev)
- `ROOT_DOMAIN` (ej: `tu-dominio.com`)

## Verificación rápida

- Subdominio:
  - Entrar a `http://demo.tu-dominio.com/inicio` (debe renderizar si la página está publicada)
- Dominio custom:
  - Apuntar `cliente.com` al VPS
  - Crear un registro `Domain.hostname = cliente.com` apuntando al `Site`
  - Abrir `http://cliente.com/inicio`

