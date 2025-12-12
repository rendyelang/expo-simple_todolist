import * as SQLite from "expo-sqlite";

export interface Todo {
  id?: number;
  text: string;
  done: number;
  createdAt?: string;
  doneAt?: string | null;
}

let db: SQLite.SQLiteDatabase;

export async function initDB() {
  db = await SQLite.openDatabaseAsync("todos.db");
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL,
      done INTEGER DEFAULT 0,
      createdAt TEXT NOT NULL,
      doneAt TEXT
    );
  `);
}

export async function getTodos(): Promise<Todo[]> {
  const result = await db.getAllAsync<Todo>(
    "SELECT * FROM todos ORDER BY id DESC"
  );
  return result;
}

export async function addTodo(text: string): Promise<void> {
  const now = new Date().toISOString();
  await db.runAsync(
    "INSERT INTO todos (text, done, createdAt) VALUES (?, 0, ?)",
    [text, now]
  );
}

export async function updateTodo(
  id: number,
  updates: Partial<Todo>
): Promise<void> {
  const fields: string[] = [];
  const values: any[] = [];

  if (updates.text !== undefined) {
    fields.push("text = ?");
    values.push(updates.text);
  }

  if (updates.done !== undefined) {
    fields.push("done = ?");
    values.push(updates.done);

    // Set doneAt timestamp when marking as done
    if (updates.done === 1) {
      fields.push("doneAt = ?");
      values.push(new Date().toISOString());
    } else {
      fields.push("doneAt = ?");
      values.push(null);
    }
  }

  values.push(id);
  await db.runAsync(
    `UPDATE todos SET ${fields.join(", ")} WHERE id = ?`,
    values
  );
}

export async function deleteTodo(id: number): Promise<void> {
  await db.runAsync("DELETE FROM todos WHERE id = ?", [id]);
}
