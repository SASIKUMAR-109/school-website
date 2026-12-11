import { sql } from "../lib/db";

async function main() {
  await sql`
    CREATE TABLE IF NOT EXISTS subjects (
      id SERIAL PRIMARY KEY,
      name_en TEXT NOT NULL,
      name_te TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published'
        CHECK (status IN ('published', 'archived')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS class_subjects (
      class_no INTEGER NOT NULL CHECK (class_no BETWEEN 1 AND 10),
      subject_id INTEGER NOT NULL REFERENCES subjects(id),
      sort_order INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (class_no, subject_id)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS resources (
      id SERIAL PRIMARY KEY,
      class_no INTEGER NOT NULL,
      subject_id INTEGER NOT NULL,
      kind TEXT NOT NULL DEFAULT 'textbook'
        CHECK (kind IN ('textbook', 'notes')),
      medium TEXT NOT NULL DEFAULT 'english'
        CHECK (medium IN ('english', 'telugu')),
      title_en TEXT NOT NULL,
      title_te TEXT NOT NULL,
      url TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'published'
        CHECK (status IN ('published', 'archived')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      FOREIGN KEY (class_no, subject_id)
        REFERENCES class_subjects (class_no, subject_id)
    )
  `;

  await sql`
    CREATE UNIQUE INDEX IF NOT EXISTS resources_one_textbook
    ON resources (class_no, subject_id, medium)
    WHERE kind = 'textbook' AND status = 'published'
  `;

  console.log("academics tables are ready");
}

main()
  .then(() => process.exitCode = 0)
  .catch((err) => {
    console.error("Failed:", err);
    process.exitCode = 1;
  });