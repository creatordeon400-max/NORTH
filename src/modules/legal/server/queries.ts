import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  LEGAL_DOCUMENT_KEYS,
  LegalDocumentKey,
  LegalDocumentStatus,
  legalAcceptances,
  legalDocumentVersions,
  legalDocuments,
  userPreferences,
} from "./schema";

export type { LegalDocumentKey, LegalDocumentStatus };

export type LegalDocumentSummary = {
  id: string;
  key: LegalDocumentKey;
  title: string;
  status: LegalDocumentStatus;
  versionCount: number;
  latestVersion: number | null;
};

export type LegalDocumentVersionView = {
  id: string;
  version: number;
  status: LegalDocumentStatus;
  bodyMd: string;
  effectiveAt: Date | null;
  createdAt: Date;
};

export type LegalDocumentDetail = {
  document: { id: string; key: LegalDocumentKey; title: string };
  versions: LegalDocumentVersionView[];
};

export type LegalAcceptanceSource = "register" | "reaccept" | "google";

export type LegalAcceptance = {
  id: string;
  kind: LegalDocumentKey;
  source: LegalAcceptanceSource;
  documentKey: LegalDocumentKey;
  documentVersion: number;
  createdAt: Date;
};

export type PendingLegalAcceptance = {
  documentId: string;
  documentKey: LegalDocumentKey;
  documentTitle: string;
  version: number;
  versionId: string;
};

export type UserPreferenceScope = "processing_consent" | "cookie_preferences";

export type UserPreference = {
  scope: UserPreferenceScope;
  value: Record<string, unknown>;
};

export type RecordLegalAcceptanceInput = {
  userId: string;
  documentVersionId: string;
};

export type SetUserPreferenceInput = {
  userId: string;
  scope: UserPreferenceScope;
  value: Record<string, unknown>;
};

function toLegalDocumentKey(value: string): LegalDocumentKey {
  if (!(LEGAL_DOCUMENT_KEYS as readonly string[]).includes(value)) {
    throw new Error(`Unknown legal document key: ${value}`);
  }
  return value as LegalDocumentKey;
}

async function findVersionRow(documentVersionId: string) {
  const [row] = await db
    .select({
      version: legalDocumentVersions.version,
      status: legalDocumentVersions.status,
      documentKey: legalDocuments.key,
    })
    .from(legalDocumentVersions)
    .innerJoin(legalDocuments, eq(legalDocumentVersions.documentId, legalDocuments.id))
    .where(eq(legalDocumentVersions.id, documentVersionId))
    .limit(1);
  return row ?? null;
}

function toLegalAcceptance(
  row: {
    id: string;
    kind: string;
    source: string;
    documentKey: string;
    documentVersion: number;
    createdAt: Date;
  },
): LegalAcceptance {
  return {
    id: row.id,
    kind: toLegalDocumentKey(row.kind),
    source: row.source as LegalAcceptanceSource,
    documentKey: toLegalDocumentKey(row.documentKey),
    documentVersion: row.documentVersion,
    createdAt: row.createdAt,
  };
}

async function fetchAcceptanceRow(id: string) {
  const [row] = await db
    .select({
      id: legalAcceptances.id,
      kind: legalAcceptances.kind,
      source: legalAcceptances.source,
      documentKey: legalDocuments.key,
      documentVersion: legalDocumentVersions.version,
      createdAt: legalAcceptances.createdAt,
    })
    .from(legalAcceptances)
    .innerJoin(legalDocumentVersions, eq(legalAcceptances.documentVersionId, legalDocumentVersions.id))
    .innerJoin(legalDocuments, eq(legalDocumentVersions.documentId, legalDocuments.id))
    .where(eq(legalAcceptances.id, id))
    .limit(1);
  return row ?? null;
}

export async function listLegalDocuments(): Promise<LegalDocumentSummary[]> {
  const docs = await db.select().from(legalDocuments).orderBy(asc(legalDocuments.key));
  if (docs.length === 0) {
    return [];
  }

  const versionRows = await db
    .select({
      documentId: legalDocumentVersions.documentId,
      version: legalDocumentVersions.version,
      status: legalDocumentVersions.status,
    })
    .from(legalDocumentVersions);

  const byDocument = new Map<
    string,
    { count: number; latestVersion: number | null; latestStatus: LegalDocumentStatus | null }
  >();

  for (const row of versionRows) {
    const entry =
      byDocument.get(row.documentId) ??
      { count: 0, latestVersion: null, latestStatus: null };
    entry.count += 1;
    if (entry.latestVersion === null || row.version > entry.latestVersion) {
      entry.latestVersion = row.version;
      entry.latestStatus = row.status as LegalDocumentStatus;
    }
    byDocument.set(row.documentId, entry);
  }

  return docs.map((doc) => {
    const entry = byDocument.get(doc.id) ?? { count: 0, latestVersion: null, latestStatus: null };
    return {
      id: doc.id,
      key: toLegalDocumentKey(doc.key),
      title: doc.title,
      status: entry.latestStatus ?? "draft",
      versionCount: entry.count,
      latestVersion: entry.latestVersion,
    };
  });
}

export async function getLegalDocument(key: string): Promise<LegalDocumentDetail | null> {
  const [doc] = await db
    .select()
    .from(legalDocuments)
    .where(eq(legalDocuments.key, key))
    .limit(1);
  if (!doc) {
    return null;
  }

  const versionRows = await db
    .select({
      id: legalDocumentVersions.id,
      version: legalDocumentVersions.version,
      status: legalDocumentVersions.status,
      bodyMd: legalDocumentVersions.bodyMd,
      effectiveAt: legalDocumentVersions.effectiveAt,
      createdAt: legalDocumentVersions.createdAt,
    })
    .from(legalDocumentVersions)
    .where(eq(legalDocumentVersions.documentId, doc.id))
    .orderBy(asc(legalDocumentVersions.version));

  return {
    document: { id: doc.id, key: toLegalDocumentKey(doc.key), title: doc.title },
    versions: versionRows.map((row) => ({
      id: row.id,
      version: row.version,
      status: row.status as LegalDocumentStatus,
      bodyMd: row.bodyMd,
      effectiveAt: row.effectiveAt,
      createdAt: row.createdAt,
    })),
  };
}

export async function listUserLegalAcceptances(
  userId: string,
): Promise<LegalAcceptance[]> {
  const rows = await db
    .select({
      id: legalAcceptances.id,
      kind: legalAcceptances.kind,
      source: legalAcceptances.source,
      documentKey: legalDocuments.key,
      documentVersion: legalDocumentVersions.version,
      createdAt: legalAcceptances.createdAt,
    })
    .from(legalAcceptances)
    .innerJoin(legalDocumentVersions, eq(legalAcceptances.documentVersionId, legalDocumentVersions.id))
    .innerJoin(legalDocuments, eq(legalDocumentVersions.documentId, legalDocuments.id))
    .where(eq(legalAcceptances.userId, userId))
    .orderBy(asc(legalAcceptances.createdAt));

  return rows.map(toLegalAcceptance);
}

export async function recordLegalAcceptance(
  input: RecordLegalAcceptanceInput,
): Promise<LegalAcceptance> {
  const versionRow = await findVersionRow(input.documentVersionId);
  if (!versionRow) {
    throw new Error("Legal document version not found.");
  }
  if (versionRow.status !== "published") {
    throw new Error("Only published legal document versions can be accepted.");
  }

  const existing = await db
    .select({ id: legalAcceptances.id })
    .from(legalAcceptances)
    .where(
      and(
        eq(legalAcceptances.userId, input.userId),
        eq(legalAcceptances.documentVersionId, input.documentVersionId),
      ),
    )
    .limit(1);
  if (existing.length > 0) {
    const row = await fetchAcceptanceRow(existing[0].id);
    if (!row) {
      throw new Error("Legal acceptance record not found.");
    }
    return toLegalAcceptance(row);
  }

  const [created] = await db
    .insert(legalAcceptances)
    .values({
      userId: input.userId,
      documentVersionId: input.documentVersionId,
      kind: toLegalDocumentKey(versionRow.documentKey),
      source: "reaccept",
    })
    .returning();

  const row = await fetchAcceptanceRow(created.id);
  if (!row) {
    throw new Error("Legal acceptance record not found.");
  }
  return toLegalAcceptance(row);
}

export async function getPendingLegalAcceptances(
  userId: string,
): Promise<PendingLegalAcceptance[]> {
  const docs = await db.select().from(legalDocuments);
  if (docs.length === 0) {
    return [];
  }

  const versionRows = await db
    .select({
      id: legalDocumentVersions.id,
      documentId: legalDocumentVersions.documentId,
      version: legalDocumentVersions.version,
      status: legalDocumentVersions.status,
    })
    .from(legalDocumentVersions);

  const latestByDocument = new Map<
    string,
    { id: string; version: number; status: LegalDocumentStatus }
  >();
  for (const row of versionRows) {
    const current = latestByDocument.get(row.documentId);
    if (!current || row.version > current.version) {
      latestByDocument.set(row.documentId, {
        id: row.id,
        version: row.version,
        status: row.status as LegalDocumentStatus,
      });
    }
  }

  const pendingDocs: { doc: (typeof docs)[number]; latest: { id: string; version: number } }[] =
    [];
  for (const doc of docs) {
    const latest = latestByDocument.get(doc.id);
    if (latest && latest.status === "published") {
      pendingDocs.push({ doc, latest: { id: latest.id, version: latest.version } });
    }
  }

  if (pendingDocs.length === 0) {
    return [];
  }

  const versionIds = pendingDocs.map((entry) => entry.latest.id);
  const acceptedRows = await db
    .select({ documentVersionId: legalAcceptances.documentVersionId })
    .from(legalAcceptances)
    .where(
      and(
        eq(legalAcceptances.userId, userId),
        inArray(legalAcceptances.documentVersionId, versionIds),
      ),
    );
  const acceptedVersionIds = new Set(acceptedRows.map((row) => row.documentVersionId));

  return pendingDocs
    .filter((entry) => !acceptedVersionIds.has(entry.latest.id))
    .map((entry) => ({
      documentId: entry.doc.id,
      documentKey: toLegalDocumentKey(entry.doc.key),
      documentTitle: entry.doc.title,
      version: entry.latest.version,
      versionId: entry.latest.id,
    }));
}

export async function getUserPreference(
  userId: string,
  scope: UserPreferenceScope,
): Promise<UserPreference | null> {
  const rows = await db
    .select()
    .from(userPreferences)
    .where(and(eq(userPreferences.userId, userId), eq(userPreferences.scope, scope)))
    .limit(1);
  if (rows.length === 0) {
    return null;
  }
  return {
    scope: rows[0].scope as UserPreferenceScope,
    value: rows[0].value,
  };
}

export async function getUserPreferences(userId: string): Promise<UserPreference[]> {
  const rows = await db
    .select()
    .from(userPreferences)
    .where(eq(userPreferences.userId, userId))
    .orderBy(asc(userPreferences.scope));
  return rows.map((row) => ({
    scope: row.scope as UserPreferenceScope,
    value: row.value,
  }));
}

export async function setUserPreference(
  input: SetUserPreferenceInput,
): Promise<UserPreference> {
  const existing = await getUserPreference(input.userId, input.scope);
  if (existing) {
    const [updated] = await db
      .update(userPreferences)
      .set({ value: input.value })
      .where(
        and(
          eq(userPreferences.userId, input.userId),
          eq(userPreferences.scope, input.scope),
        ),
      )
      .returning();
    return { scope: input.scope, value: updated.value };
  }

  const [created] = await db
    .insert(userPreferences)
    .values({ userId: input.userId, scope: input.scope, value: input.value })
    .returning();
  return { scope: input.scope, value: created.value };
}
