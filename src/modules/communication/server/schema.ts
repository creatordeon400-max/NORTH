import { boolean, jsonb, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { createdAt, uuidId, uuidRef } from "../../../lib/schema-helpers";
import { user } from "../../identity/server/schema";

export const notifications = pgTable("notifications", {
  id: uuidId(),
  recipientId: text("recipient_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(),
  title: text("title").notNull(),
  bodyMd: text("body_md").notNull().default(""),
  refKind: text("ref_kind"),
  refId: uuidRef("ref_id"),
  isRead: boolean("is_read").default(false).notNull(),
  readAt: timestamp("read_at", { withTimezone: true }),
  createdAt: createdAt(),
});

export const notificationPreferences = pgTable("notification_preferences", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  emailEnabled: boolean("email_enabled").default(true).notNull(),
  kinds: jsonb("kinds").$type<Record<string, boolean>>().default({}).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdateFn(() => new Date()),
});

/**
 * Direct messaging schema (future-ready). Feature-flagged OFF at launch —
 * no UI or API exposes these tables until the founder enables DMs.
 */
export const directConversations = pgTable("direct_conversations", {
  id: uuidId(),
  createdAt: createdAt(),
});

export const directConversationMembers = pgTable(
  "direct_conversation_members",
  {
    id: uuidId(),
    conversationId: uuidRef("conversation_id")
      .notNull()
      .references(() => directConversations.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    lastReadAt: timestamp("last_read_at", { withTimezone: true }),
  },
  (t) => [uniqueIndex("dm_members_conv_user_idx").on(t.conversationId, t.userId)],
);

export const directMessages = pgTable("direct_messages", {
  id: uuidId(),
  conversationId: uuidRef("conversation_id")
    .notNull()
    .references(() => directConversations.id, { onDelete: "cascade" }),
  senderId: text("sender_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  bodyMd: text("body_md").notNull(),
  createdAt: createdAt(),
});
