import { FolderKanban, Layers, Pencil, Plus, Trash2 } from "lucide-react";
import type { Project } from "../types/api";

interface ProjectSidebarProps {
  projects: Project[];
  selectedProjectId: number | null;
  onSelectProject: (projectId: number | null) => void;
  onCreateProject: () => void;
  onEditProject: (project: Project) => void;
  onDeleteProject: (project: Project) => void;
}

export function ProjectSidebar({
  projects,
  selectedProjectId,
  onSelectProject,
  onCreateProject,
  onEditProject,
  onDeleteProject,
}: ProjectSidebarProps) {
  return (
    <aside className="sidebar" aria-label="Projects">
      <div className="sidebar-header">
        <h2 className="sidebar-title">Projects</h2>
        <button
          type="button"
          className="icon-btn"
          title="New project"
          onClick={onCreateProject}
        >
          <Plus size={16} />
        </button>
      </div>

      <div className="project-list">
        <div
          className={`project-item ${selectedProjectId === null ? "active" : ""}`}
        >
          <button
            type="button"
            className="project-item-main"
            onClick={() => onSelectProject(null)}
          >
            <Layers size={16} />
            <span className="project-name">All Tasks</span>
          </button>
        </div>

        {projects.map((project) => {
          const isActive = selectedProjectId === project.id;
          return (
            <div
              key={project.id}
              className={`project-item ${isActive ? "active" : ""}`}
            >
              <button
                type="button"
                className="project-item-main"
                onClick={() => onSelectProject(project.id)}
                title={project.description ?? project.name}
              >
                <FolderKanban size={16} />
                <span className="project-name">{project.name}</span>
              </button>

              <div className="project-actions">
                <button
                  type="button"
                  className="icon-btn"
                  title="Edit project"
                  onClick={() => onEditProject(project)}
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  className="icon-btn danger"
                  title="Delete project"
                  onClick={() => onDeleteProject(project)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}

        {projects.length === 0 && (
          <p className="summary-desc" style={{ padding: "8px 10px" }}>
            No projects yet. Click + to create one.
          </p>
        )}
      </div>
    </aside>
  );
}
