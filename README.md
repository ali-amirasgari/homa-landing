# Homa

Site-e moarefi-e hakaton-e Homa, ba form-e darkhast va panel-e modiriat. Hamechi ye project-e Next.js-e: landing, panel va API.

Next.js 16 (App Router), TypeScript, CSS Modules, Drizzle, PostgreSQL, Zod. Jolosh Caddy baraye HTTPS.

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
   docker compose exec app node dist/create-owner.js ali "علی"
   ```
4. Panel: `https://domain-e-to/admin`. Landing hich link-i behesh nadare.

## Ejra rooye system-e khodet

Node 22 va PostgreSQL lazem dari.

```sh
createuser homa --pwprompt          # ramz: homa
createdb homa -O homa && createdb homa_test -O homa

cp .env.example .env.local && npm ci
npm run owner:create -- ali "علی"
npm run dev                         # http://localhost:3000
```

Site ro ba hamoon address-e `SITE_URL` baz kon. Az address-e dige (masalan `127.0.0.1`) form-ha 403 migiran.

`npm test` rooye `homa_test` ejra mishe va oon database ro khali mikone. Database-e dige: `TEST_DATABASE_URL` (esm-esh bayad ba `_test` tamum beshe).

## Naghsh-ha

| | Didan va download-e resume | Taghir-e vaziat va yaddasht | Hazf-e darkhast | User-ha va faaliat-ha |
|---|---|---|---|---|
| بیننده `viewer` | ✓ | | | |
| بررسی‌کننده `editor` | ✓ | ✓ | | |
| مدیر `owner` | ✓ | ✓ | ✓ | ✓ |

Ghanoon-ha faghat tu `lib/permissions.ts` hastan: server azash baraye ejaze estefade mikone, panel baraye penhan kardan-e dokme-ha.

## Structure

```
app/            safhe-ha, va app/api baraye route handler-ha
features/       landing (va sky/ baraye animation), join, admin
components/     chizhaye moshtarak
lib/            type-ha, permission, ertebat-e browser ba API
server/         faghat server
  config/       env ba validation
  db/           schema va connection
  shared/       error-ha, validation, rate limit, logger
  http/         route.ts (hame-ye check-haye amniati), body, cookie
  modules/      har module: service -> repository
  container.ts  tanha jayi ke ghet'e-ha be ham vasl mishan (dependency injection)
  panel.ts      khoondan-e data baraye safhe-haye panel, ba check-e dastresi
drizzle/        migration-ha
scripts/        sakht-e avalin modir
test/           test-ha
```

- **Route-e jadid:** hamishe ba `publicRoute` ya `panelRoute({ allow })` besaz, ta hich check-i ja nayofte.
- **Avaz kardan-e matn-e landing:** `features/landing/Sections.tsx`, `Opening.tsx`, `Closing.tsx`
- **Avaz kardan-e telefon va email:** `features/landing/SiteFooter.tsx`
- **Taghir-e database:** `server/db/schema.ts` ro avaz kon, ba'd `npm run db:generate`. Migration dar start-e server khodesh ejra mishe.
- **Bordan-e file-ha be S3 / MinIO / ArvanCloud:** ye class-e jadid baraye `FileStorage` besaz va tu `container.ts` jaygozin kon.

## Amniat

- Ramz ba scrypt hash mishe. Token-e session faghat be soorat-e hash zakhire mishe.
- Session: cookie-e `HttpOnly`, `SameSite=Strict`, `__Host-` (rooye HTTPS). 12 saat etebar, 2 saat bikari.
- Taghir-e naghsh, gheir-faal kardan ya ramz-e jadid, session-haye oon user ro hamoon lahze mibande.
- User-e jadid ta ramz-esh ro avaz nakone, hich chiz-e panel ro nemibine.
- CSRF: barresi-e `Origin`. XSS: CSP ba nonce. SQL injection: query-haye parametri.
- Resume: faghat PDF, ta 5MB, ba barresi-e mohtava. Biroon az web zakhire mishe va faghat be soorat-e download baz mishe.
- Rate limit rooye login va form-ha, ba IP-e vaghei ke Caddy mide. Shomaresh tu database-e, pas ba chand instance ham dorost kar mikone.
- **App ro hargez bedoon-e Caddy (ya proxy-e moshabeh) rooye internet nazar:** Next.js header-e `X-Forwarded-For`-e karbar ro hamoon-joori rad mikone.
- Age poshte CDN (Cloudflare, ArvanCloud) mizari, `trusted_proxies` ro tu Caddyfile tanzim kon, vagarna hame-ye karbar-ha ba IP-e CDN shomorde mishan.

## Backup

```sh
docker compose exec -T db pg_dump -U homa homa | gzip > homa-$(date +%F).sql.gz
docker compose cp app:/data/resumes ./resumes-$(date +%F)
```

In file-ha etelaat-e shakhsi daran. Ramz-gozari-shoon kon va jaye amn negah dar.
