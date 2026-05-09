# Design Prompt For A Full Stack Government Bond Yield Application

## Product Goal

Create a professional financial application that reports major official government bond yields for the United States, the euro area interpretation of the European Union request, the United Kingdom, Japan, Canada, and Australia.

The application must use only official, open, unpaid sources. It must never infer yields from news, market commentary, paid terminals, unofficial mirrors, search snippets, or secondary data providers. Every displayed number must be traceable to an official publisher, an official source link, an observation date, a retrieval time, a stored raw source snapshot, and the parser version that produced the normalized observation.

The application must be implemented as one Next.js project. Next.js must provide both the front end and the server side. SQLite must store raw source evidence, normalized observations, revision history, source health, and ingestion run status. Python must not be used in the implementation.

The application must support both historical official yields and future official updates. Historical yields must come from configured official historical files, official historical feeds, or official year based source pages. Future updates must come from repeated official source ingestion runs against the configured source registry. The application must not perform broad web searches to find yield values.

## Product Standard

Build a serious market monitoring tool, not a marketing page.

The first screen must be the actual dashboard. It must show current official yields, source health, observation dates, staleness, and direct official source evidence. It must look modern, calm, data dense, and professional. It should feel suitable for a finance team, treasury analyst, investment analyst, or macroeconomic researcher.

The design should avoid decorative excess. Use restrained color, clear spacing, compact tables, reliable charts, readable typography, and obvious source provenance.

## Required Technology

- Use Next.js with the App Router.
- Use TypeScript for all application code.
- Use React Server Components for server rendered dashboard data.
- Use React Client Components only where interaction is required, such as chart tooltips, filters, tabs, and refresh controls.
- Use Next.js Route Handlers for server side ingestion and data endpoints.
- Use SQLite for persistent storage.
- Use a Node.js runtime for every route that reads or writes SQLite or the local file system.
- Store raw official source files on persistent disk.
- Use Cascading Style Sheets modules, a small global stylesheet, or a locally configured design system. Do not make the interface depend on a separate server framework.
- Do not use Python, Flask, Fast Application Programming Interface, Express, a separate worker service, or a separate data service.

If the deployed Node.js version supports the built in `node:sqlite` module, use it for database access. If the chosen deployment environment does not support that module, use one maintained SQLite driver from the Node.js ecosystem, but keep all database access inside the Next.js server side.

## Deployment Constraint

SQLite requires persistent writable storage. The application must be deployed on a server or container with a persistent mounted volume for the SQLite database and raw source files.

Do not deploy the write path to an environment where the local file system is ephemeral. If a serverless platform is used, confirm that it provides persistent storage for the database file and raw official source snapshots. There must be one primary writer for ingestion. Multiple readers are acceptable.

Enable SQLite write-ahead logging and foreign key enforcement during database initialization. Use a busy timeout so short write contention does not fail immediately.

## Official Data Principles

1. Use official publishers only.
   The source must be a government treasury, a finance ministry, a central bank, or an official debt management publisher.

2. Treat official estimates as data.
   Several official publishers publish constant maturity estimates, fitted curves, benchmark yields, or assessed yields. The system may ingest those official published outputs. The system must not recreate curves from bond prices.

3. Do not invent missing values.
   If an official source does not publish a value for a date or maturity, store and display a missing value. Do not interpolate, extrapolate, average, forward fill, back fill, or substitute another source.

4. Keep measures separate.
   A United States par yield, a euro area par yield, a United Kingdom spot yield, a Japan constant maturity yield, a Canada benchmark yield, and an Australia government bond yield are different measures. The dashboard may compare them, but every row must carry a clear measure label.

5. Preserve source evidence.
   Every ingestion run must save the unchanged raw official response before parsing. The application must compute and store a checksum for the raw source content.

6. Record official revisions.
   If a later official source snapshot changes a previously stored observation, record the change as a revision. Do not silently overwrite the original value.

7. Fail loudly on source changes.
   If a publisher changes a file layout, column name, data unit, date format, or expected series key, mark the source as unhealthy and show a source health warning.

8. Use display rounding only in the presentation layer.
   Store the original published precision. If a chart or table rounds a value, the source evidence view must still show the original value.

9. Support historical backfill from official sources.
   The system must be able to ingest historical official observations where the publisher provides historical files, archives, feeds, or year based pages. Historical ingestion must follow the same source evidence, checksum, parser, validation, and revision rules as daily ingestion.

10. Support future updates through deterministic ingestion.
    The system must update yields by re-fetching the configured official source links and official download patterns from the source registry. It must not use a general web search, news search, artificial intelligence summary, or unofficial search result to discover or fill yield values.

## Official Source Registry

Create a static TypeScript source registry. This registry is the only place where source domains, source labels, enabled maturities, expected measures, publication cadence, and parser names are configured.

Each registry entry must include:

- Source key
- Jurisdiction label
- Official publisher name
- Official source page
- Official download source pattern
- Allowed official host names
- Dataset label
- Measure label
- Instrument scope
- Supported maturities
- Default displayed maturities
- Unit
- Compounding convention, when published
- Day count convention, when published
- Publisher local time zone
- Expected publication cadence
- Parser name
- Parser version
- Staleness rule
- Historical backfill strategy
- Future update strategy

## Official Source Decisions

| Requested market | Official publisher | Dataset | Preferred measure | Default displayed maturities | Access method | Important note |
| --- | --- | --- | --- | --- | --- | --- |
| United States | United States Department of the Treasury | Daily Treasury Par Yield Curve Rates | Official par yield curve rate | Two years, five years, ten years, thirty years | Official Treasury page and official machine readable files | These are official constant maturity par yields from the Treasury par yield curve. |
| European Union request | European Central Bank | Yield curve dataset for euro area central government bonds | Euro area all ratings government par yield curve | Two years, five years, ten years, thirty years | European Central Bank data service and official download | This is the euro area government bond curve. It is not a curve for supranational European Union bonds. |
| United Kingdom | Bank of England | Yield curves, daily nominal government liability curve | Official nominal government liability spot curve | Two years, five years, ten years, thirty years | Official downloadable workbook or official compressed archive | The Bank of England publishes files rather than a general programming interface for this data. |
| Japan | Ministry of Finance Japan | Interest Rate data for Japanese government bonds | Official semiannual compound constant maturity rate | Two years, five years, ten years, twenty years, thirty years, forty years | Official current and historical files | The rates are official constant maturity rates based on prevailing secondary market prices. |
| Canada | Bank of Canada | Selected benchmark Government of Canada bond yields | Official benchmark bond yield | Two years, five years, ten years, long term | Bank of Canada Valet web service and official downloadable formats | These are benchmark issue yields, not a complete fitted curve. |
| Australia | Reserve Bank of Australia | Capital Market Yields, Government Bonds, Daily, table F2 | Official Australian Government bond yield series | Two years, three years, five years, ten years | Official Reserve Bank of Australia spreadsheet | The Reserve Bank of Australia notes that recent values are its own assessment of closing yields. |

## Official Source Links

United States:

- [United States Department of the Treasury daily par yield curve rates](https://home.treasury.gov/resource-center/data-chart-center/interest-rates/TextView?field_tdr_date_value=2026&type=daily_treasury_yield_curve)
- [United States Department of the Treasury interest rate Extensible Markup Language files](https://home.treasury.gov/policy-issues/financing-the-government/interest-rate-statistics/interest-rate-xml-files)

European Union request:

- [European Central Bank yield curve methodology](https://data.ecb.europa.eu/methodology/yield-curves)
- [European Central Bank yield curve dataset information](https://data.ecb.europa.eu/data/datasets/yc/data-information)
- [European Central Bank data service guide](https://data.ecb.europa.eu/help/api/data)
- [European Central Bank example ten year all ratings euro area par yield series](https://data.ecb.europa.eu/data/datasets/YC/YC.B.U2.EUR.4F.G_N_C.SV_C_YM.PY_10Y)

United Kingdom:

- [Bank of England yield curves](https://www.bankofengland.co.uk/statistics/yield-curves)

Japan:

- [Ministry of Finance Japan interest rates](https://www.mof.go.jp/english/policy/jgbs/reference/interest_rate/index.htm)
- [Ministry of Finance Japan interest rate explanation](https://www.mof.go.jp/english/policy/jgbs/reference/interest_rate/qa.htm)
- [Ministry of Finance Japan historical file directory](https://www.mof.go.jp/english/policy/jgbs/reference/interest_rate/historical)

Canada:

- [Bank of Canada selected bond yields](https://www.bankofcanada.ca/rates/interest-rates/canadian-bonds/)
- [Bank of Canada Valet web service guide](https://www.bankofcanada.ca/valet-api-how-to/)

Australia:

- [Reserve Bank of Australia statistical tables](https://www.rba.gov.au/statistics/tables/)
- [Reserve Bank of Australia frequency of statistical releases](https://www.rba.gov.au/statistics/tables/frequency-statistical-releases.html)
- [Reserve Bank of Australia changes to statistical tables](https://www.rba.gov.au/statistics/tables/changes-to-tables.html)

## Project Structure

Use this structure:

```text
bond_yields/
  plan.md
  package.json
  next.config.ts
  tsconfig.json
  app/
    layout.tsx
    page.tsx
    globals.css
    server/
      ingestion/
        run/
          route.ts
      yields/
        latest/
          route.ts
        history/
          route.ts
      sources/
        health/
          route.ts
      revisions/
        route.ts
  components/
    dashboard/
      market-summary-grid.tsx
      latest-yields-table.tsx
      yield-curve-chart.tsx
      source-health-panel.tsx
      source-evidence-drawer.tsx
      market-selector.tsx
      stale-data-badge.tsx
      revision-badge.tsx
    layout/
      application-shell.tsx
      top-bar.tsx
  source/
    database/
      connection.ts
      initialize.ts
      migrations.ts
      queries.ts
      transactions.ts
    ingestion/
      run-ingestion.ts
      source-registry.ts
      ingestion-lock.ts
      fetch-official-source.ts
      store-raw-source.ts
    official-sources/
      united-states-treasury.ts
      european-central-bank.ts
      bank-of-england.ts
      ministry-of-finance-japan.ts
      bank-of-canada.ts
      reserve-bank-of-australia.ts
    normalization/
      normalize-observation.ts
      maturity.ts
      date.ts
    validation/
      validate-source-contract.ts
      validate-observation.ts
      validate-revision.ts
    types/
      source.ts
      observation.ts
      source-health.ts
      ingestion.ts
  data/
    bond-yields.sqlite
    raw-sources/
  tests/
    parser-golden-files/
    source-contracts/
```

All files under `source/database`, `source/ingestion`, and `source/official-sources` must be server only. Add a server only import guard where appropriate so these modules cannot be bundled into client side code.

## Database Design

Create the database in `data/bond-yields.sqlite`.

### Table: `source_runs`

Purpose: one row for each attempt to retrieve and parse an official source.

Fields:

- Source run identifier
- Source key
- Official publisher name
- Dataset label
- Parser name
- Parser version
- Started at in Coordinated Universal Time
- Finished at in Coordinated Universal Time
- Status
- Failure category
- Failure message
- Official source link
- Request method
- Request parameters as text
- Retrieved content type
- Retrieved content byte length
- Retrieved content checksum
- Raw source file path
- Observation count
- Warning count

### Table: `raw_source_files`

Purpose: immutable evidence for the exact official content retrieved.

Fields:

- Raw source file identifier
- Source run identifier
- Source key
- Official publisher name
- Official source link
- Retrieved at in Coordinated Universal Time
- Publisher local retrieval time
- File path
- Content type
- Byte length
- Secure Hash Algorithm 256 checksum

### Table: `observations`

Purpose: normalized official yield observations.

Fields:

- Observation identifier
- Jurisdiction label
- Publisher label
- Dataset label
- Curve label
- Instrument scope
- Measure label
- Maturity label
- Maturity in years
- Observation date
- Publication date, when available
- Published value text
- Value as percent per year
- Unit
- Compounding convention
- Day count convention
- Official series key, when available
- Source run identifier
- Raw source file identifier
- Source row checksum
- First seen at in Coordinated Universal Time
- Last seen at in Coordinated Universal Time
- Active revision flag

Unique rule:

- There can be only one active observation for the same source key, official series key, observation date, measure label, and maturity label.

### Table: `observation_revisions`

Purpose: revision history when an official source changes a previously stored value.

Fields:

- Revision identifier
- Observation identifier
- Previous source run identifier
- New source run identifier
- Previous published value text
- New published value text
- Previous value as percent per year
- New value as percent per year
- Revision detected at in Coordinated Universal Time
- Revision reason

### Table: `source_health`

Purpose: current source status for dashboard and monitoring.

Fields:

- Source key
- Official publisher name
- Last successful source run identifier
- Last attempted source run identifier
- Last successful retrieval time
- Last attempted retrieval time
- Latest official observation date
- Expected latest observation date
- Health status
- Staleness status
- Last warning message
- Last failure message

### Table: `ingestion_locks`

Purpose: prevent overlapping writes.

Fields:

- Lock name
- Lock owner
- Acquired at in Coordinated Universal Time
- Expires at in Coordinated Universal Time

## Source Adapter Requirements

Each official source adapter must expose the same functions:

- `fetchSource`
- `parseSource`
- `normalizeParsedRows`
- `validateParsedRows`
- `getSourceHealth`

Each adapter must accept only the configured source registry entry. Each adapter must reject non official host names.

### United States Department Of The Treasury Adapter

Responsibilities:

1. Retrieve the official daily par yield curve source for the current year and requested historical years.
2. Store the unchanged official response before parsing.
3. Parse all published maturities.
4. Convert official date text into an internal calendar date.
5. Convert `N/A` or equivalent official placeholders into missing values.
6. Store each maturity exactly as published.
7. Preserve the measure label `Treasury par yield`.

Default displayed observations:

- United States, Treasury par yield, two years
- United States, Treasury par yield, five years
- United States, Treasury par yield, ten years
- United States, Treasury par yield, thirty years

### European Central Bank Adapter

Responsibilities:

1. Retrieve official European Central Bank yield curve data for configured series keys.
2. Default to the euro area all ratings central government bond par yield curve.
3. Store every official series key unchanged.
4. Keep highest rating curve data separate if it is added later.
5. Validate that the frequency and unit match the configured source registry.
6. Preserve the label `Euro area all ratings government par yield`.

Default displayed observations:

- Euro area, all ratings government par yield, two years
- Euro area, all ratings government par yield, five years
- Euro area, all ratings government par yield, ten years
- Euro area, all ratings government par yield, thirty years

Important product note:

- The application must label this market as `Euro area` in the table. A small explanatory note may say that this is the selected official implementation of the European Union request.

### Bank Of England Adapter

Responsibilities:

1. Retrieve the official Bank of England yield curve page.
2. Discover the current official workbook or official compressed archive from that page.
3. Download and store the complete official file before parsing.
4. Parse only the nominal government liability curve.
5. Extract only maturities directly available in the official file.
6. Preserve the compounding note published by the Bank of England.
7. Treat revised historical files as official revisions.

Default displayed observations:

- United Kingdom, nominal government liability spot curve, two years
- United Kingdom, nominal government liability spot curve, five years
- United Kingdom, nominal government liability spot curve, ten years
- United Kingdom, nominal government liability spot curve, thirty years

### Ministry Of Finance Japan Adapter

Responsibilities:

1. Retrieve the official current Ministry of Finance Japan interest rate file.
2. Retrieve official historical files during backfill.
3. Parse all published maturity columns from one year through forty years.
4. Convert official placeholder values into missing values.
5. Preserve the official measure label `Government bond constant maturity rate`.
6. Preserve the official compounding label `Semiannual compound`.

Default displayed observations:

- Japan, government bond constant maturity rate, two years
- Japan, government bond constant maturity rate, five years
- Japan, government bond constant maturity rate, ten years
- Japan, government bond constant maturity rate, twenty years
- Japan, government bond constant maturity rate, thirty years
- Japan, government bond constant maturity rate, forty years

### Bank Of Canada Adapter

Responsibilities:

1. Retrieve selected Government of Canada benchmark yields from the official Bank of Canada Valet web service.
2. Store the response exactly as returned.
3. Store every official series identifier unchanged.
4. Preserve benchmark issue metadata when the official source publishes it.
5. Keep benchmark bond yields separate from any zero coupon curve.

Configured official Valet series keys:

- Two year: `BD.CDN.2YR.DQ.YLD`
- Three year: `BD.CDN.3YR.DQ.YLD`
- Five year: `BD.CDN.5YR.DQ.YLD`
- Seven year: `BD.CDN.7YR.DQ.YLD`
- Ten year: `BD.CDN.10YR.DQ.YLD`
- Long term: `BD.CDN.LONG.DQ.YLD`
- Long term real return bond: `BD.CDN.RRB.DQ.YLD`

Displayed CANSIM identifiers on the official page:

- Two year: `V39051`
- Three year: `V39052`
- Five year: `V39053`
- Seven year: `V39054`
- Ten year: `V39055`
- Long term: `V39056`
- Long term real return bond: `V39057`

Default displayed observations:

- Canada, Government of Canada benchmark yield, two years
- Canada, Government of Canada benchmark yield, five years
- Canada, Government of Canada benchmark yield, ten years
- Canada, Government of Canada benchmark yield, long term

### Reserve Bank Of Australia Adapter

Responsibilities:

1. Retrieve the official Reserve Bank of Australia statistical table page.
2. Download table F2, Capital Market Yields, Government Bonds, Daily, from the official spreadsheet link.
3. Store the complete official spreadsheet before parsing.
4. Parse only Australian Government bond series and the inflation indexed series if it is enabled later.
5. Store publication date metadata from the spreadsheet when available.
6. Preserve the source note that recent values are Reserve Bank of Australia assessments.

Default displayed observations:

- Australia, Australian Government bond yield, two years
- Australia, Australian Government bond yield, three years
- Australia, Australian Government bond yield, five years
- Australia, Australian Government bond yield, ten years

## Ingestion Flow

Create the main function at `source/ingestion/run-ingestion.ts`.

The function must:

1. Open the SQLite database.
2. Initialize the schema if needed.
3. Acquire an ingestion lock.
4. Load the source registry.
5. Select all enabled sources or a requested source key.
6. For each source, create a `source_runs` row with status `running`.
7. Fetch the official source from an allowed host name.
8. Store the raw source body under `data/raw-sources`.
9. Compute the raw source checksum.
10. Parse the raw source with the source specific parser.
11. Validate the parsed rows against the source contract.
12. Normalize parsed rows into the observation shape.
13. Insert observations inside a database transaction.
14. Detect official revisions and write `observation_revisions` rows.
15. Update `source_health`.
16. Mark the `source_runs` row as `succeeded` or `failed`.
17. Release the ingestion lock.

The ingestion process must be idempotent. Running it twice against the same official source content must not create duplicate observations.

The same ingestion engine must support two modes:

- Historical backfill mode, which retrieves official historical source files, archives, feeds, or year based source pages configured in the source registry.
- Future update mode, which retrieves the latest configured official source files or feeds and inserts only new or revised official observations.

Both modes must store raw source snapshots and use the same parser and validation rules. Neither mode may search the public web for yield values.

## Server Routes

All server routes must set the Node.js runtime.

Each route that reads current market data must use dynamic rendering so it does not accidentally serve stale cached values.

### Route: `/server/ingestion/run`

Purpose:

- Run ingestion for all enabled official sources or for one requested source.

Request method:

- `post`

Security:

- Require a secret token header.
- Reject requests without the correct token.
- Record requester metadata in the source run notes if available.

Response:

- Return source keys processed.
- Return success count.
- Return failure count.
- Return warning count.
- Return latest source health summary.

Supported run modes:

- `latest`, which updates newly published official observations.
- `backfill`, which loads historical official observations from configured official historical sources.
- `source`, which updates or backfills one configured official source key.

### Route: `/server/yields/latest`

Purpose:

- Return the latest active observation for each configured market and maturity.

Request method:

- `get`

Response shape:

- Jurisdiction label
- Publisher label
- Dataset label
- Measure label
- Maturity label
- Observation date
- Value as percent per year
- Published value text
- Staleness status
- Revision flag
- Official source link

### Route: `/server/yields/history`

Purpose:

- Return historical observations for one source key, measure, and maturity.

Request method:

- `get`

Required query values:

- Source key
- Maturity label
- Start date
- End date

The route must return only observations stored from official source ingestion runs. It must never fetch missing historical values from unofficial sources at request time.

### Route: `/server/sources/health`

Purpose:

- Return source status for the health panel.

Request method:

- `get`

### Route: `/server/revisions`

Purpose:

- Return recent official revisions.

Request method:

- `get`

## Front End Dashboard

The main page at `app/page.tsx` must be the dashboard.

It should use a Server Component to load the latest yields, source health, and recent revisions from SQLite. It should pass only the necessary data to Client Components.

### First Screen Layout

Top band:

- Product name: `Official Government Bond Yields`
- Last successful ingestion time
- Button to run a manual refresh
- Compact source health summary

Main content:

- Six market summary cards
- Latest yields comparison table
- Yield curve chart for selected market
- Source health panel
- Recent revisions panel

Secondary content:

- Source evidence drawer
- Historical chart view
- Methodology notes

The first screen must not be a landing page. It must show useful financial data immediately.

### Market Summary Cards

Each card must show:

- Market label
- Ten year yield when available
- Observation date
- Source health badge
- Change since previous observation, if directly available from stored observations
- Official publisher name

Do not calculate change if the previous official observation is missing.

### Latest Yields Table

The table must show:

- Market
- Measure
- Two year value
- Five year value
- Ten year value
- Thirty year value or nearest configured long maturity with a clear label
- Observation date
- Status
- Source

Each cell must be able to show:

- Published value
- Missing
- Stale
- Revised

The table must not hide differences in yield concept. The measure column must always be visible on desktop and must be available in the row detail on mobile.

### Yield Curve Chart

The chart must:

- Plot only maturities available from the selected official source.
- Use the official value as percent per year.
- Show a tooltip with maturity, value, observation date, and measure label.
- Show missing maturities as gaps, not as interpolated points.
- Provide tabs or a segmented control for market selection.
- Use clear axis labels.

### Source Evidence Drawer

When a user selects a value, show:

- Official publisher
- Official source link
- Dataset label
- Measure label
- Maturity label
- Observation date
- Published value text
- Normalized value as percent per year
- Retrieval time
- Raw source checksum
- Parser name
- Parser version
- Revision history, if present

### Source Health Panel

The panel must show:

- Source key
- Publisher
- Latest official observation date
- Last successful retrieval time
- Last attempted retrieval time
- Health status
- Staleness status
- Last warning
- Last failure

Statuses:

- `current`
- `stale`
- `missing`
- `failed`
- `revised`

## Visual Design Direction

Use a quiet institutional design language.

Recommended palette:

- Background: near white
- Surface: white
- Text: charcoal
- Secondary text: cool gray
- Border: light neutral gray
- Primary accent: deep blue
- Positive accent: restrained green
- Warning accent: amber
- Failure accent: muted red

Avoid a page dominated by one hue. Avoid decorative gradient backgrounds, oversized hero text, floating section cards, and ornamental shapes.

Use:

- Compact cards with small border radius
- Clean tables with sticky headers where useful
- Subtle row hover states
- Clear status badges
- Thin chart lines with visible data points
- Tabs or segmented controls for market selection
- Buttons with clear command labels
- Accessible focus states

Do not place cards inside other cards. Do not add feature explanation panels that repeat what the interface already shows. Do not use a marketing hero section.

## Responsive Design

Desktop:

- Use a dashboard grid.
- Keep the comparison table and chart visible without excessive scrolling.
- Keep the source health panel visible in the same page flow.

Tablet:

- Use two columns for market cards.
- Let the chart and table stack.

Mobile:

- Use one column.
- Market cards appear first.
- The table becomes horizontally scrollable or uses expandable rows.
- The source evidence drawer becomes a full screen sheet.

Text must fit inside every component. Long labels must wrap cleanly. Buttons must not overflow. Numeric values must align consistently.

## Scheduling

The application must expose the protected ingestion route. A deployment scheduled task may call this route. The scheduled task is only a trigger; the ingestion logic remains in the Next.js application.

Scheduled updates must always call the configured official source ingestion workflow. They must not perform broad internet searches. New official observations are added to SQLite, existing unchanged observations are left alone, and revised official observations are recorded in revision history.

Recommended polling schedule:

- United States: business days after the expected United States Treasury publication window, with one retry later.
- European Central Bank: European Central Bank business days after the noon Central European Time publication window.
- United Kingdom: business days after noon London time on the business day following the observation date.
- Japan: business days after 09:30 Japan time on the business day following the observation date.
- Canada: Canadian business days after the Bank of Canada publication window, with one retry later.
- Australia: Fridays after the Reserve Bank of Australia weekly publication time, expecting daily values through two business days earlier.

Manual refresh:

- Provide a protected manual refresh button in the dashboard.
- Show progress and final source health.
- Do not block the entire dashboard while ingestion runs.
- The manual refresh must run official source ingestion only. It must not search the web for yield values.

Historical backfill:

- Provide a protected backfill command or protected backfill route option.
- Allow backfill by source key and date range.
- Store every raw official historical source file.
- Keep backfilled observations subject to the same unique keys and revision checks as future updates.
- Show backfill completion status in source health or ingestion run history.

## Staleness Rules

Staleness must be source specific.

The application must account for:

- Local weekends
- Publisher holidays
- Known publication lag
- Weekly publication for Australia
- Different local time zones

If a source is stale, show the latest official value with a stale badge. Do not replace it with another source.

## Validation Rules

Reject or quarantine a parsed source run if:

- The host name is not in the source registry allowlist.
- Required columns are missing.
- The date format cannot be parsed.
- The maturity label is not configured.
- The unit does not match the source registry.
- The same observation appears twice in one source run.
- A value cannot be parsed and is not an official missing value marker.

Warn but do not automatically reject if:

- A yield is negative.
- A yield moves by an unusually large amount.
- A publisher publishes later than expected but still within the staleness rule.

## Testing Plan

Create tests for:

- Database initialization
- Ingestion lock behavior
- Raw source checksum creation
- Each parser with stored official sample files
- Normalization of observation dates and maturity labels
- Revision detection
- Missing value handling
- Source health status
- Latest yields query
- History query
- Dashboard rendering with current, stale, missing, failed, and revised states

Use stored sample official files for deterministic parser tests. Live source contract tests may be added separately, but they must not be required for ordinary local test runs.

## Security Requirements

- The ingestion route must require a secret token.
- The secret token must come from environment configuration.
- The manual refresh button must call a server action or server route that enforces the same authorization rule.
- Do not expose raw source file paths to unauthenticated users.
- Do not expose server environment values to the client side.
- Validate every route input.
- Keep official source allowlists in the source registry.

## Accessibility Requirements

- All interactive controls must be keyboard accessible.
- Charts must have textual summaries.
- Status colors must also have text labels.
- Tables must use proper header relationships.
- Focus states must be visible.
- The source evidence drawer must trap focus while open and close with the Escape key.

## Build Sequence

1. Create the Next.js TypeScript project structure.
2. Add the SQLite database connection, initialization, and migration code.
3. Create the source registry.
4. Implement the Bank of Canada adapter first because its official series identifiers are stable and the official service is structured.
5. Implement the United States Department of the Treasury adapter second.
6. Implement the European Central Bank adapter third.
7. Implement the Ministry of Finance Japan adapter fourth.
8. Implement the Reserve Bank of Australia adapter fifth.
9. Implement the Bank of England adapter sixth because workbook and archive parsing are more source specific.
10. Build the ingestion route.
11. Build latest yields, history, source health, and revisions routes.
12. Build the dashboard Server Component.
13. Build the interactive chart, market selector, source evidence drawer, and manual refresh control.
14. Build the historical chart view and history route.
15. Add protected historical backfill support.
16. Add parser golden file tests.
17. Add database and route tests.
18. Run a local latest ingestion against official sources.
19. Run a local historical backfill against official historical sources.
20. Verify the dashboard shows official values, dates, source links, source health, history, and revision status.

## Acceptance Criteria

The application is complete when:

- It runs as one Next.js application.
- It stores data in SQLite.
- It stores raw official source files unchanged.
- It displays current official yield data for all configured markets where the official source has published data.
- It stores and displays historical official yield data where official historical sources are configured.
- It can update future observations by running deterministic official source ingestion again.
- It never displays inferred or unofficial yields.
- It never searches the public web for yield values.
- It shows missing values honestly.
- It shows stale values with a clear status.
- It shows source evidence for every displayed value.
- It records official revisions.
- It blocks non official source host names.
- It has a professional dashboard design.
- It has deterministic parser tests.
- It has a protected ingestion route.
- It can be deployed on persistent storage without a separate server side application.

## Implementation Reminder

This plan replaces the earlier Python shaped implementation idea. The finance architecture remains the same, but the implementation must be Next.js, TypeScript, React components, Route Handlers, and SQLite.

The most important rule is simple: display only what the official source published, preserve the evidence, and make the user interface clear about what each yield measure actually represents.
