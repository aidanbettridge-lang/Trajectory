# EngiWell Trajectory SaaS

Standalone cloud SaaS for constraint-driven well trajectory planning, anti-collision screening, operational replanning and multi-solution optimisation.

**Product boundary:** EngiWell Trajectory is a separate SaaS product line. It has its own application code, PostgreSQL database, deployment, product entitlement model and release lifecycle. It may reuse the same EngiWell Supabase Auth tenant for a common identity experience, but it does **not** read or write WellLens application tables directly.

## v0.1.2 deployment update

This complete package includes the v0.1.1 build corrections and the Next.js 16/Supabase session-refresh fix, with explicitly typed cookie callbacks. See `RELEASE-v0.1.2.md` for deployment and testing instructions.

For an existing, already initialised Trajectory database, use the normal Render build command `npm install && npx prisma generate && npm run build` and start command `npm run start`. No database schema changes are included. Do not repeat `prisma db push` on routine deployments. The application remains an evaluation build; keep `AUTH_MODE=supabase` explicitly configured on Render and do not enable the WellLens bridge or use operational well data until security and engineering acceptance checks are complete.

## Implemented scope

The codebase implements the development specification through the v1.4 product architecture:

- v1.0: project coordinate metadata, targets, hard/soft waypoints, deterministic manual trajectory sections, minimum-curvature trajectory engine, J-profile automatic solver, DLS/inc/azimuth constraints, formation constraints, editable casing-point windows, survey CSV/XLSX import, 2D plan/section plots, interactive 3D view, survey table, continuous 3D closest-approach screening, PDF/XLSX reporting, revisioned plans and organisation-scoped security.
- v1.1: survey-programme/error-model data structures, legacy-well quality classification, an isolated ISCWSA uncertainty/clearance service interface, EOU covariance output, Separation Factor clearance output and ladder plotting. The service is deliberately unavailable rather than approximated if it is not deployed/configured.
- v1.2: planar formation geometry support, fault/exclusion/boundary domain logic, spatial feature storage, GeoJSON/KML import/export and a provider-independent map/spatial-context view.
- v1.3: actual-vs-plan comparison, projection ahead, replan-from-current-survey workspace/API that preserves the drilled prefix, and sidetrack parent/child wellbore workflow.
- v1.4: multiple feasible solutions, weighted optimisation, scenario comparison, sensitivity runs and transparent directional-complexity scoring.

See `docs/IMPLEMENTATION-STATUS.md` for the distinction between implemented code and production configuration/acceptance work.

## Architecture

```text
                   +----------------------------+
                   | Shared EngiWell Auth       |
                   | Supabase Auth (optional)   |
                   +-------------+--------------+
                                 |
               +-----------------v-----------------+
               | EngiWell Trajectory SaaS          |
               | Next.js / React / Prisma           |
               | Dedicated Trajectory PostgreSQL DB |
               +---------+------------------+-------+
                         |                  |
              server-to-server       engineering service
                         |                  |
              +----------v------+    +------v----------------+
              | WellLens Bridge |    | Uncertainty Service   |
              | API contract    |    | FastAPI + welleng      |
              +----------+------+    +------------------------+
                         |
              +----------v----------------+
              | WellLens SaaS             |
              | Separate app + database   |
              +---------------------------+
```

The WellLens bridge is supplied as a separate patch package. Trajectory never receives WellLens database credentials.

## Local setup

Prerequisites:

- Node.js 24 or compatible version supported by the selected deployment environment
- PostgreSQL/Supabase database dedicated to EngiWell Trajectory
- npm
- Python 3.11+ only if v1.1 uncertainty/ISCWSA calculations are enabled

```bash
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

For production, create and review a checked-in Prisma migration from the supplied schema before running `prisma migrate deploy`.

`AUTH_MODE=demo` is for local engineering evaluation only. Set `AUTH_MODE=supabase` for hosted use.

## Separate database requirement

`DATABASE_URL` and `DIRECT_URL` **must point to the EngiWell Trajectory database**. Do not point them at the WellLens database.

The Trajectory database stores external WellLens identifiers/snapshots only when an engineer explicitly links an offset or publishes an approved plan.

## Shared EngiWell identity

To provide a seamless product experience without coupling application data, configure Trajectory with the same Supabase Auth tenant used by other EngiWell products:

```env
AUTH_MODE=supabase
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

Users still receive Trajectory-specific organisation membership and product entitlement records in the Trajectory database.

## WellLens integration

Deploy the separate `WellLens-Trajectory-Bridge-v0.17.25` patch into WellLens, then configure:

```env
WELLLENS_API_URL=https://welllens.engiwell.io
WELLLENS_INTEGRATION_SECRET=<high-entropy-server-secret>
```

The bridge supports:

- organisation-linked listing of WellLens wells;
- retrieving normalised directional survey stations;
- capturing an immutable survey snapshot when selected as an offset;
- publishing an approved EngiWell Trajectory survey to a bridge record in WellLens.

The current WellLens v0.17.25 well model does not provide a guaranteed absolute surface coordinate/CRS for every well. Trajectory therefore refuses to use an imported WellLens trajectory for meaningful closest-approach screening until absolute surface North/East are supplied in the active project CRS. It never silently assumes `(0,0)`.

See `docs/WELLLENS-INTEGRATION.md`.

## ISCWSA / uncertainty service

Start the optional engineering service separately:

```bash
cd services/uncertainty
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
UNCERTAINTY_SERVICE_TOKEN=local-development-token uvicorn main:app --host 0.0.0.0 --port 8010
```

Then configure the Next.js application:

```env
UNCERTAINTY_SERVICE_URL=http://localhost:8010
UNCERTAINTY_SERVICE_TOKEN=local-development-token
```

The service currently exposes:

- `POST /eou`
- `POST /clearance`
- `GET /models`
- `GET /health`

It uses `welleng==0.29.0` with the `ISCWSA MWD Rev5.11` model string. Before commercial release, run the supplied/official diagnostic datasets in your controlled CI environment and document numerical acceptance tolerances. Do not describe the product as ISCWSA-certified unless such certification is separately obtained.

## Engineering tests

After dependencies are installed:

```bash
npm run test:engineering
npm run typecheck
npm run build
```

The dependency-free engineering core can also be compiled separately with TypeScript. The implementation package was checked with vertical/horizontal minimum-curvature cases, a 100 m parallel-well closest-approach case and multi-candidate solver generation.

## Reporting

`GET /api/reports/plan?planId=<id>&format=xlsx`

Produces workbook sheets for:

- Summary
- Survey
- Targets
- Constraints
- Formation Intersections
- Casing
- Anti-Collision
- Assumptions
- Scenarios

`format=pdf` renders the trajectory-plan report through Puppeteer.

## Deployment

The repository includes `render.yaml` as a starting point. Recommended production topology:

- one Render web service for the Next.js SaaS;
- a separate Supabase/PostgreSQL project/database for Trajectory;
- one small private/internal service for uncertainty calculations;
- WellLens deployed independently with the bridge endpoints;
- server-only integration secrets in each product.

Do not make the uncertainty service public without authentication/rate limiting.

## Engineering governance

Core trajectory calculations are deterministic. The product intentionally does not use an LLM to create engineering survey coordinates. Calculation provenance is stored on plan revisions. Approved revisions are immutable in normal workflow; a changed plan becomes a new revision.

This software is engineering decision support and must be reviewed by competent engineering personnel before operational use.
