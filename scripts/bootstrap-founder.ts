import { bootstrapFounder, verifyTerminalPrompt } from "@/modules/identity/server/bootstrap";

async function main(): Promise<void> {
  if (process.argv.slice(2).includes("--verify-terminal")) {
    await verifyTerminalPrompt();
    return;
  }
  const result = await bootstrapFounder();
  console.log(
    `Bootstrap complete. Platform Owner account created for ${result.email} (user id: ${result.userId}).`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
