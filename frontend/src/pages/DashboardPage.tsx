import { useCallback, useEffect, useState } from "react";

import { createTask, deleteTask, getStats, getTasks, updateTask } from "../api/client";
import type { StatsRead, Task, TaskCreatePayload, TaskListParams, TaskUpdatePayload } from "../api/types";
import FilterBar from "../components/FilterBar";
import StatsCards from "../components/StatsCards";
import TaskFormModal from "../components/TaskFormModal";
import TaskList from "../components/TaskList";

const defaultFilters: TaskListParams = {
  status: "",
  priority: "",
  tag: "",
  q: "",
  sort: "created_desc",
  page: 1,
  page_size: 20,
};

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<StatsRead | null>(null);
  const [filters, setFilters] = useState<TaskListParams>(defaultFilters);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const refreshData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [taskResponse, statsResponse] = await Promise.all([getTasks(filters), getStats()]);
      setTasks(taskResponse.items);
      setTotal(taskResponse.total);
      setStats(statsResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load tasks.");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  function openCreateModal() {
    setEditingTask(null);
    setModalOpen(true);
  }

  function openEditModal(task: Task) {
    setEditingTask(task);
    setModalOpen(true);
  }

  async function handleSubmit(payload: TaskCreatePayload | TaskUpdatePayload) {
    setSubmitting(true);
    setError("");
    try {
      if (editingTask) {
        await updateTask(editingTask.id, payload as TaskUpdatePayload);
      } else {
        await createTask(payload as TaskCreatePayload);
      }
      setModalOpen(false);
      setEditingTask(null);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save task.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleStatus(task: Task) {
    setError("");
    try {
      await updateTask(task.id, { status: task.status === "done" ? "todo" : "done" });
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update task.");
    }
  }

  async function handleDelete(task: Task) {
    const confirmed = window.confirm(`Delete "${task.title}"?`);
    if (!confirmed) {
      return;
    }

    setError("");
    try {
      await deleteTask(task.id);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete task.");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-sky-700">TaskFlow Lite</p>
            <h1 className="mt-1 text-2xl font-semibold text-slate-950">Task Dashboard</h1>
            <p className="mt-1 text-sm text-slate-500">Track tasks, deadlines, priority, and completion in one focused view.</p>
          </div>
          <button type="button" className="btn-primary sm:w-auto" onClick={openCreateModal}>
            New task
          </button>
        </header>

        <StatsCards stats={stats} />

        <FilterBar filters={filters} onChange={setFilters} onClear={() => setFilters(defaultFilters)} />

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            Showing <span className="font-medium text-slate-700">{tasks.length}</span> of{" "}
            <span className="font-medium text-slate-700">{total}</span> tasks
          </p>
          <button type="button" className="btn-secondary sm:w-auto" onClick={() => void refreshData()}>
            Refresh
          </button>
        </div>

        <TaskList
          tasks={tasks}
          loading={loading}
          onToggleStatus={handleToggleStatus}
          onEdit={openEditModal}
          onDelete={handleDelete}
        />
      </div>

      <TaskFormModal
        open={modalOpen}
        task={editingTask}
        submitting={submitting}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSubmit}
      />
    </main>
  );
}
