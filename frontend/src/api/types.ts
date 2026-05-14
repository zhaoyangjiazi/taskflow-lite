export type TaskStatus = "todo" | "doing" | "done" | "archived";
export type TaskPriority = "low" | "medium" | "high";
export type TaskSort = "created_desc" | "created_asc" | "due_asc" | "due_desc" | "priority_desc";

export interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  tags: string;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

export interface TaskCreatePayload {
  title: string;
  description: string;
  priority: TaskPriority;
  due_date: string | null;
  tags: string;
}

export interface TaskUpdatePayload {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string | null;
  tags?: string;
}

export interface TaskListParams {
  status?: TaskStatus | "";
  priority?: TaskPriority | "";
  tag?: string;
  q?: string;
  sort?: TaskSort;
  page?: number;
  page_size?: number;
}

export interface TaskListResponse {
  items: Task[];
  total: number;
  page: number;
  page_size: number;
}

export interface StatsRead {
  total: number;
  done: number;
  overdue: number;
  due_this_week: number;
  completion_rate: number;
}
