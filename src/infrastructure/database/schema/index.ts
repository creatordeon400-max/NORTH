// Central schema registry for Drizzle ORM configuration and migration tooling.
//
// Composes module-owned schema exports ONLY for central registry composition
// and migration generation (narrow technical exception — see
// docs/architecture/module-boundaries.md). Infrastructure never imports
// module services, queries, or workflows. No circular dependencies: modules
// depend on infrastructure's client surface, never the reverse (except here).
//
// Flat re-exports are required so Drizzle Kit discovers every table.

export * from "../../../modules/identity/server/schema";
export * from "../../../modules/legal/server/schema";
export * from "../../../modules/students/server/schema";
export * from "../../../modules/learning/server/schema";
export * from "../../../modules/exams/server/schema";
export * from "../../../modules/study/server/schema";
export * from "../../../modules/tutor/server/schema";
export * from "../../../modules/intelligence/server/schema";
export * from "../../../modules/community/server/schema";
export * from "../../../modules/communication/server/schema";
export * from "../../../modules/governance/server/schema";

import * as identity from "../../../modules/identity/server/schema";
import * as legal from "../../../modules/legal/server/schema";
import * as students from "../../../modules/students/server/schema";
import * as learning from "../../../modules/learning/server/schema";
import * as exams from "../../../modules/exams/server/schema";
import * as study from "../../../modules/study/server/schema";
import * as tutor from "../../../modules/tutor/server/schema";
import * as intelligence from "../../../modules/intelligence/server/schema";
import * as community from "../../../modules/community/server/schema";
import * as communication from "../../../modules/communication/server/schema";
import * as governance from "../../../modules/governance/server/schema";

export const schema = {
  ...identity,
  ...legal,
  ...students,
  ...learning,
  ...exams,
  ...study,
  ...tutor,
  ...intelligence,
  ...community,
  ...communication,
  ...governance,
};

export const tables = schema;

export default schema;
