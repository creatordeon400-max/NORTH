export {
  computeAgeYears,
  getStudentProfileRow,
  getStudentSafeguardingState,
  saveStudentProfileRow,
} from "./server/queries";

export type { StudentProfileRow, StudentSafeguardingState } from "./server/queries";

export {
  fromStudentProfileDbRow,
  studentProfileInputSchema,
  toStudentProfileDbPatch,
  type StudentProfileDbPatch,
  type StudentProfileInput,
} from "./server/profile-sync";
