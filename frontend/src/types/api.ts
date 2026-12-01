export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export interface HealthResponse {
  status: string;
  app: string;
  version: string;
}

export interface Project {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectCreate {
  name: string;
  description?: string | null;
}

export interface ProjectUpdate {
  name?: string;
  description?: string | null;
}

export interface ProjectSummary {
  project_id: number;
  project_name: string;
  total_tasks: number;
  todo: number;
  in_progress: number;
  done: number;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  project_id: number | null;
  created_at: string;
  updated_at: string;
}

export interface TaskCreate {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string | null;
  project_id?: number | null;
}

export interface TaskUpdate {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string | null;
  project_id?: number | null;
}

export interface TaskListResponse {
  total: number;
  limit: number;
  offset: number;
  items: Task[];
}

export interface TaskQueryParams {
  status?: TaskStatus;
  priority?: TaskPriority;
  project_id?: number;
  q?: string;
  limit?: number;
  offset?: number;
}
