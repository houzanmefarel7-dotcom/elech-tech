import { pgTable, uuid, text, integer, boolean, timestamp, jsonb, uniqueIndex } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  provider: text("provider").notNull().default("google"),
  points: integer("points").notNull().default(0),
  isSeed: boolean("is_seed").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const progress = pgTable("progress", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  chapterId: text("chapter_id").notNull(),
  notionId: text("notion_id").notNull(),
  completed: boolean("completed").notNull().default(false),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (t) => [uniqueIndex("progress_user_notion_idx").on(t.userId, t.notionId)]);

export const quizAttempts = pgTable("quiz_attempts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  chapterId: text("chapter_id").notNull(),
  kind: text("kind").notNull().default("chapter"), // chapter | exam
  score: integer("score").notNull(),
  total: integer("total").notNull(),
  details: jsonb("details").notNull().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const pointsLog = pgTable("points_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  reason: text("reason").notNull(),
  points: integer("points").notNull(),
  chapterId: text("chapter_id"),
  quizId: text("quiz_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  email: text("email").notNull(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  method: text("method").notNull(), // mtn | moov | carte
  amount: integer("amount").notNull(),
  packId: text("pack_id").notNull(),
  packLabel: text("pack_label").notNull(),
  chapters: jsonb("chapters").notNull().default([]),
  status: text("status").notNull().default("success"),
  fedapayRef: text("fedapay_ref").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const unlocks = pgTable("unlocks", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  chapterId: text("chapter_id").notNull(),
  paymentId: uuid("payment_id").references(() => payments.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [uniqueIndex("unlock_user_chapter_idx").on(t.userId, t.chapterId)]);

export const questions = pgTable("questions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  chapterId: text("chapter_id").notNull(),
  text: text("text").notNull(),
  viaVocal: boolean("via_vocal").notNull().default(false),
  answer: text("answer"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const teachPosts = pgTable("teach_posts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  authorName: text("author_name").notNull(),
  chapterId: text("chapter_id").notNull(),
  notionId: text("notion_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  pointsAwarded: integer("points_awarded").notNull().default(0),
  likes: integer("likes").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const polycopieUploads = pgTable("polycopie_uploads", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  authorName: text("author_name").notNull().default("Étudiant GEI"),
  chapterLabel: text("chapter_label").notNull(),
  pageLabel: text("page_label").notNull().default(""),
  note: text("note").notNull().default(""),
  fileName: text("file_name").notNull(),
  mimeType: text("mime_type").notNull().default("image/jpeg"),
  fileSize: integer("file_size").notNull().default(0),
  dataUrl: text("data_url").notNull().default(""),
  status: text("status").notNull().default("recu"), // recu | en_recreation | integre
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const userBadges = pgTable("user_badges", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  badgeId: text("badge_id").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [uniqueIndex("badge_user_idx").on(t.userId, t.badgeId)]);
