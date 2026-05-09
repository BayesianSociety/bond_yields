# Official Government Bond Yields

Full-stack Next.js application for official open-source government bond yield monitoring.

## Run Locally

```bash
cd /home/postnl/bond_yields
INGESTION_SECRET=dev-secret npm run dev
```

Open:

```text
http://localhost:3000
```

## Refresh Official Bank Of Canada Data

```bash
curl -X POST http://localhost:3000/server/ingestion/run \
  -H "content-type: application/json" \
  -H "x-ingestion-secret: dev-secret" \
  -d '{"mode":"latest","sourceKey":"bank-of-canada"}'
```

## Verify

```bash
npm run typecheck
npm test
npm run build
```

## Local Data

SQLite database:

```text
/home/postnl/bond_yields/data/bond-yields.sqlite
```

Raw official source snapshots:

```text
/home/postnl/bond_yields/data/raw-sources/
```

Keep `INGESTION_SECRET` set when running the app, because manual refresh and protected ingestion depend on it.
