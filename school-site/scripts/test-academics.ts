import { getSubjectsForClass } from "../lib/academics";

async function main() {
  for (const c of [3, 7]) {
    const subjects = await getSubjectsForClass(c);
    console.log(`Class ${c}:`, subjects.map((s) => s.nameEn));
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});