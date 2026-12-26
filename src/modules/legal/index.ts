export {
  getLegalDocument,
  getPendingLegalAcceptances,
  getUserPreference,
  getUserPreferences,
  listLegalDocuments,
  listUserLegalAcceptances,
  recordLegalAcceptance,
  setUserPreference,
} from "./server/queries";

export type {
  LegalAcceptance,
  LegalAcceptanceSource,
  LegalDocumentDetail,
  LegalDocumentKey,
  LegalDocumentStatus,
  LegalDocumentSummary,
  LegalDocumentVersionView,
  PendingLegalAcceptance,
  RecordLegalAcceptanceInput,
  SetUserPreferenceInput,
  UserPreference,
  UserPreferenceScope,
} from "./server/queries";
