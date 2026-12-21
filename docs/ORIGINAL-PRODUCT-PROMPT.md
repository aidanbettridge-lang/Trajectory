# Development Prompt — EngiWell Trajectory

## Production cloud-based well trajectory planning, optimisation and anti-collision application

Build a production-ready cloud application for **EngiWell Technologies** called **EngiWell Trajectory**.

EngiWell Trajectory is to be a professional well trajectory planning, optimisation, visualisation and anti-collision application for drilling engineers, well engineers, directional drilling engineers, well integrity engineers, CCS engineers and other well professionals.

The application must integrate closely with the existing **WellLens** platform and use the current WellLens application, database structure, UI components and EngiWell engineering tools as references.

The required scope encompasses all capabilities described below from:

- **Trajectory v1.0**
- **v1.1**
- **v1.2**
- **v1.3**
- **v1.4**

The finished application must not be a demonstration, mock-up or simple trajectory calculator. It must provide a scalable cloud architecture suitable for future commercial deployment.

---

# 1. Product objective

The central design philosophy is:

> **Define where the well needs to go, what it must avoid, and the engineering rules it must obey. EngiWell Trajectory then generates, evaluates and compares practical well trajectories.**

The application must support both conventional manual trajectory planning and more advanced **constraint-driven automatic trajectory generation**.

A user should be able to define:

- surface location;
- coordinate system;
- datum;
- targets;
- target tolerances;
- waypoints;
- trajectory sections;
- casing points;
- formation tops;
- stratigraphy;
- faults;
- permit or lease boundaries;
- exclusion zones;
- legacy wells;
- offset wells;
- maximum inclination;
- maximum dogleg severity;
- maximum build rate;
- maximum turn rate;
- tangent requirements;
- formation-specific requirements;
- target-entry requirements;
- anti-collision limits;
- survey uncertainty;
- directional drilling limits;
- optimisation priorities.

The application should then determine whether a trajectory is feasible and calculate one or more compliant trajectory solutions.

Do not design the application as a black-box AI trajectory generator.

Core engineering calculations must be deterministic, transparent, reproducible and testable.

AI or natural-language functionality may eventually assist users in constructing constraints or explaining results, but it must never replace the underlying deterministic engineering calculations.

---

# 2. Existing EngiWell / WellLens application as the primary reference

Before implementing this module, inspect the **most recently produced WellLens application package/repository** available in the workspace.

Do not assume an old WellLens version is current.

Use the current production code as the source of truth for:

- authentication;
- organisation membership;
- permissions;
- user roles;
- project structure;
- well structure;
- database access;
- Supabase configuration;
- Prisma conventions;
- API conventions;
- navigation;
- page layout;
- cards;
- dialogs;
- forms;
- tables;
- typography;
- responsive behaviour;
- colour system;
- notifications;
- confirmation dialogs;
- error handling;
- exports;
- file storage;
- account controls;
- access approval;
- subscriptions and entitlements where applicable.

Also inspect the recently produced EngiWell standalone HTML engineering applications where available, particularly:

- Well Trajectory Viewer;
- LAS Log Viewer;
- Free Well Schematic Plotter;
- other recently produced EngiWell web-based engineering tools.

Use these as secondary references for:

- engineering plot styling;
- compact parameter panels;
- upload workflows;
- unit selectors;
- CSV/XLSX handling;
- responsive layout;
- engineering data tables;
- hover/crosshair behaviour;
- plot interaction;
- clean EngiWell visual identity.

Do not simply embed the standalone HTML applications.

Reimplement required functionality within the proper cloud application architecture.

---

# 3. Technical architecture

Where practical, follow the same technology architecture currently used by WellLens.

The existing WellLens project should determine exact package versions and implementation conventions rather than this prompt hard-coding outdated package versions.

Expected architecture is broadly:

- Next.js;
- React;
- TypeScript;
- Tailwind;
- shadcn/ui or the current WellLens component system;
- Supabase;
- PostgreSQL;
- Prisma where currently used;
- Supabase authentication;
- organisation-scoped access;
- secure server-side APIs;
- PDF export;
- spreadsheet export;
- cloud file storage.

For 3D visualisation, use an appropriate WebGL framework such as Three.js or the currently preferred equivalent.

For spatial data, preferably use PostgreSQL/PostGIS where available and appropriate.

For coordinate transformations, use a recognised geospatial transformation library capable of handling EPSG coordinate reference systems.

Do not implement critical coordinate conversions using ad-hoc formulas where a validated library is appropriate.

---

# 4. Relationship to WellLens

EngiWell Trajectory must be integrated with WellLens rather than creating a completely separate well database.

The intended data hierarchy is:

**Organisation  
→ Project  
→ Well  
→ Wellbore  
→ Trajectory Plan / Actual Survey / WellLens schematic data**

Reuse the existing WellLens identifiers for:

- organisation;
- project;
- well;
- wellbore where available.

Do not duplicate the same physical well simply because it is being used in Trajectory.

Trajectory-specific data should have its own tables/entities but reference the existing WellLens well and project records.

For example:

`organisation_id`

`project_id`

`well_id`

`wellbore_id`

`trajectory_plan_id`

All trajectory records must remain organisation-scoped.

---

# 5. WellLens legacy-well and offset-well integration

This is a core requirement.

A user planning a new trajectory must be able to access wells already contained within the organisation's WellLens database and select them as:

- nearby wells;
- offset wells;
- legacy wells;
- anti-collision wells;
- reference wells.

Provide an interface called approximately:

**Add Offset Wells**

It should allow the user to choose:

### Existing WellLens Wells

Search/filter by:

- project;
- field;
- well name;
- wellbore;
- status;
- surface coordinates;
- distance from planned surface location.

Where trajectory information already exists in WellLens, use it directly.

Do not unnecessarily create another copy of the survey.

Maintain a reference to the authoritative survey where appropriate.

### Uploaded Offset Wells

Allow users to upload offset-well surveys independently through:

- CSV;
- XLSX;
- supported structured formats.

### Manually Defined Legacy Wells

Allow a legacy well to be entered where only partial information is available.

Examples include:

- surface coordinates only;
- TD only;
- MD + inclination;
- inclination-only survey;
- partial directional survey;
- historic deviation survey;
- complete MD/Inc/Azimuth survey;
- assumed well path.

The user must clearly understand the quality of the available data.

---

# 6. Shared data rather than duplicated data

Where WellLens already contains:

- surface coordinates;
- well name;
- wellbore name;
- trajectory;
- casing architecture;
- stratigraphy;
- formation tops;
- casing shoes;
- completion information;

EngiWell Trajectory should be able to consume the information.

Likewise, once a trajectory plan has been approved, provide the ability to make that trajectory available to WellLens.

Use an explicit user action such as:

**Set as Approved Well Plan**

or:

**Publish to WellLens**

Do not automatically overwrite an existing approved trajectory.

Maintain revision history.

---

# 7. Security and database isolation

Maintain WellLens-style organisation isolation.

A user must never be able to view another organisation's:

- wells;
- offset surveys;
- trajectories;
- targets;
- reports;
- permit boundaries;
- faults;
- formation models;
- anti-collision results.

Apply access checks server-side.

Do not rely on hidden UI elements for security.

Use RLS where consistent with the existing application architecture.

Never expose privileged Supabase/service credentials to the client.

Use the current WellLens role structure wherever possible.

Expected roles include concepts such as:

- owner;
- admin;
- engineer/editor;
- viewer.

Respect current WellLens naming if it differs.

---

# 8. Fundamental coordinate framework

Trajectory v1.0 must establish a robust coordinate system.

Each project must define or inherit:

- coordinate reference system;
- EPSG code where applicable;
- datum;
- vertical datum;
- local North/East reference;
- grid north;
- true north;
- magnetic north where required;
- convergence;
- declination where required;
- surface elevation;
- KB/RT elevation;
- ground level;
- MSL relationship;
- preferred depth datum.

Allow entry using:

- latitude/longitude;
- Easting/Northing;
- local N/E coordinates.

Store sufficient metadata that a coordinate can always be interpreted correctly.

Never silently assume coordinate systems.

If information is missing, display a warning.

---

# 9. Internal units

Use a consistent internal engineering unit system.

Prefer storing canonical numerical values in SI units and converting for display where appropriate.

Support at minimum:

### Depth

- m;
- ft.

### Horizontal coordinates

- m;
- ft where appropriate.

### Angles

- degrees.

### Dogleg

- °/30 m;
- °/100 ft.

### Build/turn

- °/30 m;
- °/100 ft.

Unit conversion must not alter the underlying physical design.

The project should retain a preferred unit system.

---

# 10. Trajectory calculation engine

Implement a dedicated tested trajectory calculation library.

At minimum use the **Minimum Curvature Method** for survey interpolation and standard trajectory calculations.

Calculate at each station:

- MD;
- TVD;
- TVDSS where applicable;
- inclination;
- azimuth;
- North/South displacement;
- East/West displacement;
- local N;
- local E;
- absolute coordinates where available;
- vertical section;
- closure distance;
- closure azimuth;
- dogleg severity;
- build rate;
- turn rate.

Interpolation and calculations must remain numerically stable at:

- zero inclination;
- zero dogleg;
- near-horizontal trajectories;
- azimuth wraparound across 0/360°;
- short station spacing.

Do not round intermediate calculations for display.

Only round displayed values.

---

# 11. Survey station generation

Allow trajectory stations to be generated at selectable intervals such as:

- 10 m;
- 25 m;
- 30 m;
- 50 m;
- 100 m;
- corresponding field-unit intervals;
- custom interval.

Automatically insert exact trajectory stations at important engineering events including:

- surface;
- KOP;
- end build;
- start turn;
- end turn;
- start tangent;
- end tangent;
- targets;
- waypoints;
- casing shoes;
- formation intersections;
- fault intersections;
- exclusion-zone closest points;
- closest approaches to wells;
- TD.

---

# 12. Targets

Create a flexible target model.

Support:

- point target;
- circular target;
- elliptical target;
- rectangular target;
- target box;
- target plane;
- line target;
- polygon target;
- reservoir-entry target;
- reservoir-exit target.

Targets must contain configurable positional tolerances.

A target should not necessarily require the mathematical centre to be intersected.

Allow target constraints including:

- minimum inclination;
- maximum inclination;
- target inclination;
- inclination tolerance;
- minimum azimuth;
- maximum azimuth;
- target azimuth;
- azimuth tolerance;
- maximum DLS at entry;
- maximum build rate;
- maximum turn rate;
- preferred entry direction;
- minimum tangent length before target;
- minimum tangent length after target.

Example:

**Reservoir Entry**

Target position tolerance: ±20 m

Inclination: 88–92°

Azimuth: 112–116°

Maximum DLS: 1.5°/30 m

Minimum preceding tangent: 90 m.

---

# 13. Waypoints

Support both:

### Hard waypoint

The trajectory must pass through the specified point or tolerance envelope.

### Soft waypoint

The solver should attempt to pass within the defined tolerance but may deviate if required to satisfy higher priority constraints.

Waypoints may include their own:

- inclination requirements;
- azimuth requirements;
- DLS limits;
- tolerance radius.

---

# 14. Manual trajectory planning

Users must be able to manually construct well paths.

Support trajectory section types including:

- vertical;
- tangent;
- hold;
- build;
- drop;
- turn;
- build-and-turn;
- J-profile;
- S-profile;
- horizontal landing;
- user-defined section.

Allow parameters including:

- start MD;
- end MD;
- start Inc;
- end Inc;
- start Az;
- end Az;
- build rate;
- drop rate;
- turn rate;
- DLS;
- section length.

Changes should immediately recalculate downstream trajectory sections.

---

# 15. Section locking

Allow users to lock important design variables.

Examples:

- fixed surface location;
- fixed KOP;
- fixed target;
- fixed build rate;
- fixed tangent inclination;
- fixed tangent azimuth;
- fixed casing point;
- fixed reservoir landing point;
- fixed TD.

The solver then adjusts only unlocked variables.

Clearly visually distinguish:

- fixed values;
- solver-controlled values;
- preferred values.

---

# 16. Constraint engine

Build a first-class **Constraint Manager**.

Do not bury constraints within unrelated settings pages.

Each constraint must contain:

- name;
- category;
- scope;
- minimum;
- maximum;
- target;
- tolerance;
- priority;
- severity;
- hard/soft designation;
- enabled/disabled;
- engineering units;
- explanatory note.

Constraint categories should include:

- target;
- waypoint;
- inclination;
- azimuth;
- DLS;
- build rate;
- turn rate;
- tangent;
- MD;
- TVD;
- casing;
- formation;
- fault;
- exclusion zone;
- permit boundary;
- anti-collision;
- reservoir exposure;
- trajectory length.

Allow constraints to apply:

- globally;
- to a hole section;
- between selected MDs;
- between selected TVDs;
- to a formation;
- to a casing interval;
- to a target;
- to a specific trajectory section.

---

# 17. Hard constraints and soft constraints

### Hard constraints

A generated trajectory must satisfy them.

Examples:

- maximum DLS;
- permit boundary;
- anti-collision threshold;
- reservoir entry inclination;
- no-drill zone.

### Soft constraints

These are preferences.

Examples:

- preferred DLS;
- preferred KOP;
- preferred casing shoe;
- preferred trajectory length.

A solution may violate a soft constraint but must report the violation.

---

# 18. Automated constraint solver

Trajectory v1.0 must provide automated trajectory generation.

The user should be able to select:

**Generate Trajectory**

The solver should then search the permitted design space.

The solver must:

1. generate feasible trajectory candidates;
2. calculate complete well paths;
3. evaluate every hard constraint;
4. discard invalid candidates;
5. calculate soft-constraint penalties;
6. rank valid candidates;
7. return the preferred result;
8. explain why it was selected.

Avoid optimisers that can produce mathematically smooth but operationally unreasonable trajectories.

Apply engineering bounds.

---

# 19. Infeasible designs

If no feasible trajectory exists, never return only:

**No solution.**

Analyse the limiting constraints.

Return actionable information such as:

> Target cannot be reached while maintaining DLS ≤3.0°/30 m and reservoir entry inclination ≥88°. Minimum calculated DLS is approximately 3.65°/30 m.

or:

> The required 9⅝-in casing shoe window conflicts with the minimum tangent required before reservoir entry.

Where computationally practical, calculate the minimum required relaxation for relevant constraints.

---

# 20. Formation and stratigraphy model

Allow users to create or import stratigraphy.

Initially support:

- formation name;
- top TVD;
- base TVD;
- lithology/type;
- colour;
- engineering notes.

Support formation models at increasing sophistication:

### Level 1

Horizontal formation top/base surfaces.

### Level 2

Planar dipping formations defined using appropriate combination of:

- reference XYZ;
- strike;
- dip;
- dip direction.

### Future-compatible architecture

The data model must allow later implementation of triangulated surfaces/grids without redesigning every trajectory entity.

---

# 21. Formation-specific engineering constraints

This is a key product feature.

Allow constraints to be attached directly to formations.

Examples:

### Coal Seam

- maximum inclination = 30°;
- maximum DLS = 1.5°/30 m;
- do not initiate KOP within formation.

### Reservoir A

- entry Inc = 88–92°;
- entry Az = 135° ±5°;
- maximum DLS = 0.75°/30 m;
- minimum reservoir exposure = 1,500 m.

### Weak Formation

- maximum inclination = 45°;
- preferred DLS <1°/30 m.

### Salt

- minimum crossing angle;
- prohibit trajectory turn within salt;
- minimum tangent length.

The solver must enforce these constraints based upon where the trajectory actually intersects the formation.

---

# 22. Formation intersection calculations

Calculate:

- MD entering formation;
- MD exiting formation;
- TVD entry;
- TVD exit;
- trajectory Inc at entry;
- trajectory Az at entry;
- DLS at entry;
- trajectory length within formation;
- true vertical thickness;
- apparent wellbore thickness;
- crossing angle where calculable.

Display formation intersections in the trajectory station table.

---

# 23. Casing points

Allow casing points and casing shoe windows to be defined.

For example:

**9⅝-in casing**

Shoe TVD: 2,300–2,500 m

Maximum inclination: 25°

Maximum DLS during previous 90 m: 1°/30 m

Minimum tangent before shoe: 60 m.

Allow either:

- exact casing shoe;
- casing shoe window.

Display casing points on all appropriate trajectory plots.

If the selected WellLens well already contains casing information, allow it to be imported or referenced.

---

# 24. Hole-section constraints

Allow engineering limits to vary between hole sections.

Example:

17½-in hole:

- max DLS 1.5°/30 m.

12¼-in hole:

- max DLS 2.5°/30 m.

8½-in hole:

- max DLS 3.0°/30 m.

Provide configurable limits rather than hard-coded values.

---

# 25. Basic closest-approach calculations — v1.0

Trajectory v1.0 must include geometric closest-approach scanning against selected offset trajectories.

Calculate:

- subject-well MD;
- offset-well MD;
- subject position;
- offset position;
- centre-to-centre distance;
- relative vertical separation;
- relative horizontal separation;
- 3D closest separation.

Use suitable numerical interpolation/refinement rather than relying only on identical survey station depths.

Mark closest approaches on:

- plan view;
- vertical-section view;
- 3D view;
- results table.

IMPORTANT:

This v1.0 calculation is a geometric centreline comparison only.

Do not present geometric distance alone as a full uncertainty-based anti-collision assessment.

---

# 26. ISCWSA EOU — v1.1

Implement proper survey positional uncertainty using the current applicable **ISCWSA Error Model framework**.

At the start of implementation, verify the current official ISCWSA published documentation and revision.

The architecture must identify:

- framework revision;
- tool-code revision;
- source;
- version date.

Do not describe the software as “ISCWSA certified” unless such certification has actually been obtained.

Implement covariance-based positional uncertainty propagation consistent with the applicable ISCWSA framework.

Support:

- North/East/Vertical covariance;
- uncertainty ellipsoid;
- tie-on uncertainty;
- surface location uncertainty;
- survey-tool error models;
- correlation behaviour where required by the model;
- multiple survey tools through a well;
- survey-tool transitions.

---

# 27. Survey tool programme

Allow the user to define a survey programme by MD interval.

Example:

0–500 m:
Gyro.

500–2,500 m:
MWD.

2,500–TD:
MWD + enhanced magnetic reference model.

Each interval must reference an error model/toolcode.

Where service-company-specific error models are supplied, allow organisation-controlled models to be stored.

Where appropriate, support ISCWSA generic conservative toolcodes.

Display exactly which model was used.

---

# 28. Error-model validation

The ISCWSA implementation is safety-critical engineering logic.

Develop automated verification tests against appropriate published ISCWSA diagnostic/example datasets.

Do not consider the EOU engine complete merely because visually plausible ellipses are produced.

Validation must compare calculated covariance/uncertainty results against recognised reference examples within justified numerical tolerance.

Store test fixtures separately from production data.

---

# 29. Legacy well uncertainty

Create a dedicated legacy-well workflow.

Allow each offset to have a **Well Position Confidence / Data Quality** classification.

Suggested categories:

### A — High confidence

Complete validated survey and known survey tools/error model.

### B — Moderate confidence

Complete directional survey but survey technology or metadata incomplete.

### C — Low confidence

Incomplete historic survey or significant survey/tool uncertainty.

### D — Very low confidence / inferred

Only partial well position information exists.

The classification must not replace actual uncertainty calculations where sufficient information exists.

Instead it describes source-data confidence and determines what assumptions must be disclosed.

---

# 30. Inclination-only wells

Support legacy inclination-only survey datasets appropriately.

Do not invent azimuth values and then treat the result as a normal high-confidence 3D survey.

Implement appropriate treatment based on current ISCWSA recommendations.

The UI must clearly state:

**Azimuth not measured**

and indicate how positional uncertainty is being calculated.

Where an estimated azimuth is legitimately assigned, store:

- value;
- source;
- reason;
- uncertainty assumption.

---

# 31. Unknown legacy wells

Where detailed error modelling is impossible, allow explicitly conservative user-defined positional uncertainty.

For example:

- surface position uncertainty;
- lateral uncertainty by depth;
- uncertainty radius;
- uncertainty cone/envelope;
- user-defined covariance where appropriate.

Label results clearly as assumption-based.

Never create false precision.

---

# 32. Anti-collision calculations — v1.1

Implement configurable anti-collision rules.

Support, where technically appropriate:

- centre-to-centre distance;
- uncertainty ellipsoid separation;
- Separation Factor;
- Oriented Separation Factor where implemented and applicable;
- minimum allowable separation;
- company-defined separation criteria.

Do not invent formulas.

Implement selected rules from documented standards or explicit company policy.

Make rule definitions inspectable.

---

# 33. Anti-collision policies

Allow an organisation or project to define thresholds.

Example:

Green:
SF ≥ configured value.

Amber:
SF within warning range.

Red:
SF below minimum threshold.

Also allow absolute distance requirements.

Different rules may be applied to:

- active wells;
- abandoned wells;
- legacy wells;
- conductors;
- nearby slots;
- relief wells;
- unknown wells.

---

# 34. Anti-collision result table

For each relevant offset, display:

- well name;
- wellbore;
- closest subject MD;
- closest offset MD;
- centre distance;
- applicable uncertainty metric;
- SF;
- OSF where applicable;
- minimum allowable separation;
- status;
- data quality;
- error model;
- warning/assumption count.

Allow sorting by risk.

---

# 35. Ladder / separation plots

Provide anti-collision plots showing separation against subject MD.

Display:

- centre-to-centre distance;
- applicable minimum separation;
- SF or equivalent metric;
- warning thresholds;
- closest-approach markers.

Allow one or several offsets to be shown.

---

# 36. EOU visualisation

Visualise uncertainty around trajectories.

Provide:

- 2D ellipse views where appropriate;
- 3D uncertainty envelope/ellipsoid visualisation;
- selectable confidence/scaling consistent with the selected rule;
- subject trajectory;
- offset trajectory;
- nearest approach.

Provide controls to hide EOU when it obscures other information.

---

# 37. Faults — v1.2

Allow faults to be defined.

Initial implementation should support planar faults defined by:

- reference XYZ;
- strike;
- dip;
- extent or bounding polygon;
- name;
- description.

Allow constraints such as:

- must not intersect;
- minimum clearance;
- must intersect;
- crossing MD window;
- crossing-angle requirement.

Calculate and display trajectory/fault intersections.

Design the data model so imported 3D fault surfaces can be supported later.

---

# 38. Exclusion volumes — v1.2

Allow creation of user-defined 3D no-drill or warning volumes.

Support practical primitive geometry such as:

- cylinder;
- sphere;
- rectangular prism;
- polygon extrusion;
- corridor around an object.

Each zone must support:

- warning only;
- soft constraint;
- hard constraint.

Use cases include:

- shallow hazards;
- infrastructure;
- geohazards;
- salt;
- restricted zones;
- subsurface assets;
- uncertain legacy wells.

---

# 39. Permit, lease and boundary data — v1.2

Allow spatial boundaries such as:

- permit areas;
- licence blocks;
- lease boundaries;
- environmental exclusions;
- surface restrictions;
- bottom-hole restrictions.

Support polygons and multipolygons.

Allow user-defined buffers.

Provide constraint options such as:

- trajectory must remain inside;
- surface must remain inside;
- BHL must remain inside;
- trajectory must remain outside;
- maintain minimum distance from boundary.

---

# 40. GeoJSON and KML — v1.2

Implement import and export for:

- GeoJSON;
- KML.

Allow these formats to represent where appropriate:

- wells;
- targets;
- surface locations;
- permit boundaries;
- faults;
- exclusion polygons;
- trajectories.

Validate CRS assumptions carefully.

KML commonly uses geographic coordinates; do not silently reinterpret local grid coordinates as latitude/longitude.

---

# 41. Map view — v1.2

Provide an interactive map.

A provider-independent architecture is preferred.

MapLibre/OpenStreetMap or another commercially appropriate mapping stack may be used as the default rather than tightly coupling the application to Google Maps.

Allow future configuration for:

- Mapbox;
- Google Maps;
- organisation-specific map services.

Display:

- surface locations;
- planned well;
- projected surface plan;
- offset wells;
- targets where meaningful;
- permit boundaries;
- lease boundaries;
- exclusion zones;
- infrastructure;
- map/satellite layers where licensed.

The projected plan must be transformed correctly into the map CRS.

---

# 42. 2D vertical-section plot

Provide a professional interactive engineering plot.

Display:

- trajectory;
- MD/TVD information;
- formation tops;
- stratigraphy;
- targets;
- casing shoes;
- faults;
- offset wells where relevant;
- uncertainty where selected.

Allow the user to specify or automatically calculate the vertical-section azimuth.

Provide:

- hover/crosshair;
- zoom;
- pan;
- reset view;
- selected-point engineering data.

---

# 43. Plan view

Provide North/East plan view.

Display:

- subject well;
- targets;
- offsets;
- closest approach;
- EOU;
- faults;
- boundaries;
- exclusion areas;
- surface location;
- TD;
- casing points if requested.

Maintain equal horizontal scale where appropriate so spatial relationships are not visually distorted.

---

# 44. 3D view

Provide an interactive 3D well-planning view.

Support:

- rotate;
- pan;
- zoom;
- reset camera;
- fit to project;
- target selection;
- object visibility controls.

Render:

- planned trajectory;
- actual trajectory;
- offset wells;
- well uncertainty;
- targets;
- casing points;
- formations;
- faults;
- exclusion volumes;
- surface;
- permit boundaries where meaningful.

Objects should be selectable.

Selecting an object should display relevant engineering details.

---

# 45. Engineering plots

Provide separate selectable plots for:

- Inclination vs MD;
- Azimuth vs MD;
- DLS vs MD;
- Build Rate vs MD;
- Turn Rate vs MD;
- TVD vs MD;
- Vertical Section vs TVD;
- North vs East;
- separation vs MD;
- SF vs MD;
- positional uncertainty vs MD.

Formation intervals and casing points should optionally overlay suitable plots.

---

# 46. Survey table

Provide an engineering survey table with configurable columns.

At minimum:

- station;
- MD;
- Inc;
- Az;
- TVD;
- TVDSS;
- North;
- East;
- Vertical Section;
- DLS;
- Build Rate;
- Turn Rate.

Special stations should be labelled.

Examples:

- KOP;
- EOB;
- Target 1;
- Formation A top;
- 9⅝-in shoe;
- Closest approach to Well-03.

Allow copy/export.

---

# 47. Import survey

Support CSV and XLSX.

Use the robust import approach from the existing EngiWell trajectory/LAS tools.

Detect common headings.

Examples:

MD:
- MD;
- Measured Depth;
- Depth.

Inclination:
- Inc;
- Incl;
- Inclination;
- Inclination Angle.

Azimuth:
- Az;
- Azi;
- Azimuth.

Provide a column-mapping dialog if automatic detection is uncertain.

Show preview before import.

Validate:

- duplicate MD;
- decreasing MD;
- missing values;
- Inc outside 0–180°;
- invalid azimuth;
- unreasonable DLS;
- coordinate inconsistencies.

Do not silently discard invalid rows.

---

# 48. Stratigraphy import

Support CSV/XLSX stratigraphy imports.

At minimum:

- formation;
- top TVD;
- optional base TVD;
- optional colour;
- optional constraints.

Allow the user to map columns before import.

---

# 49. Actual-vs-plan — v1.3

Allow actual directional surveys to be uploaded periodically.

Compare actual trajectory with approved plan.

Calculate:

- horizontal deviation;
- vertical deviation;
- 3D deviation;
- Inc difference;
- Az difference;
- target impact;
- anticollision impact.

Display:

**Plan**

and:

**Actual**

using clearly different visual styles.

Allow a station-by-station comparison.

---

# 50. Projection ahead — v1.3

From the latest actual survey, allow the engineer to project forward.

Provide at minimum:

### Hold Projection

Maintain current Inc/Az.

### Current Trend Projection

Project using selected build/turn trend where technically defined.

### User-defined Projection

Enter:

- build;
- turn;
- DLS;
- distance.

### Project to Target

Calculate a candidate correction trajectory from the current actual station to an existing target subject to active constraints.

---

# 51. Replan From Here — v1.3

Provide a prominent action:

**Replan From Here**

The user selects an actual survey station.

The software then:

1. freezes the actual trajectory above that station;
2. creates a new plan revision;
3. sets the selected station as the new tie-in;
4. preserves future targets;
5. preserves applicable formations;
6. preserves faults;
7. preserves anti-collision wells;
8. preserves relevant engineering constraints;
9. generates feasible revised trajectories.

Do not modify the historical approved plan.

Maintain clear revision history.

---

# 52. Sidetrack planning — v1.3

Allow users to create a sidetrack from an existing well.

Select:

- parent well;
- parent wellbore;
- sidetrack kickoff MD;
- kickoff coordinates;
- kickoff Inc;
- kickoff Az.

Create a child wellbore.

The parent trajectory above kickoff remains authoritative.

Allow the sidetrack to have its own:

- targets;
- constraints;
- casing;
- actual surveys;
- anti-collision calculations.

Maintain explicit parent-child relationships.

---

# 53. Multiple trajectory solutions — v1.4

Extend the solver so it produces several valid trajectory candidates.

For example:

**Solution 1 — Recommended**

**Solution 2 — Shortest MD**

**Solution 3 — Lowest DLS**

**Solution 4 — Greatest offset-well clearance**

**Solution 5 — Maximum reservoir exposure**

Do not create arbitrary cosmetically different solutions.

Solutions should represent genuinely different design trade-offs.

---

# 54. Optimisation objectives — v1.4

Allow users to optimise or weight:

- total MD;
- maximum DLS;
- cumulative dogleg;
- tortuosity;
- minimum offset-well separation;
- SF;
- reservoir exposure;
- target centrality;
- number of high-curvature sections;
- build severity;
- turn severity;
- preferred KOP;
- casing shoe placement.

Use transparent weighting.

Show the resulting objective scores.

Do not conceal how the preferred solution was ranked.

---

# 55. Scenario comparison — v1.4

Users must be able to save Plan A, Plan B, Plan C etc.

Provide side-by-side comparison.

Metrics should include:

- total MD;
- TVD;
- departure;
- closure azimuth;
- maximum Inc;
- maximum DLS;
- maximum build rate;
- maximum turn rate;
- reservoir exposure;
- minimum offset separation;
- minimum SF;
- casing shoe positions;
- formation constraint status;
- fault clearance;
- permit status;
- number of hard violations;
- number of soft violations;
- directional complexity score.

Allow visual comparison of trajectories.

---

# 56. Sensitivity analysis — v1.4

Allow engineers to test how design changes affect feasibility.

Examples:

- Target moves 50 m East.
- Target moves 30 m down.
- Maximum DLS reduces from 3°/30 m to 2.5°/30 m.
- 9⅝-in shoe must move 100 m shallower.
- Reservoir-entry Inc changes from 88° to 90°.
- Fault exclusion increases from 50 m to 100 m.
- Offset uncertainty increases by 25%.

Allow the user to define parameter ranges.

Run a sensitivity set.

Display changes to:

- feasibility;
- MD;
- DLS;
- anti-collision;
- reservoir exposure;
- complexity.

Do not overwrite the base plan.

---

# 57. Directional Complexity Score — v1.4

Create an EngiWell **Directional Complexity Score**.

The score must be transparent and configurable rather than an unexplained AI number.

Potential contributing factors include:

- maximum DLS;
- cumulative DLS;
- simultaneous build and turn;
- number of trajectory sections;
- maximum inclination;
- horizontal displacement;
- trajectory tortuosity;
- proximity to anti-collision limits;
- target tolerance;
- number of high-severity constraint interactions;
- long high-angle sections.

Present a score such as:

**Low**

**Moderate**

**High**

**Very High**

Also provide a numerical score if useful.

Always show the main contributors.

Example:

> Directional Complexity: HIGH  
> Primary contributors: 3.7°/30 m maximum DLS, simultaneous build/turn through 420 m, and narrow 25 m target tolerance.

Do not claim that this score replaces engineering review.

---

# 58. Solution explanation

For automated solutions, include a panel:

**Why this trajectory?**

Example:

> Plan 07 is recommended because all hard constraints are satisfied. It is 84 m longer than the shortest feasible plan but reduces maximum DLS from 3.0 to 2.62°/30 m and increases minimum Well-04 separation from 57 m to 82 m.

Also display:

**Trade-offs**

and:

**Remaining warnings**

This should be calculated from engineering metrics rather than generated from unsupported assumptions.

---

# 59. Validation panel

Use a validation system consistent with WellLens.

Categories:

### Critical

Calculation cannot safely proceed.

### Warning

Calculation is possible but engineering review is required.

### Information

Useful contextual information.

Examples:

**Critical**

- coordinate system missing;
- invalid survey;
- target unreachable;
- unresolved CRS mismatch;
- hard constraint violated.

**Warning**

- offset survey tool unknown;
- legacy well has low positional confidence;
- assumed surface uncertainty;
- soft constraint exceeded;
- uploaded KML datum assumed.

**Information**

- closest offset exceeds defined screening distance;
- plan remains within permit boundary.

---

# 60. Assumption register

Maintain an explicit Assumption Register for each plan.

Examples:

- legacy surface location assumed ±10 m;
- unknown magnetic tool represented using selected generic toolcode;
- formation top assumed horizontal;
- fault interpreted as planar;
- permit polygon imported from supplied GeoJSON;
- legacy well azimuth inferred.

Each assumption should record:

- description;
- source;
- author;
- date;
- impact;
- status.

Include important assumptions in reports.

---

# 61. Revision control

Every trajectory plan must support revisions.

Example:

Plan A Rev 0

Plan A Rev 1

Plan B Rev 0.

Record:

- revision;
- status;
- author;
- date;
- reason for change;
- source plan;
- approval status.

Suggested statuses:

- Draft;
- Under Review;
- Approved;
- Superseded.

Approved plans should not be silently changed.

Edits create a new revision or return to draft according to the application workflow.

---

# 62. Audit trail

Record significant changes including:

- target moved;
- constraint changed;
- offset added;
- survey imported;
- error model changed;
- casing point moved;
- trajectory regenerated;
- plan approved;
- plan published to WellLens;
- actual survey imported;
- replan created.

Include user and timestamp.

---

# 63. Dashboard

Follow the WellLens visual language.

Create a Trajectory dashboard containing:

- recent projects;
- recent trajectory plans;
- active wells;
- plans requiring attention;
- anti-collision warnings;
- latest actual surveys;
- recently modified plans.

Provide clear actions:

**New Trajectory Plan**

**Open Existing Plan**

**Import Survey**

**Select WellLens Well**

---

# 64. Main trajectory workspace

Use a professional desktop engineering layout that also responds properly to tablets.

Suggested structure:

### Header

Project / Well / Wellbore / Plan / Revision.

### Left panel

Expandable engineering input/navigation sections:

- Setup;
- Coordinates;
- Targets;
- Waypoints;
- Sections;
- Constraints;
- Stratigraphy;
- Casing;
- Offsets;
- Survey Programme;
- Faults;
- Boundaries;
- Actual Surveys;
- Scenarios.

### Centre

Primary interactive plot:

- Vertical Section;
- Plan;
- 3D;
- Map;
- Engineering plots.

### Right panel

Contextual information:

- selected object properties;
- constraints;
- validation;
- results.

Allow panels to collapse so users can maximise plot area.

---

# 65. Visual design

Use WellLens as the main design language.

The application should feel like another EngiWell engineering module rather than unrelated software.

Aim for:

- restrained professional engineering styling;
- clean white/neutral plotting space;
- compact forms;
- readable tables;
- minimal unnecessary animation;
- clear engineering units;
- strong hierarchy;
- accessible controls;
- consistent iconography.

Avoid:

- excessive gradients;
- oversized marketing-style cards inside engineering workflows;
- excessive rounded containers;
- decorative animations;
- cartoon-like 3D rendering.

Engineering data must remain the focus.

---

# 66. Crosshair / inspection functionality

Reuse and extend the successful EngiWell plot interaction pattern.

Hovering/clicking on the trajectory should show:

- MD;
- TVD;
- Inc;
- Az;
- DLS;
- N;
- E;
- Vertical Section;
- formation;
- hole section;
- nearest offset;
- separation where calculated.

Synchronise selected station across applicable plots.

If the user clicks MD 3,450 m in the Inc plot, the corresponding location should highlight in:

- Vertical Section;
- Plan;
- 3D;
- survey table.

---

# 67. Search and offset screening

For organisations containing many wells, do not load every well into every analysis.

Provide offset screening.

User can request:

**Show wells within:**

- 250 m;
- 500 m;
- 1 km;
- 2 km;
- 5 km;
- custom distance.

Use efficient database/spatial queries where possible.

Then allow specific wells to be included/excluded from formal anti-collision analysis.

Do not treat the simple surface-distance screen as the final anti-collision result.

---

# 68. Reports

Generate professional reports.

At minimum:

### Trajectory Plan Report

Include:

- project;
- well;
- wellbore;
- revision;
- coordinate reference;
- datum;
- objectives;
- design basis;
- targets;
- constraints;
- trajectory summary;
- casing points;
- stratigraphy;
- key plots;
- survey table;
- validation;
- assumptions.

### Anti-Collision Report

Include:

- subject well;
- offsets;
- offset data quality;
- error models;
- uncertainty methodology;
- closest approaches;
- SF/other selected metrics;
- applicable rule set;
- ladder plot;
- 3D/plan view where appropriate;
- warnings;
- assumptions.

### Scenario Comparison Report

Include selected alternatives and engineering comparison.

Export:

- PDF;
- XLSX.

Where useful also support:

- CSV;
- PNG plot export.

Use EngiWell branding and professional title blocks.

---

# 69. Spreadsheet exports

XLSX exports must use logical sheets.

Example:

**Summary**

**Survey**

**Targets**

**Constraints**

**Formation Intersections**

**Casing**

**Anti-Collision**

**Assumptions**

**Scenarios**

Include units in headers.

Do not export formatted numbers as text when they should be numeric.

---

# 70. Performance

The application must remain responsive with realistic engineering datasets.

Design for:

- thousands of survey stations;
- dozens or hundreds of offset wells;
- multiple trajectory alternatives;
- many formation intersections;
- complex map boundaries.

Use server-side processing or workers for computationally expensive analyses where appropriate.

Cache results using appropriate dependency/version keys.

A result must be invalidated if relevant inputs change.

For example, anti-collision results must be recalculated if:

- subject trajectory changes;
- offset trajectory changes;
- error model changes;
- surface uncertainty changes;
- rule set changes.

---

# 71. Engineering calculation provenance

Every important result should be traceable.

Store metadata identifying:

- calculation-engine version;
- algorithm version;
- relevant error-model revision;
- coordinate system;
- unit system;
- date calculated.

This is particularly important for:

- EOU;
- anti-collision;
- trajectory optimisation;
- scenario comparison.

---

# 72. Testing requirements

Engineering calculations require significantly more testing than normal UI functionality.

Implement:

### Unit tests

For:

- minimum curvature;
- coordinate calculations;
- interpolation;
- DLS;
- build/turn;
- target intersection;
- formation intersection;
- closest approach;
- geometric primitives;
- coordinate conversions;
- constraint evaluation;
- uncertainty propagation.

### Golden/reference tests

Compare known engineering input datasets to known results.

### ISCWSA validation tests

Use recognised diagnostic/reference datasets.

### Integration tests

Cover:

- WellLens well linkage;
- organisation isolation;
- survey import;
- report generation;
- revision creation;
- approved-plan publishing.

### Regression tests

Engineering calculation changes must not silently alter historical results.

---

# 73. Numerical precision

Do not use formatted/display values as calculation inputs.

Maintain full floating-point precision internally.

Set appropriate engineering tolerances for comparison logic.

Avoid equality checks on floating-point trajectory coordinates.

Document solver tolerance.

---

# 74. Error handling

Never silently repair engineering inputs in a way that could materially affect results.

If an import contains questionable data:

- flag it;
- show the affected rows;
- allow correction;
- explain assumptions.

Examples:

- duplicate survey MD;
- decreasing MD;
- impossible inclination;
- missing azimuth;
- CRS mismatch;
- target outside boundary;
- non-closed polygon;
- missing survey tool.

---

# 75. WellLens publishing

When an approved trajectory is published to WellLens:

1. identify organisation/project/well/wellbore;
2. show what will be updated;
3. require explicit confirmation;
4. preserve the previous trajectory/revision;
5. record publishing event;
6. update WellLens to reference the approved trajectory;
7. refresh dependent visualisations appropriately.

Do not overwrite unrelated WellLens data.

---

# 76. Existing WellLens well selection

When creating a trajectory plan, offer:

**Create for Existing Well**

or:

**Create New Well**

For Existing Well:

search the WellLens organisation database.

Populate:

- well name;
- surface coordinates;
- coordinate system;
- casing;
- stratigraphy;
- existing surveys;

where available and selected.

For New Well:

create the appropriate underlying well record using WellLens conventions so the well is immediately available to other EngiWell modules.

---

# 77. Future module compatibility

Although not all features are required in v1.4, structure the application so approved trajectory data can later feed:

- WellLens;
- Torque & Drag;
- hydraulics;
- casing design;
- tubular stress;
- cement calculations;
- well control;
- drilling risk;
- WellRisk;
- completion planning.

Avoid embedding duplicate copies of trajectory calculations independently in every module.

Create a reusable EngiWell trajectory calculation/domain library.

---

# 78. Release implementation sequence

Implement the capabilities sequentially so the engineering foundation is validated before adding advanced layers.

## Trajectory v1.0

Must include:

- coordinates;
- datum framework;
- targets;
- waypoints;
- manual sections;
- minimum-curvature trajectory engine;
- automated constraint solver;
- Inc limits;
- Az limits;
- DLS limits;
- build/turn limits;
- tangent requirements;
- formation constraints;
- casing points;
- stratigraphy;
- survey import/export;
- WellLens offset selection;
- geometric closest approach;
- 2D vertical section;
- plan view;
- 3D view;
- engineering plots;
- PDF reporting;
- XLSX reporting;
- revision control;
- organisation security.

## v1.1

Add:

- ISCWSA EOU;
- covariance propagation;
- survey error models;
- survey programmes;
- toolcodes;
- legacy-well uncertainty;
- inclination-only handling;
- SF;
- applicable additional anti-collision metrics;
- project/company rule sets;
- ladder plots;
- uncertainty visualisation;
- validated ISCWSA reference tests.

## v1.2

Add:

- planar faults;
- fault constraints;
- exclusion volumes;
- permit/lease boundaries;
- spatial buffers;
- map interface;
- GeoJSON import/export;
- KML import/export;
- planar dipping stratigraphy.

## v1.3

Add:

- actual survey import;
- actual-vs-plan;
- projection ahead;
- project-to-target;
- Replan From Here;
- revision-preserving replanning;
- sidetracks;
- parent/child wellbores.

## v1.4

Add:

- multiple feasible trajectory solutions;
- optimisation objectives;
- solution ranking;
- scenario comparison;
- sensitivity analysis;
- directional complexity scoring;
- solution explanations;
- trade-off analysis.

The final delivered application under this prompt is expected to include the complete functionality through **v1.4**.

---

# 79. Feature flags and migrations

Implement database migrations cleanly.

Where helpful, use feature flags during development.

Do not create one enormous fragile migration.

Maintain backward compatibility with existing WellLens production data.

Before modifying an existing WellLens table:

1. inspect its current schema;
2. identify existing consumers;
3. prefer additive changes;
4. preserve data;
5. provide migration/rollback strategy.

---

# 80. Do not recreate authentication

Unless the existing architecture makes this impossible, reuse WellLens authentication and organisation membership.

A user signed into EngiWell should eventually be able to navigate between:

**WellLens**

and:

**Trajectory**

without creating a second EngiWell identity.

The product architecture should support future EngiWell module navigation.

---

# 81. Licensing / entitlement architecture

Do not tightly hard-code Trajectory access into the existing WellLens subscription logic.

Create a modular product entitlement layer capable of representing:

- WellLens;
- Trajectory;
- future EngiWell modules;
- bundled subscriptions;
- beta access;
- organisation licences;
- individual licences.

However, do not disrupt existing WellLens billing behaviour during implementation.

---

# 82. Safety and engineering disclaimer

The application is an engineering decision-support tool.

Provide an appropriate disclaimer that calculations and plans require review by competent engineering personnel.

Do not use disclaimers as a substitute for robust calculations.

---

# 83. Explicit non-negotiable requirements

The implementation must NOT:

- use fake EOU calculations;
- generate decorative uncertainty ellipses unrelated to covariance;
- use AI-generated trajectory coordinates instead of engineering calculations;
- silently invent missing offset-well azimuths;
- hard-code a single coordinate system;
- treat centre-to-centre separation as full anti-collision analysis;
- silently overwrite approved plans;
- silently overwrite WellLens surveys;
- expose another organisation's wells;
- perform critical engineering calculations only in the browser if this compromises integrity or reproducibility;
- duplicate WellLens wells unnecessarily;
- create placeholder buttons that appear functional;
- declare unfinished calculations “production ready”;
- claim ISCWSA certification merely because ISCWSA methodology is implemented.

---

# 84. Acceptance workflow example

The following complete workflow must ultimately be possible.

An engineer:

1. signs into EngiWell;
2. opens Trajectory;
3. selects an existing WellLens project;
4. creates a new well;
5. defines the surface location and CRS;
6. imports stratigraphy;
7. defines reservoir target;
8. specifies reservoir entry Inc of 88–92°;
9. specifies maximum DLS of 3°/30 m;
10. specifies Inc <30° through a coal seam;
11. defines a 9⅝-in casing shoe window;
12. selects three legacy wells already stored in WellLens;
13. uploads another legacy offset survey;
14. assigns applicable positional uncertainty/error models;
15. imports a permit boundary;
16. defines a fault with 75 m minimum clearance;
17. selects **Generate Trajectories**;
18. receives several feasible options;
19. compares MD, DLS, complexity and anti-collision clearance;
20. selects a preferred plan;
21. reviews its survey table;
22. reviews Vertical Section;
23. reviews Plan View;
24. reviews 3D View;
25. reviews Map View;
26. reviews anti-collision ladder plot;
27. exports the plan report;
28. exports the XLSX survey;
29. approves the selected plan;
30. publishes the approved trajectory to WellLens.

Later, during drilling:

31. the engineer imports actual surveys;
32. actual vs plan is displayed;
33. the trajectory begins departing from the planned path;
34. the engineer selects the latest actual station;
35. selects **Replan From Here**;
36. EngiWell preserves the actual drilled path;
37. recalculates valid trajectories to the reservoir;
38. rechecks formation constraints;
39. rechecks the fault;
40. recalculates anti-collision against legacy wells;
41. compares revised options;
42. approves a revised plan;
43. maintains the original plan and complete revision history.

This complete workflow should feel like one integrated engineering application.

---

# 85. Development approach

Do not attempt to create every screen before validating the engineering core.

Implement in the following order:

**Foundation**

Database models, coordinate systems, units and reusable trajectory calculation library.

**Trajectory Engine**

Minimum-curvature calculations, manual sections, interpolation and tests.

**Constraint Engine**

Targets, waypoints, formations, casing points and automated solving.

**WellLens Integration**

Existing-well selection, shared projects/wells, offset survey linkage.

**Visualisation**

2D, plan and 3D.

**v1.0 Closest Approach**

Geometric screening.

**v1.1 Uncertainty / Anti-Collision**

Validated EOU and separation rules.

**v1.2 Spatial Context**

Faults, maps, boundaries and GeoJSON/KML.

**v1.3 Operational Planning**

Actual-vs-plan, projection, replan and sidetrack.

**v1.4 Optimisation**

Multi-solution generation, scenarios, sensitivity and complexity.

At each stage, maintain a functioning application rather than leaving the project broken while later functionality is added.

---

# 86. Development documentation

Produce and maintain:

- README;
- architecture description;
- database schema documentation;
- calculation-engine documentation;
- coordinate-system assumptions;
- uncertainty-model documentation;
- anti-collision methodology;
- API documentation;
- migration instructions;
- testing instructions;
- deployment instructions;
- environment-variable list;
- WellLens integration documentation.

Create a concise engineering methodology document describing exactly how:

- trajectory coordinates;
- DLS;
- closest approach;
- EOU;
- SF;
- constraints;
- optimisation ranking;

are calculated.

This is essential for engineering review.

---

# 87. Final quality objective

The finished application should not feel like:

> “A web-based directional survey calculator.”

It should feel like:

> **A modern EngiWell well-planning workspace in which the trajectory, subsurface environment, surrounding wells and engineering constraints are part of the same model.**

The major product differentiators should be:

### 1. Constraint-driven trajectory planning

Define engineering requirements and allow EngiWell to find feasible well paths.

### 2. Formation-aware trajectory planning

Stratigraphy is not merely decorative; geological intervals actively constrain trajectory design.

### 3. Legacy-well uncertainty and anti-collision

Existing WellLens wells and historic surveys can be evaluated transparently, with uncertainty and source-data quality explicitly represented.

### 4. Integrated EngiWell well model

Approved trajectory, casing, stratigraphy and well data are shared with WellLens rather than repeatedly re-created.

### 5. Rapid replanning

Actual surveys can be compared with plan and a valid revised trajectory generated from the current drilled position.

### 6. Engineering optimisation

Users can compare several technically feasible options rather than accepting one arbitrary solution.

The software must make sophisticated well trajectory planning easier to understand and faster to perform **without hiding the engineering assumptions or calculations from the engineer**.
