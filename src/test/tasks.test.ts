import { describe, expect, it } from "vitest";
import { filterTasks, getStats, parseTasks, type Task } from "../lib/tasks";

const tasks: Task[] = [
  { id: "1", title: "a", done: true, createdAt: 1 },
  { id: "2", title: "b", done: false, createdAt: 2 },
  { id: "3", title: "c", done: false, createdAt: 3 },
];

describe("tasks", () => {
  it("conta pendentes e concluídas", () => {
    expect(getStats(tasks)).toEqual({ total: 3, done: 1, pending: 2, percent: 33 });
    expect(getStats([]).percent).toBe(0);
  });
  it("filtra por status", () => {
    expect(filterTasks(tasks, "pending").map((t) => t.id)).toEqual(["2", "3"]);
    expect(filterTasks(tasks, "done").map((t) => t.id)).toEqual(["1"]);
  });
  it("ignora dados inválidos do localStorage", () => {
    expect(parseTasks("lixo")).toEqual([]);
    expect(parseTasks(JSON.stringify(tasks))).toHaveLength(3);
  });
});
