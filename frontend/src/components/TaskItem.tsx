import type { Task } from "../api/types";
import { formatDate, isOverdue, splitTags } from "../utils/date";

interface TaskItemProps {
  task: Task;
  onToggleStatus: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const statusLabel: Record<Task["status"], string> = {
  todo: "Todo",
  doing: "Doing",
  done: "Done",
  archived: "Archived",
};

const priorityLabel: Record<Task["priority"], string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

const priorityClass: Record<Task["priority"], string> = {
  low: "bg-slate-100 text-slate-700",
  medium: "bg-sky-100 text-sky-700",
  high: "bg-rose-100 text-rose-700 ring-1 ring-rose-200",
};

export default function TaskItem({ task, onToggleStatus, onEdit, onDelete }: TaskItemProps) {
  const overdue = isOverdue(task);
  const tags = splitTags(task.tags);
  const canRecover = task.status === "done";

  return (
    <article className={`rounded-lg border bg-white p-4 shadow-sm ${overdue ? "border-rose-300" : "border-slate-200"}`}>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="break-words text-base font-semibold text-slate-950">{task.title}</h3>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              {statusLabel[task.status]}
            </span>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${priorityClass[task.priority]}`}>
              {priorityLabel[task.priority]}
            </span>
            {overdue && <span className="rounded-full bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white">Overdue</span>}
          </div>

          {task.description && <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">{task.description}</p>}

          <div className="mt-3 flex flex-wrap gap-2 text-sm text-slate-500">
            <span>Due: {formatDate(task.due_date)}</span>
            {tags.map((tag) => (
              <span key={tag} className="rounded-full bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:w-72">
          <button type="button" className={canRecover ? "btn-secondary" : "btn-primary"} onClick={() => onToggleStatus(task)}>
            {canRecover ? "Recover" : "Complete"}
          </button>
          <button type="button" className="btn-secondary" onClick={() => onEdit(task)}>
            Edit
          </button>
          <button type="button" className="btn-danger" onClick={() => onDelete(task)}>
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
