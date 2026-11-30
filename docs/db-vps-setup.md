# DB VPS — Setup Guide

Setup completo del VPS dedicado a PostgreSQL para el blog.
Ubuntu 24.04 en Hostinger.

## Arquitectura

```
VPS App (Django + Next.js + Redis)
    │
    │  puerto 6432 (pgBouncer) — solo desde IP del VPS App
    ▼
VPS DB (este servidor)
    ├── pgBouncer  — 0.0.0.0:6432  (externo, con firewall)
    └── PostgreSQL — localhost:5432 (interno, nunca expuesto)
```

---

## 1. Firewall (ufw)

```bash
ufw default deny incoming
ufw default allow outgoing
ufw allow ssh
ufw allow from <APP_VPS_IP> to any port 6432
ufw enable
ufw status
```

> Reemplazar `<APP_VPS_IP>` por la IP real del VPS de aplicación.
> Puerto 5432 (PostgreSQL) nunca expuesto — solo pgBouncer en 6432.

---

## 2. PostgreSQL 16

```bash
apt install -y postgresql-common
/usr/share/postgresql-common/pgdg/apt.postgresql.org.sh
apt install -y postgresql-16 postgresql-16-pgvector

systemctl enable postgresql
systemctl start postgresql
```

### Configurar escucha solo en localhost

Editar `/etc/postgresql/16/main/postgresql.conf`:
```
listen_addresses = 'localhost'
port = 5432
```

Editar `/etc/postgresql/16/main/pg_hba.conf` — agregar al final:
```
# pgBouncer se conecta como local desde localhost
host    blog_db    blog_user    127.0.0.1/32    scram-sha-256
```

```bash
systemctl restart postgresql
```

### Crear base de datos y usuario

```bash
sudo -u postgres psql <<EOF
CREATE DATABASE blog_db;
CREATE USER blog_user WITH ENCRYPTED PASSWORD '<POSTGRES_PASSWORD>';
GRANT ALL PRIVILEGES ON DATABASE blog_db TO blog_user;
\c blog_db
GRANT ALL ON SCHEMA public TO blog_user;
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
EOF
```

Verificar extensiones:
```bash
sudo -u postgres psql -d blog_db -c "\dx"
```

---

## 3. pgBouncer

```bash
apt install -y pgbouncer
```

### /etc/pgbouncer/pgbouncer.ini

```ini
[databases]
blog_db = host=127.0.0.1 port=5432 dbname=blog_db

[pgbouncer]
pool_mode = session
listen_port = 6432
listen_addr = 0.0.0.0
auth_type = scram-sha-256
auth_file = /etc/pgbouncer/userlist.txt
max_client_conn = 100
default_pool_size = 20
min_pool_size = 5
reserve_pool_size = 5
server_reset_query = DISCARD ALL
log_connections = 0
log_disconnections = 0
ignore_startup_parameters = extra_float_digits
```

### /etc/pgbouncer/userlist.txt

```
"blog_user" "<SCRAM_HASH>"
```

Generar el hash SCRAM desde psql:
```bash
sudo -u postgres psql -c "SELECT concat('\"blog_user\" \"', passwd, '\"') FROM pg_shadow WHERE usename='blog_user';"
```

Pegar el resultado completo en `userlist.txt`.

```bash
systemctl enable pgbouncer
systemctl start pgbouncer
```

Verificar que pgBouncer acepta conexiones:
```bash
psql -h 127.0.0.1 -p 6432 -U blog_user -d blog_db -c "SELECT version();"
```

---

## 4. Script de backup diario

### /opt/backups/backup-blog.sh

```bash
#!/bin/bash
set -euo pipefail

BACKUP_DIR=/opt/backups/blog
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME=blog_db
DB_USER=blog_user

mkdir -p "$BACKUP_DIR"

pg_dump -U "$DB_USER" -h 127.0.0.1 -p 5432 -Fc "$DB_NAME" \
    > "$BACKUP_DIR/blog_${DATE}.dump"

find "$BACKUP_DIR" -name "*.dump" -mtime +7 -delete

echo "$(date): backup completado — blog_${DATE}.dump"
```

```bash
chmod +x /opt/backups/backup-blog.sh
mkdir -p /opt/backups/blog
```

### Cron — 03:00 UTC diario

```bash
crontab -e
```

Agregar:
```
0 3 * * * /opt/backups/backup-blog.sh >> /var/log/backup-blog.log 2>&1
```

### Probar backup y restore

```bash
# Backup manual
/opt/backups/backup-blog.sh

# Listar backups
ls -lh /opt/backups/blog/

# Test de restore en base temporal
sudo -u postgres createdb blog_test
pg_restore -U blog_user -h 127.0.0.1 -p 5432 -d blog_test /opt/backups/blog/<archivo>.dump
sudo -u postgres dropdb blog_test
```

---

## 5. Verificación final

```bash
# PostgreSQL corriendo
systemctl status postgresql

# pgBouncer corriendo
systemctl status pgbouncer

# Conexión desde el VPS App (correr desde VPS App)
psql "host=<DB_VPS_IP> port=6432 dbname=blog_db user=blog_user" -c "SELECT version();"

# Firewall
ufw status verbose

# Espacio disponible para backups
df -h /opt/backups
```

---

## Variables de entorno resultantes (en el VPS App)

```
POSTGRES_HOST=<DB_VPS_IP>
POSTGRES_PORT=6432
POSTGRES_DB=blog_db
POSTGRES_USER=blog_user
POSTGRES_PASSWORD=<password>
```

> `CONN_MAX_AGE=0` ya está configurado en `backend/core/settings/base.py`
> para compatibilidad con pgBouncer en session mode.
