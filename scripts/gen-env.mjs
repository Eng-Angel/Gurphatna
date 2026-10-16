// يولّد .env.local بباسوورد البوابة (٢٥٠٨٢٠٢٥) و SESSION_TOKEN عشوائي.
// الاستخدام: npm run gen:env   (لو عايز باسوورد تاني: npm run gen:env -- 12345678)
import { createHash, randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";

const FILE = ".env.local";
if (existsSync(FILE)) {
  console.log(`${FILE} موجود بالفعل — مش هكتب فوقه. امسحه لو عايز تعيد التوليد.`);
  process.exit(0);
}

const password = (process.argv[2] ?? "25082025").replace(/\D/g, "");
const sha = (s) => createHash("sha256").update(s).digest("hex");

writeFileSync(
  FILE,
  [
    `GATE_PASSWORD_SHA256=${sha(password)}`,
    `SESSION_TOKEN=${randomBytes(32).toString("hex")}`,
    `ADMIN_PASSWORD_SHA256=`,
    `NEXT_PUBLIC_SUPABASE_URL=`,
    `SUPABASE_SERVICE_ROLE_KEY=`,
    "",
  ].join("\n"),
);
console.log(`تم إنشاء ${FILE}`);
