import readline from "node:readline";
import bcrypt from "bcryptjs";

/**
 * Generates a bcrypt hash for ADMIN_PASSWORD_HASH without printing or logging
 * your plain-text password to shell history or chat.
 *
 * Usage:
 *   node scripts/hash-password.mjs
 */
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question("Enter your new admin password: ", async (password) => {
  rl.close();
  const trimmed = password.trim();
  if (trimmed.length < 10) {
    console.error("\nPlease use a strong password of at least 10 characters.");
    process.exit(1);
  }
  const saltRounds = 12;
  const hash = await bcrypt.hash(trimmed, saltRounds);
  const escaped = hash.replace(/\$/g, "\\$");
  console.log("\nCopy this line into your .env / .env.local (escaped for Next.js dotenv-expand, do NOT commit):\n");
  console.log(`ADMIN_PASSWORD_HASH=${escaped}\n`);
});
