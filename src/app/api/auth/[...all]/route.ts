import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/modules/identity";

/**
 * Better Auth HTTP endpoints (sign-in, session, sign-out, ...).
 * Public registration remains disabled inside the auth configuration.
 */
export const { GET, POST } = toNextJsHandler(auth);
