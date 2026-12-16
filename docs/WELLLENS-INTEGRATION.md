# WellLens Integration

## Principle

WellLens and EngiWell Trajectory remain separate SaaS products.

Trajectory never receives WellLens database credentials and never imports the WellLens Prisma schema. The integration contract is HTTP/server-to-server only.

## Linking an organisation

Trajectory stores an `ExternalOrganisationLink` containing the external WellLens organisation ID. Only a Trajectory owner/admin should create or change this mapping.

The Trajectory server calls WellLens with:

- `Authorization: Bearer <WELLLENS_INTEGRATION_SECRET>`
- `X-EngiWell-Organisation: <external WellLens organisation id>`

## Reading legacy wells

The bridge returns normalised metadata and survey stations. When the engineer selects a legacy well for anti-collision, Trajectory records a survey snapshot and the external WellLens well ID for auditability.

### Surface coordinate gap in WellLens v0.17.25

The examined WellLens baseline does not guarantee an absolute surface North/East/CRS on each `Well`. Relative trajectory station coordinates therefore cannot safely be compared with a new plan until the offset's absolute surface position is established.

Trajectory requires the engineer to supply missing surface coordinates in the active project CRS before adding that legacy well to geometric/uncertainty clearance calculations. It must not default to `(0,0)`.

A future WellLens release can populate bridge-level `surfaceNorth`, `surfaceEast` and `crsEpsg`; Trajectory will consume them when provided.

## Publishing to WellLens

Publishing is explicit and server-side. The bridge stores the approved external plan/revision and survey in a dedicated WellLens bridge table. It does not silently rewrite a historical schematic revision.

A later WellLens UI enhancement can offer an explicit "Use approved Trajectory plan" action to copy/reference the bridge record in a new WellLens revision.

## Versioning

The bridge is independently versioned. Integration responses should remain backward-compatible or expose a contract version before fields are removed/renamed.
