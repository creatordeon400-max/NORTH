import { NextRequest, NextResponse } from "next/server";
import { getJambQuestion, gradeQuestion, type GradeResult } from "@/modules/jamb/questions";

/**
 * Server-side grading endpoint for JAMB practice questions.
 * The client only sends the submission; the answer key is resolved
 * server-side and never sent with the question view.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const { id, submission } = body as { id?: unknown; submission?: unknown };
  if (typeof id !== "string" || id.length === 0) {
    return NextResponse.json({ error: "Missing question id" }, { status: 400 });
  }
  const question = getJambQuestion(id);
  if (!question) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }
  if (typeof submission !== "object" || submission === null) {
    return NextResponse.json({ error: "Missing submission" }, { status: 400 });
  }
  let parsedSubmission: Parameters<typeof gradeQuestion>[1];
  if ("selectedOptionId" in (submission as Record<string, unknown>)) {
    parsedSubmission = { selectedOptionId: (submission as { selectedOptionId: string }).selectedOptionId };
  } else if ("numericalAnswer" in (submission as Record<string, unknown>)) {
    const value = (submission as { numericalAnswer: unknown }).numericalAnswer;
    if (typeof value !== "number") {
      return NextResponse.json({ error: "numericalAnswer must be a number" }, { status: 400 });
    }
    parsedSubmission = { numericalAnswer: value };
  } else {
    return NextResponse.json({ error: "Unsupported submission" }, { status: 400 });
  }
  const result: GradeResult = gradeQuestion(question, parsedSubmission);
  return NextResponse.json(result);
}
