import type { StatsRead, Task, TaskCreatePayload, TaskListParams, TaskListResponse, TaskUpdatePayload } from "./types";

const API_BASE_URL = (import.meta as ImportMeta & { env?: { VITE_API_BASE_URL?: string } }).env?.VITE_API_BASE_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function buildUrl(path: string, params?: Record<string, string | number | undefined>) {
  const url = new URL(path, API_BASE_URL);

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
}

async function request<T>(path: string, options: RequestInit = {}, params?: Record<string, string | number | undefined>) {
  const response = await fetch(buildUrl(path, params), {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const data = await response.json();
      message = typeof data.detail === "string" ? data.detail : message;
    } catch {
      // Keep the generic message when the server does not return JSON.
    }
    throw new ApiError(message, response.status);
  }

  return (await response.json()) as T;
}

export const apiClient = {
  get<T>(path: string, params?: Record<string, string | number | undefined>) {
    return request<T>(path, { method: "GET" }, params);
  },
  post<T>(path: string, body: unknown) {
    return request<T>(path, { method: "POST", body: JSON.stringify(body) });
  },
  patch<T>(path: string, body: unknown) {
    return request<T>(path, { method: "PATCH", body: JSON.stringify(body) });
  },
  delete<T>(path: string) {
    return request<T>(path, { method: "DELETE" });
  },
};

export function getTasks(params: TaskListParams) {
  return apiClient.get<TaskListResponse>("/api/tasks", {
    status: params.status,
    priority: params.priority,
    tag: params.tag,
    q: params.q,
    sort: params.sort,
    page: params.page,
    page_size: params.page_size,
  });
}

export function createTask(payload: TaskCreatePayload) {
  return apiClient.post<Task>("/api/tasks", payload);
}

export function updateTask(id: number, payload: TaskUpdatePayload) {
  return apiClient.patch<Task>(`/api/tasks/${id}`, payload);
}

export function deleteTask(id: number) {
  return apiClient.delete<{ success: boolean }>(`/api/tasks/${id}`);
}

export function getStats() {
  return apiClient.get<StatsRead>("/api/stats");
}
