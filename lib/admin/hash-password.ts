// CLI: npx tsx lib/admin/hash-password.ts <password>
// Prints "salt:hash" to insert into admin_users.password_hash by hand:
//   INSERT INTO admin_users (username, password_hash) VALUES ('you', '<output>');
import { hashPassword } from "./session";

const password = process.argv[2];
if (!password) {
  console.error("Usage: npm run admin:hash-password -- <password>");
  process.exit(1);
}

console.log(hashPassword(password));
