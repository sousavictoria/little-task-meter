export type Task = { id: string; title: string; done: boolean; createdAt: number };
export type Filter = "all" | "pending" | "done";

export const STORAGE_KEY = "tarefas:v1";

export function parseTasks(raw: string | null): Task[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (t): t is Task =>
        typeof t === "object" && t !== null &&
        typeof (t as Task).id === "string" &&
        typeof (t as Task).title === "string" &&
        typeof (t as Task).done === "boolean",
    ).map((t) => ({ ...t, createdAt: typeof t.createdAt === "number" ? t.createdAt : 0 }));
  } catch {
    return [];
  }
}

export function getStats(tasks: Task[]) {
  const done = tasks.filter((t) => t.done).length;
  const total = tasks.length;
  return { total, done, pending: total - done, percent: total ? Math.round((done / total) * 100) : 0 };
}

export function filterTasks(tasks: Task[], filter: Filter): Task[] {
  if (filter === "pending") return tasks.filter((t) => !t.done);
  if (filter === "done") return tasks.filter((t) => t.done);
  return tasks;
}
