import { Calendar, Pencil, Trash2 } from "lucide-react";
import type { Project, Task, TaskStatus } from "../types/api";

interface TaskListProps {
  tasks: Task[];
  total: number;
  limit: number;
  offset: number;
  projectsById: Map<number, Project>;
  loading: boolean;
  onStatusChange: (task: Task, nextStatus: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onPageChange: (nextOffset: number) => void;
}

const PRIORITY_LABELS: Record<Task["priority"], string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export function TaskList({
  tasks,
  total,
  limit,
  offset,
  projectsById,
  loading,
  onStatusChange,
  onEditTask,
  onDeleteTask,
  onPageChange,
}: TaskListProps) {
  if (loading && tasks.length === 0) {
    return (
      <section className="card empty-state">
        <p>Loading tasks...</p>
      </section>
    );
  }

  if (tasks.length === 0) {
    return (
      <section className="card empty-state">
        <h3>No tasks found</h3>
        <p>Create a new task or adjust your search and filter criteria.</p>
      </section>
    );
  }

  const start = offset + 1;
  const end = Math.min(offset + tasks.length, total);

  return (
    <section className="card">
      <div className="task-list">
        {tasks.map((task) => {
          const project = task.project_id ? projectsById.get(task.project_id) : undefined;
          return (
            <div key={task.id} className="task-row">
              <div className="task-main">
                <div className="task-title-line">
                  <span className={`task-title ${task.status === "done" ? "done" : ""}`}>
                    {task.title}
                  </span>
                </div>

                {task.description && <p className="task-desc">{task.description}</p>}

                <div className="task-meta">
                  <span className={`badge badge-priority-${task.priority}`}>
                    {PRIORITY_LABELS[task.priority]}
                  </span>

                  {project && <span className="badge badge-project">{project.name}</span>}

                  {task.due_date && (
                    <span className="badge badge-date">
                      <Calendar size={12} />
                      {task.due_date}
                    </span>
                  )}
                </div>
              </div>

              <div className="task-controls">
                <select
                  className="status-select"
                  aria-label={`Status for ${task.title}`}
                  value={task.status}
                  onChange={(e) => onStatusChange(task, e.target.value as TaskStatus)}
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>

                <button
                  type="button"
                  className="icon-btn"
                  title="Edit task"
                  onClick={() => onEditTask(task)}
                >
                  <Pencil size={15} />
                </button>

                <button
                  type="button"
                  className="icon-btn danger"
                  title="Delete task"
                  onClick={() => onDeleteTask(task)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="pagination">
        <span>
          Showing {start}–{end} of {total} tasks
        </span>

        <div className="pagination-btns">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={offset === 0}
            onClick={() => onPageChange(Math.max(0, offset - limit))}
          >
            Previous
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={offset + limit >= total}
            onClick={() => onPageChange(offset + limit)}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
