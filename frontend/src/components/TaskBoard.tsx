import { Calendar, Pencil, Trash2 } from "lucide-react";
import type { Project, Task, TaskStatus } from "../types/api";

interface TaskBoardProps {
  tasks: Task[];
  projectsById: Map<number, Project>;
  onStatusChange: (task: Task, nextStatus: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
}

const COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: "todo", label: "To Do" },
  { status: "in_progress", label: "In Progress" },
  { status: "done", label: "Done" },
];

export function TaskBoard({
  tasks,
  projectsById,
  onStatusChange,
  onEditTask,
  onDeleteTask,
}: TaskBoardProps) {
  return (
    <section className="board-grid" aria-label="Task board">
      {COLUMNS.map((col) => {
        const columnTasks = tasks.filter((t) => t.status === col.status);
        return (
          <div key={col.status} className="board-column">
            <div className="board-col-header">
              <span>{col.label}</span>
              <span className={`badge badge-status-${col.status}`}>
                {columnTasks.length}
              </span>
            </div>

            {columnTasks.map((task) => {
              const project = task.project_id
                ? projectsById.get(task.project_id)
                : undefined;
              return (
                <article key={task.id} className="board-card">
                  <div className="task-title-line">
                    <span className={`task-title ${task.status === "done" ? "done" : ""}`}>
                      {task.title}
                    </span>
                  </div>

                  {task.description && <p className="task-desc">{task.description}</p>}

                  <div className="task-meta">
                    <span className={`badge badge-priority-${task.priority}`}>
                      {task.priority}
                    </span>
                    {project && <span className="badge badge-project">{project.name}</span>}
                    {task.due_date && (
                      <span className="badge badge-date">
                        <Calendar size={12} />
                        {task.due_date}
                      </span>
                    )}
                  </div>

                  <div className="board-card-footer">
                    <select
                      className="status-select"
                      aria-label={`Move ${task.title}`}
                      value={task.status}
                      onChange={(e) => onStatusChange(task, e.target.value as TaskStatus)}
                    >
                      <option value="todo">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="done">Done</option>
                    </select>

                    <div>
                      <button
                        type="button"
                        className="icon-btn"
                        title="Edit task"
                        onClick={() => onEditTask(task)}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        title="Delete task"
                        onClick={() => onDeleteTask(task)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {columnTasks.length === 0 && (
              <p className="summary-desc" style={{ padding: "8px 4px" }}>
                No tasks in {col.label}.
              </p>
            )}
          </div>
        );
      })}
    </section>
  );
}
