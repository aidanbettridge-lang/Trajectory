# Engineering Methodology

## Coordinate convention

The internal trajectory engine uses:

- measured depth increasing downhole;
- inclination in degrees from vertical;
- azimuth in degrees clockwise from North;
- North/East/TVD coordinates in the project's engineering length unit;
- canonical calculation examples in metres.

Absolute CRS transformation is intentionally separated from the directional survey engine. A project records EPSG/CRS metadata; external spatial libraries/services should perform authoritative CRS transformations in production.

## Minimum curvature

The survey engine implements the standard minimum-curvature method. For each station pair it computes dogleg angle, ratio factor, North/East/TVD increments and derived DLS. Near-zero doglegs use a stable ratio-factor limit rather than division by zero.

Derived station values include TVD, North, East, vertical section, closure, DLS, build rate and turn rate.

No displayed rounded value is fed back into subsequent calculations.

## Automatic trajectory generation

The v1 solver currently generates J-profile candidates over a configurable grid of KOP and build rates. Each candidate is converted into a minimum-curvature station set and evaluated against hard/soft constraints. Hard failures are rejected. Remaining candidates are scored using transparent objective weights.

The solver is intentionally extensible: alternative section solvers can be added without changing the persistence model.

## Constraint evaluation

Implemented constraints include:

- global maximum DLS;
- global maximum inclination;
- target positional tolerance;
- target entry inclination range;
- formation maximum/minimum inclination and DLS rules;
- casing-point TVD windows and local directional rules.

Spatial utilities also support boundary, simple exclusion-volume and planar-fault evaluations for v1.2 workflows.

## Closest approach

v1.0 geometric anti-collision is explicitly **centreline-only**. It calculates continuous 3D segment-to-segment minimum distance rather than comparing only matching survey stations.

The result includes interpolated subject MD, offset MD, 3D distance and horizontal/vertical components.

This result must never be presented as uncertainty-based clearance.

## Survey uncertainty / anti-collision

The v1.1 boundary delegates covariance/error-model calculations to the uncertainty microservice. The implementation is pinned to an explicit `welleng` version and records model/framework metadata in its response.

Commercial release requires controlled verification against accepted ISCWSA diagnostic datasets, documented tolerances and engineering sign-off.

If magnetic reference inputs or a configured uncertainty service are unavailable, EOU is reported as unavailable. The UI does not create a decorative or assumed ellipse.

## Directional complexity

The v1.4 complexity score is a transparent engineering heuristic, not a safety standard. It combines normalised contributions from maximum DLS, cumulative dogleg, tortuosity, high inclination and proximity to offsets. The components are available for explanation and may later be organisation-configurable.
