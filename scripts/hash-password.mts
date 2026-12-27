import { createInterface } from "node:readline/promises";
import bcrypt from "bcryptjs";

const prompt = createInterface({ input: process.stdin, output: process.stdout });
const password = await prompt.question("New admin password (12+ characters): ");
prompt.close();
if (password.length < 12) throw new Error("Use at least 12 characters");
console.log(await bcrypt.hash(password, 12));
