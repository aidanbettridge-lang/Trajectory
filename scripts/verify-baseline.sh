#!/usr/bin/env bash
set -euo pipefail
# The same dedicated Trajectory project must be configured in both URLs.
: "${DATABASE_URL:?Set DATABASE_URL}" "${DIRECT_URL:?Set DIRECT_URL}"
npx prisma migrate diff --from-schema-datasource prisma/baseline-v0.1.2.prisma --to-schema-datamodel prisma/baseline-v0.1.2.prisma --exit-code
