import type {
  HealthResponse,
  Project,
  ProjectCreate,
  ProjectSummary,
  ProjectUpdate,
  Task,
  TaskCreate,
  TaskListResponse,
  TaskQueryParams,
  TaskUpdate,
} from "../types/api";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
const API_V1 = `${API_BASE_URL}/api/v1`;

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json();
    if (typeof data?.detail === "string") {
      return data.detail;
    }
    if (Array.isArray(data?.detail)) {
      return data.detail
        .map((err: { loc?: unknown[]; msg?: string }) => {
          const field = Array.isArray(err.loc) ? err.loc[err.loc.length - 1] : "input";
          return `${String(field)}: ${err.msg ?? "invalid value"}`;
        })
        .join(", ");
    }
  } catch {
    // Fallback to HTTP status text when body is not JSON.
  }
  return response.statusText || `Request failed with status ${response.status}`;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const apiClient = {
  fetchHealth(): Promise<HealthResponse> {
    return request<HealthResponse>(`${API_BASE_URL}/health`);
  },

  listProjects(limit = 100, offset = 0): Promise<Project[]> {
    const params = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
    });
    return request<Project[]>(`${API_V1}/projects?${params.toString()}`);
  },

  createProject(payload: ProjectCreate): Promise<Project> {
    return request<Project>(`${API_V1}/projects`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateProject(projectId: number, payload: ProjectUpdate): Promise<Project> {
    return request<Project>(`${API_V1}/projects/${projectId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  deleteProject(projectId: number): Promise<void> {
    return request<void>(`${API_V1}/projects/${projectId}`, {
      method: "DELETE",
    });
  },

  getProjectSummary(projectId: number): Promise<ProjectSummary> {
    return request<ProjectSummary>(`${API_V1}/projects/${projectId}/summary`);
  },

  listTasks(query: TaskQueryParams = {}): Promise<TaskListResponse> {
    const params = new URLSearchParams();
    if (query.status) params.set("status", query.status);
    if (query.priority) params.set("priority", query.priority);
    if (query.project_id !== undefined) params.set("project_id", String(query.project_id));
    if (query.q && query.q.trim()) params.set("q", query.q.trim());
    if (query.limit !== undefined) params.set("limit", String(query.limit));
    if (query.offset !== undefined) params.set("offset", String(query.offset));

    const qs = params.toString();
    return request<TaskListResponse>(`${API_V1}/tasks${qs ? `?${qs}` : ""}`);
  },

  createTask(payload: TaskCreate): Promise<Task> {
    return request<Task>(`${API_V1}/tasks`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateTask(taskId: number, payload: TaskUpdate): Promise<Task> {
    return request<Task>(`${API_V1}/tasks/${taskId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  deleteTask(taskId: number): Promise<void> {
    return request<void>(`${API_V1}/tasks/${taskId}`, {
      method: "DELETE",
    });
  },
};
