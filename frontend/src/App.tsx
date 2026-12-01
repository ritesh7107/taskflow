import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckSquare, X } from "lucide-react";
import { apiClient, ApiError } from "./api/client";
import { ProjectModal } from "./components/ProjectModal";
import { ProjectSidebar } from "./components/ProjectSidebar";
import { ProjectSummaryBar } from "./components/ProjectSummaryBar";
import { TaskBoard } from "./components/TaskBoard";
import { TaskFiltersBar, type ViewMode } from "./components/TaskFiltersBar";
import { TaskList } from "./components/TaskList";
import { TaskModal } from "./components/TaskModal";
import type {
  HealthResponse,
  Project,
  ProjectCreate,
  ProjectSummary,
  ProjectUpdate,
  Task,
  TaskCreate,
  TaskPriority,
  TaskStatus,
  TaskUpdate,
} from "./types/api";

const PAGE_LIMIT = 20;

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    return err.message;
  }
  if (err instanceof Error) {
    return err.message;
  }
  return "An unexpected error occurred.";
}

export function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [summary, setSummary] = useState<ProjectSummary | null>(null);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [totalTasks, setTotalTasks] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loadingTasks, setLoadingTasks] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">("all");
  const [viewMode, setViewMode] = useState<ViewMode>("list");

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [projectModalState, setProjectModalState] = useState<{
    open: boolean;
    project: Project | null;
  }>({ open: false, project: null });

  const [taskModalState, setTaskModalState] = useState<{
    open: boolean;
    task: Task | null;
  }>({ open: false, task: null });

  const projectsById = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects]
  );

  const selectedProject =
    selectedProjectId !== null ? projectsById.get(selectedProjectId) ?? null : null;

  const loadHealth = useCallback(async () => {
    try {
      const data = await apiClient.fetchHealth();
      setHealth(data);
    } catch {
      setHealth(null);
    }
  }, []);

  const loadProjects = useCallback(async () => {
    try {
      const data = await apiClient.listProjects(100, 0);
      setProjects(data);
    } catch (err) {
      setError(formatError(err));
    }
  }, []);

  const loadSummary = useCallback(async (projectId: number | null) => {
    if (projectId === null) {
      setSummary(null);
      return;
    }
    try {
      const data = await apiClient.getProjectSummary(projectId);
      setSummary(data);
    } catch (err) {
      setSummary(null);
      setError(formatError(err));
    }
  }, []);

  const loadTasks = useCallback(async () => {
    setLoadingTasks(true);
    try {
      const data = await apiClient.listTasks({
        project_id: selectedProjectId ?? undefined,
        status: statusFilter === "all" ? undefined : statusFilter,
        priority: priorityFilter === "all" ? undefined : priorityFilter,
        q: searchQuery || undefined,
        limit: viewMode === "board" ? 100 : PAGE_LIMIT,
        offset: viewMode === "board" ? 0 : offset,
      });
      setTasks(data.items);
      setTotalTasks(data.total);
    } catch (err) {
      setError(formatError(err));
    } finally {
      setLoadingTasks(false);
    }
  }, [offset, priorityFilter, searchQuery, selectedProjectId, statusFilter, viewMode]);

  useEffect(() => {
    void loadHealth();
    void loadProjects();
  }, [loadHealth, loadProjects]);

  useEffect(() => {
    void loadSummary(selectedProjectId);
  }, [loadSummary, selectedProjectId]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const refreshAll = async () => {
    await Promise.all([
      loadProjects(),
      loadSummary(selectedProjectId),
      loadTasks(),
    ]);
  };

  const handleSelectProject = (projectId: number | null) => {
    setSelectedProjectId(projectId);
    setOffset(0);
  };

  const handleSaveProject = async (payload: ProjectCreate | ProjectUpdate) => {
    setSubmitting(true);
    setError(null);
    try {
      if (projectModalState.project) {
        await apiClient.updateProject(projectModalState.project.id, payload);
      } else {
        const created = await apiClient.createProject(payload as ProjectCreate);
        setSelectedProjectId(created.id);
        setOffset(0);
      }
      setProjectModalState({ open: false, project: null });
      await refreshAll();
    } catch (err) {
      setError(formatError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProject = async (project: Project) => {
    const confirmed = window.confirm(
      `Delete project "${project.name}"? All tasks assigned to this project will also be deleted.`
    );
    if (!confirmed) return;

    setError(null);
    try {
      await apiClient.deleteProject(project.id);
      if (selectedProjectId === project.id) {
        setSelectedProjectId(null);
      }
      await refreshAll();
    } catch (err) {
      setError(formatError(err));
    }
  };

  const handleSaveTask = async (payload: TaskCreate | TaskUpdate) => {
    setSubmitting(true);
    setError(null);
    try {
      if (taskModalState.task) {
        await apiClient.updateTask(taskModalState.task.id, payload);
      } else {
        await apiClient.createTask(payload as TaskCreate);
      }
      setTaskModalState({ open: false, task: null });
      await Promise.all([loadSummary(selectedProjectId), loadTasks()]);
    } catch (err) {
      setError(formatError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (task: Task, nextStatus: TaskStatus) => {
    setError(null);
    try {
      await apiClient.updateTask(task.id, { status: nextStatus });
      await Promise.all([loadSummary(selectedProjectId), loadTasks()]);
    } catch (err) {
      setError(formatError(err));
    }
  };

  const handleDeleteTask = async (task: Task) => {
    const confirmed = window.confirm(`Delete task "${task.title}"?`);
    if (!confirmed) return;

    setError(null);
    try {
      await apiClient.deleteTask(task.id);
      await Promise.all([loadSummary(selectedProjectId), loadTasks()]);
    } catch (err) {
      setError(formatError(err));
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-badge">
            <CheckSquare size={18} />
          </span>
          <span>{health?.app ?? "TaskFlow"}</span>
          {health?.version && <span className="brand-version">v{health.version}</span>}
        </div>

        <div className={`health-pill ${health ? "online" : "offline"}`}>
          <span className="health-dot" />
          <span>{health ? "API Connected" : "API Offline"}</span>
        </div>
      </header>

      <div className="workspace">
        <ProjectSidebar
          projects={projects}
          selectedProjectId={selectedProjectId}
          onSelectProject={handleSelectProject}
          onCreateProject={() => setProjectModalState({ open: true, project: null })}
          onEditProject={(project) => setProjectModalState({ open: true, project })}
          onDeleteProject={handleDeleteProject}
        />

        <main className="main-content">
          {error && (
            <div className="error-banner" role="alert">
              <span>{error}</span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setError(null)}
                aria-label="Dismiss error"
              >
                <X size={16} />
              </button>
            </div>
          )}

          <ProjectSummaryBar project={selectedProject} summary={summary} />

          <TaskFiltersBar
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            priorityFilter={priorityFilter}
            viewMode={viewMode}
            onSearchChange={(q) => {
              setSearchQuery(q);
              setOffset(0);
            }}
            onStatusChange={(s) => {
              setStatusFilter(s);
              setOffset(0);
            }}
            onPriorityChange={(p) => {
              setPriorityFilter(p);
              setOffset(0);
            }}
            onViewModeChange={(mode) => {
              setViewMode(mode);
              setOffset(0);
            }}
            onCreateTask={() => setTaskModalState({ open: true, task: null })}
          />

          {viewMode === "list" ? (
            <TaskList
              tasks={tasks}
              total={totalTasks}
              limit={PAGE_LIMIT}
              offset={offset}
              projectsById={projectsById}
              loading={loadingTasks}
              onStatusChange={handleQuickStatusChange}
              onEditTask={(task) => setTaskModalState({ open: true, task })}
              onDeleteTask={handleDeleteTask}
              onPageChange={setOffset}
            />
          ) : (
            <TaskBoard
              tasks={tasks}
              projectsById={projectsById}
              onStatusChange={handleQuickStatusChange}
              onEditTask={(task) => setTaskModalState({ open: true, task })}
              onDeleteTask={handleDeleteTask}
            />
          )}
        </main>
      </div>

      {projectModalState.open && (
        <ProjectModal
          project={projectModalState.project}
          submitting={submitting}
          onClose={() => setProjectModalState({ open: false, project: null })}
          onSubmit={handleSaveProject}
        />
      )}

      {taskModalState.open && (
        <TaskModal
          task={taskModalState.task}
          projects={projects}
          defaultProjectId={selectedProjectId}
          submitting={submitting}
          onClose={() => setTaskModalState({ open: false, task: null })}
          onSubmit={handleSaveTask}
        />
      )}
    </div>
  );
}

export default App;
