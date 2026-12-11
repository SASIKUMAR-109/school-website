import { sql } from "../lib/db";

const subjects = [
  { en: "English", te: "ఇంగ్లీష్" },
  { en: "Telugu", te: "తెలుగు" },
  { en: "Hindi", te: "హిందీ" },
  { en: "Mathematics", te: "గణితం" },
  { en: "EVS", te: "పరిసరాల విజ్ఞానం" },
  { en: "Science", te: "సైన్స్" },
  { en: "Social Studies", te: "సాంఘిక శాస్త్రం" },
];

const classSubjects: Record<number, string[]> = {
  1: ["English", "Telugu", "Mathematics", "EVS"],
  2: ["English", "Telugu", "Mathematics", "EVS"],
  3: ["English", "Telugu", "Mathematics", "EVS"],
  4: ["English", "Telugu", "Mathematics", "EVS"],
  5: ["English", "Telugu", "Mathematics", "EVS"],
  6: ["English", "Telugu", "Hindi", "Mathematics", "Science", "Social Studies"],
  7: ["English", "Telugu", "Hindi", "Mathematics", "Science", "Social Studies"],
};

async function main() {
  // 1. subjects: insert only if the name doesn't exist yet
  for (const [i, s] of subjects.entries()) {
    await sql`
      INSERT INTO subjects (name_en, name_te, sort_order)
      SELECT ${s.en}::text, ${s.te}::text, ${i + 1}::int
      WHERE NOT EXISTS (SELECT 1 FROM subjects WHERE name_en = ${s.en})
    `;
  }

  // 2. ticks: look up subject_id by name, skip rows that already exist
  for (const [classNo, names] of Object.entries(classSubjects)) {
    for (const [i, name] of names.entries()) {
      await sql`
        INSERT INTO class_subjects (class_no, subject_id, sort_order)
        SELECT ${Number(classNo)}::int, id, ${i + 1}::int
        FROM subjects
        WHERE name_en = ${name}
        ON CONFLICT DO NOTHING
      `;
    }
  }

  console.log("academics seed done");
}

main()
  .then(() => {
    process.exitCode = 0;
  })
  .catch((err) => {
    console.error("Failed:", err);
    process.exitCode = 1;
  });