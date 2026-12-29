# Homa

Site-e moarefi-e hakaton-e Homa, ba form-e darkhast va panel-e modiriat.

| Bakhsh | Tech | Kar |
|---|---|---|
| `web/` | Next.js 16 (App Router), TypeScript, CSS Modules | Landing, form-ha, panel (`/admin`) |
| `api/` | Express 5, TypeScript, Drizzle, PostgreSQL, Zod | API, session-ha, file-ha, log |
| `Caddyfile` | Caddy 2 | HTTPS va tanha dar be biroon |

## Ejra rooye server (Docker)

1. Domain ro be IP-e server vasl kon va port-haye 80 va 443 ro baz bezar.
2. Tanzimat:
   ```sh
   cp .env.example .env
   # SITE_URL=https://domain-e-to
   # POSTGRES_PASSWORD=  ->  openssl rand -hex 24
   docker compose up -d --build
   ```
3. Avalin modir ro besaz (ramz ro khodesh miporse, dast-e kam 12 harf):
   ```sh
   docker compose exec api node dist/cli/create-owner.js ali "علی"
   ```
4. Panel: `https://domain-e-to/admin`. Landing hich link-i behesh nadare.

## Ejra rooye system-e khodet

Node 22 va PostgreSQL lazem dari.

```sh
createuser homa --pwprompt          # ramz: homa
createdb homa -O homa && createdb homa_test -O homa

cd api && cp .env.example .env && npm ci
npm run owner:create -- ali "علی"
npm run dev                         # http://localhost:4000

cd ../web && cp .env.example .env.local && npm ci
npm run dev                         # http://localhost:3000
```

`npm test` tu `api/` rooye `homa_test` ejra mishe va oon database ro khali mikone. Database-e dige: `TEST_DATABASE_URL` (esm-esh bayad ba `_test` tamum beshe).

## Naghsh-ha

| | Didan va download-e resume | Taghir-e vaziat va yaddasht | Hazf-e darkhast | User-ha va faaliat-ha |
|---|---|---|---|---|
| بیننده `viewer` | ✓ | | | |
| بررسی‌کننده `editor` | ✓ | ✓ | | |
| مدیر `owner` | ✓ | ✓ | ✓ | ✓ |

Ghanoon-ha tu `api/src/modules/auth/permissions.ts` hastan. `web/lib/permissions.ts` faghat zaher-e panel ro tanzim mikone.

## Structure

```
api/src
  config/       env, ba validation dar shoro
  db/           schema, connection, migration
  shared/       error-ha, validation, logger
  middleware/   session, origin, rate limit, error handler
  modules/      har module: routes -> service -> repository
    applicants/ partners/ auth/ users/ audit/ files/
  container.ts  tanha jayi ke ghet'e-ha be ham vasl mishan (dependency injection)
web
  app/          route-ha
  features/     landing (va sky/ baraye animation), join, admin
  components/   chizhaye moshtarak
  lib/          ertebat ba API, type-ha, permission
```

- **Avaz kardan-e matn-e landing:** `web/features/landing/Sections.tsx`, `Opening.tsx`, `Closing.tsx`
- **Avaz kardan-e telefon va email:** `web/features/landing/SiteFooter.tsx`
- **Taghir-e database:** `api/src/db/schema.ts` ro avaz kon, ba'd `npm run db:generate`. Migration dar start-e API khodesh ejra mishe.
- **Bordan-e file-ha be S3 / MinIO / ArvanCloud:** ye class-e jadid baraye `FileStorage` besaz va tu `container.ts` jaygozin kon.

## Amniat

- Ramz ba scrypt hash mishe. Token-e session faghat be soorat-e hash zakhire mishe.
- Session: cookie-e `HttpOnly`, `SameSite=Strict`, `__Host-` (rooye HTTPS). 12 saat etebar, 2 saat bikari.
- Taghir-e naghsh, gheir-faal kardan ya ramz-e jadid, session-haye oon user ro hamoon lahze mibande.
- User-e jadid ta ramz-esh ro avaz nakone, hich chiz-e panel ro nemibine.
- CSRF: barresi-e `Origin`. XSS: CSP ba nonce. SQL injection: query-haye parametri.
- Resume: faghat PDF, ta 5MB, ba barresi-e mohtava. Biroon az web zakhire mishe va faghat be soorat-e download baz mishe.
- Rate limit rooye login va form-ha, ba IP-e vaghei ke Caddy mide.
- **API ro hargez bedoon-e Caddy (ya proxy-e moshabeh) rooye internet nazar:** Next.js header-e `X-Forwarded-For`-e karbar ro hamoon-joori rad mikone.
- Age poshte CDN (Cloudflare, ArvanCloud) mizari, `trusted_proxies` ro tu Caddyfile tanzim kon, vagarna hame-ye karbar-ha ba IP-e CDN shomorde mishan.

## Backup

```sh
docker compose exec -T db pg_dump -U homa homa | gzip > homa-$(date +%F).sql.gz
docker compose cp api:/data/resumes ./resumes-$(date +%F)
```

In file-ha etelaat-e shakhsi daran. Ramz-gozari-shoon kon va jaye amn negah dar.
