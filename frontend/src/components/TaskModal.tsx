import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type {
  Project,
  Task,
  TaskCreate,
  TaskPriority,
  TaskStatus,
  TaskUpdate,
} from "../types/api";

interface TaskModalProps {
  task: Task | null;
  projects: Project[];
  defaultProjectId: number | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: TaskCreate | TaskUpdate) => Promise<void>;
}

export function TaskModal({
  task,
  projects,
  defaultProjectId,
  submitting,
  onClose,
  onSubmit,
}: TaskModalProps) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? "todo");
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? "medium");
  const [dueDate, setDueDate] = useState(task?.due_date ?? "");
  const [projectId, setProjectId] = useState<string>(
    task?.project_id !== undefined && task?.project_id !== null
      ? String(task.project_id)
      : defaultProjectId !== null
        ? String(defaultProjectId)
        : ""
  );

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    await onSubmit({
      title: trimmedTitle,
      description: description.trim() ? description.trim() : null,
      status,
      priority,
      due_date: dueDate ? dueDate : null,
      project_id: projectId ? Number(projectId) : null,
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <h3>{task ? "Edit Task" : "New Task"}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="field">
              <label htmlFor="task-title">Title</label>
              <input
                id="task-title"
                className="input"
                required
                maxLength={150}
                placeholder="e.g. Implement OAuth callback"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
              />
            </div>

            <div className="field">
              <label htmlFor="task-desc">Description</label>
              <textarea
                id="task-desc"
                className="textarea"
                rows={3}
                maxLength={2000}
                placeholder="Optional implementation details"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="form-grid">
              <div className="field">
                <label htmlFor="task-status">Status</label>
                <select
                  id="task-status"
                  className="select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>

              <div className="field">
                <label htmlFor="task-priority">Priority</label>
                <select
                  id="task-priority"
                  className="select"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div className="form-grid">
              <div className="field">
                <label htmlFor="task-project">Project</label>
                <select
                  id="task-project"
                  className="select"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                >
                  <option value="">No project</option>
                  {projects.map((p) => (
                    <option key={p.id} value={String(p.id)}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="task-due">Due Date</label>
                <input
                  id="task-due"
                  type="date"
                  className="input"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !title.trim()}
            >
              {submitting ? "Saving..." : task ? "Save Changes" : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
