import type { Project, ProjectSummary } from "../types/api";

interface ProjectSummaryBarProps {
  project: Project | null;
  summary: ProjectSummary | null;
}

export function ProjectSummaryBar({ project, summary }: ProjectSummaryBarProps) {
  if (!project) {
    return (
      <section className="card summary-card">
        <div className="summary-top">
          <div>
            <h2>All Tasks</h2>
            <p className="summary-desc">
              Viewing tasks across all projects and standalone items.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const total = summary?.total_tasks ?? 0;
  const done = summary?.done ?? 0;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <section className="card summary-card">
      <div className="summary-top">
        <div>
          <h2>{project.name}</h2>
          <p className="summary-desc">
            {project.description || "No project description provided."}
          </p>
        </div>

        {summary && (
          <div className="summary-stats">
            <span className="stat-chip">Total: {summary.total_tasks}</span>
            <span className="stat-chip">To Do: {summary.todo}</span>
            <span className="stat-chip">In Progress: {summary.in_progress}</span>
            <span className="stat-chip">Done: {summary.done} ({progress}%)</span>
          </div>
        )}
      </div>

      {summary && (
        <div className="progress-track" aria-label={`Completion ${progress}%`}>
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      )}
    </section>
  );
}
