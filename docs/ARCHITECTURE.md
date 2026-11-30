# Blog Reinaldo — Architecture

> Este documento se completa a medida que se implementa cada spec.
> No documentar lo que aún no existe.

## Infraestructura

```
31.97.252.158 — VPS Hostinger (único servidor)
└── Docker Compose
    ├── traefik    :80/:443   público — reverse proxy + SSL Let's Encrypt
    ├── backend    :8000      interno — Django 5 + Gunicorn
    ├── frontend   :3000      interno — Next.js 16
    ├── db         :5432      interno — PostgreSQL 16 + pgvector
    ├── redis      :6379      interno — Celery broker + cache
    └── celery                interno — worker + beat
```

**Regla de red:** solo los puertos 80 y 443 están expuestos al exterior.
PostgreSQL (5432) y Redis (6379) solo accesibles dentro de la red Docker interna.
Imagen DB: `pgvector/pgvector:pg16` (incluye la extensión vector sin config extra).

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
