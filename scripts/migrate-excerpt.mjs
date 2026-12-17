import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

// EmDash 1.7 stores required in both the registry and the physical SQLite schema.
const file = resolve("data.db");
if (!existsSync(file)) throw new Error(`Database not found: ${file}`);
const db = new DatabaseSync(file);
try {
	db.exec("BEGIN IMMEDIATE");
	const field = db.prepare(`
		SELECT f.id, f.required FROM _emdash_fields f
		JOIN _emdash_collections c ON c.id = f.collection_id
		WHERE c.slug = 'posts' AND f.slug = 'excerpt' AND f.type = 'text'
	`).get();
	const column = db.prepare("SELECT * FROM pragma_table_info('ec_posts') WHERE name = 'excerpt'").get();
	if (!field || column?.type.toUpperCase() !== "TEXT") {
		throw new Error("Expected an existing posts.excerpt text field");
	}

	if (column.notnull) {
		// SQLite 3.53+ can relax the constraint without rebuilding the posts table.
		db.exec("ALTER TABLE ec_posts ALTER COLUMN excerpt DROP NOT NULL");
	}
	if (field.required) {
		db.prepare("UPDATE _emdash_fields SET required = 0 WHERE id = ?").run(field.id);
	}
	db.exec("COMMIT");
	console.log(`[migration] posts.excerpt is optional in ${file}`);
} finally {
	// Closing with an open transaction rolls back both changes on failure.
	db.close();
}
