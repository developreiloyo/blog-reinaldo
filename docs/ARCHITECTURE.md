# Blog Reinaldo — Architecture

> Este documento se completa a medida que se implementa cada spec.
> No documentar lo que aún no existe.

## Infraestructura (3 nodos)

```
Internet
    │
    ▼
VPS App — Hostinger (Ubuntu 24.04)
    ├── Traefik  (reverse proxy + SSL)
    ├── backend  (Django 5 + Gunicorn)
    ├── frontend (Next.js 16)
    ├── redis    (Celery broker + cache)
    └── celery   (worker + beat)
         │
         │  POSTGRES_HOST:6432 (pgBouncer)
         ▼
VPS DB — Hostinger (Ubuntu 24.04) — dedicado
    ├── pgBouncer   puerto 6432, session mode
    │   └── pool → localhost:5432
    └── PostgreSQL 16
            ├── extensión: vector (pgvector)
            └── extensión: uuid-ossp
```

**Regla de red:** el puerto 6432 del VPS DB solo acepta conexiones
desde la IP del VPS App (firewall ufw). PostgreSQL en 5432 nunca
expuesto externamente.

Setup completo del VPS DB: ver [db-vps-setup.md](db-vps-setup.md).

## Estado de specs

| Spec | Nombre             | Estado                    |
|------|--------------------|---------------------------|
| 01   | Setup base         | EN CURSO — Fase 1 completa |
| 02   | Posts              | PENDIENTE                 |
| 03   | Panel admin        | PENDIENTE                 |
| 04   | Comentarios        | PENDIENTE                 |
| 05   | Newsletter         | PENDIENTE                 |
| 06   | SEO técnico        | PENDIENTE                 |
| 07   | Búsqueda interna   | PENDIENTE                 |
| 08   | pgvector semántico | DIFERIDO                  |
