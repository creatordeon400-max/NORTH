import { boolean, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { createdAt, updatedAt, uuidId, uuidRef } from "../../../lib/schema-helpers";
import { user } from "../../identity/server/schema";
import { subjects } from "../../learning/server/schema";

export const boards = pgTable("boards", {
  id: uuidId(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  subjectId: uuidRef("subject_id").references(() => subjects.id, { onDelete: "set null" }),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: createdAt(),
});

export const posts = pgTable("posts", {
  id: uuidId(),
  boardId: uuidRef("board_id")
    .notNull()
    .references(() => boards.id, { onDelete: "cascade" }),
  authorId: text("author_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  bodyMd: text("body_md").notNull(),
  /** published | hidden | removed */
  status: text("status").default("published").notNull(),
  pinnedAt: timestamp("pinned_at", { withTimezone: true }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const comments = pgTable("comments", {
  id: uuidId(),
  postId: uuidRef("post_id")
    .notNull()
    .references(() => posts.id, { onDelete: "cascade" }),
  authorId: text("author_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  bodyMd: text("body_md").notNull(),
  status: text("status").default("published").notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const reactions = pgTable(
  "reactions",
  {
    id: uuidId(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** post | comment */
    targetKind: text("target_kind").notNull(),
    targetId: uuidRef("target_id").notNull(),
    kind: text("kind").notNull().default("helpful"),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("reactions_user_target_kind_idx").on(t.userId, t.targetKind, t.targetId, t.kind)],
);

export const reports = pgTable("reports", {
  id: uuidId(),
  reporterId: text("reporter_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  targetKind: text("target_kind").notNull(), // post | comment | user
  targetId: uuidRef("target_id").notNull(),
  reason: text("reason").notNull(),
  details: text("details"),
  /** open | resolved | dismissed */
  status: text("status").default("open").notNull(),
  resolvedBy: text("resolved_by").references(() => user.id, { onDelete: "set null" }),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  createdAt: createdAt(),
});

export const moderationActions = pgTable("moderation_actions", {
  id: uuidId(),
  actorId: text("actor_id")
    .notNull()
    .references(() => user.id, { onDelete: "restrict" }),
  targetKind: text("target_kind").notNull(),
  targetId: uuidRef("target_id").notNull(),
  /** hide | remove | restore | pin | unpin */
  action: text("action").notNull(),
  note: text("note"),
  createdAt: createdAt(),
});
