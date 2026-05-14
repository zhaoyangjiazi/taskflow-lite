import { FormEvent, useEffect, useState } from "react";

import type { Task, TaskCreatePayload, TaskPriority, TaskStatus, TaskUpdatePayload } from "../api/types";

interface TaskFormModalProps {
  open: boolean;
  task: Task | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: TaskCreatePayload | TaskUpdatePayload) => Promise<void>;
}

const emptyForm = {
  title: "",
  description: "",
  status: "todo" as TaskStatus,
  priority: "medium" as TaskPriority,
  due_date: "",
  tags: "",
};

function buildUpdatePayload(task: Task, form: typeof emptyForm): TaskUpdatePayload {
  const payload: TaskUpdatePayload = {};
  const dueDate = form.due_date || null;
  const title = form.title.trim();

  if (title !== task.title) {
    payload.title = title;
  }
  if (form.description !== task.description) {
    payload.description = form.description;
  }
  if (form.status !== task.status) {
    payload.status = form.status;
  }
  if (form.priority !== task.priority) {
    payload.priority = form.priority;
  }
  if (dueDate !== task.due_date) {
    payload.due_date = dueDate;
  }
  if (form.tags !== task.tags) {
    payload.tags = form.tags;
  }

  return payload;
}

export default function TaskFormModal({ open, task, submitting, onClose, onSubmit }: TaskFormModalProps) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      return;
    }

    if (task) {
      setForm({
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        due_date: task.due_date ?? "",
        tags: task.tags,
      });
    } else {
      setForm(emptyForm);
    }
    setError("");
  }, [open, task]);

  if (!open) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.title.trim()) {
      setError("Title is required.");
      return;
    }

    const payload = task
      ? buildUpdatePayload(task, form)
      : {
          title: form.title.trim(),
          description: form.description,
          priority: form.priority,
          due_date: form.due_date || null,
          tags: form.tags,
        };

    await onSubmit(payload);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
      <div className="w-full max-w-2xl rounded-lg bg-white shadow-soft">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-semibold text-slate-950">{task ? "Edit task" : "New task"}</h2>
        </div>

        <form className="space-y-4 p-5" onSubmit={handleSubmit}>
          {error && <div className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}

          <label className="block">
            <span className="field-label">Title</span>
            <input
              className="field"
              value={form.title}
              maxLength={80}
              required
              onChange={(event) => setForm({ ...form, title: event.target.value })}
            />
          </label>

          <label className="block">
            <span className="field-label">Description</span>
            <textarea
              className="field min-h-28 resize-y"
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="field-label">Priority</span>
              <select
                className="field"
                value={form.priority}
                onChange={(event) => setForm({ ...form, priority: event.target.value as TaskPriority })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>

            {task && (
              <label className="block">
                <span className="field-label">Status</span>
                <select
                  className="field"
                  value={form.status}
                  onChange={(event) => setForm({ ...form, status: event.target.value as TaskStatus })}
                >
                  <option value="todo">Todo</option>
                  <option value="doing">Doing</option>
                  <option value="done">Done</option>
                </select>
              </label>
            )}

            <label className="block">
              <span className="field-label">Due date</span>
              <input
                type="date"
                className="field"
                value={form.due_date}
                onChange={(event) => setForm({ ...form, due_date: event.target.value })}
              />
            </label>

            <label className="block">
              <span className="field-label">Tags</span>
              <input
                className="field"
                value={form.tags}
                placeholder="work,study"
                onChange={(event) => setForm({ ...form, tags: event.target.value })}
              />
            </label>
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Saving..." : "Save task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
