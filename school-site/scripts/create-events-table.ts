import { sql } from "../lib/db";

async function main() {
  await sql`
    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      title_en TEXT NOT NULL,
      title_te TEXT NOT NULL,
      image_url TEXT NOT NULL,
      image_alt_en TEXT NOT NULL,
      image_alt_te TEXT NOT NULL,
      event_date DATE,
      icon TEXT,
      category TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published'
        CHECK (status IN ('published', 'archived')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  console.log("events table is ready");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Failed:", err);
    process.exit(1);
  });