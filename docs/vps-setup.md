# VPS Setup — 31.97.252.158

Setup inicial del VPS Hostinger donde corre todo el proyecto en Docker Compose.
Ubuntu 24.04.

---

## 1. Acceso y actualización

```bash
ssh root@31.97.252.158
apt update && apt upgrade -y
```

---

## 2. Firewall (ufw)

```bash
ufw default deny incoming
ufw default allow outgoing
ufw allow ssh
ufw allow 80
ufw allow 443
ufw enable
ufw status
```

> PostgreSQL (5432) y Redis (6379) NO se abren — quedan solo en la red Docker interna.

---

## 3. Docker + Docker Compose

```bash
curl -fsSL https://get.docker.com | sh
systemctl enable docker
systemctl start docker
docker --version
docker compose version
```

---

## 4. Clonar el repo y configurar entorno

```bash
git clone https://github.com/developreiloyo/blog-reinaldo.git /opt/blog
cd /opt/blog
cp .env.example .env
nano .env   # completar con valores reales
```

Variables críticas a completar en `.env`:
```
SECRET_KEY=<generar con: python3 -c "import secrets; print(secrets.token_urlsafe(50))">
POSTGRES_PASSWORD=<password seguro>
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
CORS_ALLOWED_ORIGINS=https://yourdomain.com
RESEND_API_KEY=re_xxxx
SENTRY_DSN_BACKEND=...
```

---

## 5. Levantar el stack

```bash
cd /opt/blog
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d
docker compose -f docker-compose.prod.yml logs -f backend
```

---

## 6. Migraciones y superusuario

```bash
docker compose -f docker-compose.prod.yml exec backend python manage.py migrate
docker compose -f docker-compose.prod.yml exec backend python manage.py createsuperuser
```

---

## 7. Verificación

```bash
# Health checks
curl https://yourdomain.com/health/
curl https://yourdomain.com/health/ready/

# Logs
docker compose -f docker-compose.prod.yml logs -f
docker compose -f docker-compose.prod.yml ps
```

---

## 8. Backup PostgreSQL (cron en el VPS)

```bash
mkdir -p /opt/backups/blog
```

Crear `/opt/backups/backup-blog.sh`:
```bash
#!/bin/bash
set -euo pipefail
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR=/opt/backups/blog

docker exec blog-db-1 pg_dump -U blog_user -Fc blog_db \
    > "$BACKUP_DIR/blog_${DATE}.dump"

find "$BACKUP_DIR" -name "*.dump" -mtime +7 -delete
echo "$(date): backup completado — blog_${DATE}.dump"
```

```bash
chmod +x /opt/backups/backup-blog.sh
crontab -e
# Agregar:
# 0 3 * * * /opt/backups/backup-blog.sh >> /var/log/backup-blog.log 2>&1
```

---

## 9. Deploy de actualizaciones

```bash
cd /opt/blog
git pull
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d
```
