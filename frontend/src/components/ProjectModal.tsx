import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type { Project, ProjectCreate, ProjectUpdate } from "../types/api";

interface ProjectModalProps {
  project: Project | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: ProjectCreate | ProjectUpdate) => Promise<void>;
}

export function ProjectModal({
  project,
  submitting,
  onClose,
  onSubmit,
}: ProjectModalProps) {
  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(project?.description ?? "");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    await onSubmit({
      name: trimmedName,
      description: description.trim() ? description.trim() : null,
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <h3>{project ? "Edit Project" : "New Project"}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="field">
              <label htmlFor="project-name">Name</label>
              <input
                id="project-name"
                className="input"
                required
                maxLength={100}
                placeholder="e.g. Q1 Platform Launch"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            </div>

            <div className="field">
              <label htmlFor="project-desc">Description</label>
              <textarea
                id="project-desc"
                className="textarea"
                rows={3}
                maxLength={1000}
                placeholder="Optional project scope or notes"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !name.trim()}
            >
              {submitting ? "Saving..." : project ? "Save Changes" : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
