import { timestamp, uuid } from "drizzle-orm/pg-core";

/** Shared column builders for module-owned schemas (domain-neutral). */
export const uuidId = () => uuid("id").defaultRandom().primaryKey();

/** Foreign-key UUID column with an explicit snake_case column name. */
export const uuidRef = (name: string) => uuid(name);

export const createdAt = () =>
  timestamp("created_at", { withTimezone: true }).defaultNow().notNull();

export const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdateFn(() => new Date());
