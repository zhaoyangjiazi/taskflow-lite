import { describe, expect, it } from "vitest";

import type { Task } from "../api/types";
import { formatDate, isOverdue, splitTags } from "./date";

const baseTask: Task = {
  id: 1,
  title: "Test task",
  description: "",
  status: "todo",
  priority: "medium",
  due_date: null,
  tags: "",
  created_at: "2026-05-14T00:00:00Z",
  updated_at: "2026-05-14T00:00:00Z",
  completed_at: null,
};

describe("date utilities", () => {
  it("formats empty due dates", () => {
    expect(formatDate(null)).toBe("No date");
  });

  it("splits comma separated tags", () => {
    expect(splitTags("work, study,,demo ")).toEqual(["work", "study", "demo"]);
  });

  it("detects overdue unfinished tasks", () => {
    expect(isOverdue({ ...baseTask, due_date: "2000-01-01" })).toBe(true);
    expect(isOverdue({ ...baseTask, status: "done", due_date: "2000-01-01" })).toBe(false);
  });
});
