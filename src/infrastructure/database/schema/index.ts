// Central schema registry for Drizzle ORM configuration and migration tooling.
//
// This file composes approved module-owned schema exports exclusively for
// central schema registry composition and migration tooling.
//
// Product modules own their domain-specific Drizzle table definitions. When a
// module is approved and implemented, its schema export is registered here.
//
// Do not invent tables or domain schemas here. An empty registry is valid
// until the first product module is separately approved.

export const tables = [];

export default tables;
