import type { TaskListParams, TaskPriority, TaskSort, TaskStatus } from "../api/types";

interface FilterBarProps {
  filters: TaskListParams;
  onChange: (filters: TaskListParams) => void;
  onClear: () => void;
}

const statusOptions: Array<{ label: string; value: TaskStatus | "" }> = [
  { label: "All status", value: "" },
  { label: "Todo", value: "todo" },
  { label: "Doing", value: "doing" },
  { label: "Done", value: "done" },
  { label: "Archived", value: "archived" },
];

const priorityOptions: Array<{ label: string; value: TaskPriority | "" }> = [
  { label: "All priority", value: "" },
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
];

const sortOptions: Array<{ label: string; value: TaskSort }> = [
  { label: "Newest first", value: "created_desc" },
  { label: "Oldest first", value: "created_asc" },
  { label: "Due soon", value: "due_asc" },
  { label: "Due later", value: "due_desc" },
  { label: "Priority high", value: "priority_desc" },
];

export default function FilterBar({ filters, onChange, onClear }: FilterBarProps) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
        <label className="block">
          <span className="field-label">Status</span>
          <select
            className="field"
            value={filters.status ?? ""}
            onChange={(event) => onChange({ ...filters, status: event.target.value as TaskStatus | "", page: 1 })}
          >
            {statusOptions.map((option) => (
              <option key={option.value || "all"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="field-label">Priority</span>
          <select
            className="field"
            value={filters.priority ?? ""}
            onChange={(event) => onChange({ ...filters, priority: event.target.value as TaskPriority | "", page: 1 })}
          >
            {priorityOptions.map((option) => (
              <option key={option.value || "all"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="field-label">Tag</span>
          <input
            className="field"
            value={filters.tag ?? ""}
            placeholder="work"
            onChange={(event) => onChange({ ...filters, tag: event.target.value, page: 1 })}
          />
        </label>

        <label className="block">
          <span className="field-label">Search</span>
          <input
            className="field"
            value={filters.q ?? ""}
            placeholder="Title or description"
            onChange={(event) => onChange({ ...filters, q: event.target.value, page: 1 })}
          />
        </label>

        <label className="block">
          <span className="field-label">Sort</span>
          <select
            className="field"
            value={filters.sort ?? "created_desc"}
            onChange={(event) => onChange({ ...filters, sort: event.target.value as TaskSort, page: 1 })}
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-end">
          <button type="button" className="btn-secondary w-full" onClick={onClear}>
            Clear filters
          </button>
        </div>
      </div>
    </section>
  );
}
