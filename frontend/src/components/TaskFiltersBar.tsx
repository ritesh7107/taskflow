import { Columns3, List, Plus, Search } from "lucide-react";
import type { TaskPriority, TaskStatus } from "../types/api";

export type ViewMode = "list" | "board";

interface TaskFiltersBarProps {
  searchQuery: string;
  statusFilter: TaskStatus | "all";
  priorityFilter: TaskPriority | "all";
  viewMode: ViewMode;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: TaskStatus | "all") => void;
  onPriorityChange: (value: TaskPriority | "all") => void;
  onViewModeChange: (mode: ViewMode) => void;
  onCreateTask: () => void;
}

export function TaskFiltersBar({
  searchQuery,
  statusFilter,
  priorityFilter,
  viewMode,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onViewModeChange,
  onCreateTask,
}: TaskFiltersBarProps) {
  return (
    <section className="card toolbar">
      <div className="toolbar-filters">
        <div className="search-box">
          <Search size={15} className="search-icon" />
          <input
            type="search"
            className="input"
            placeholder="Search tasks by title or description..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <select
          className="select compact"
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value as TaskStatus | "all")}
        >
          <option value="all">All statuses</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        <select
          className="select compact"
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) => onPriorityChange(e.target.value as TaskPriority | "all")}
        >
          <option value="all">All priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      <div className="toolbar-actions">
        <div className="segmented" role="group" aria-label="View mode">
          <button
            type="button"
            className={viewMode === "list" ? "active" : ""}
            onClick={() => onViewModeChange("list")}
          >
            <List size={14} />
            List
          </button>
          <button
            type="button"
            className={viewMode === "board" ? "active" : ""}
            onClick={() => onViewModeChange("board")}
          >
            <Columns3 size={14} />
            Board
          </button>
        </div>

        <button type="button" className="btn btn-primary" onClick={onCreateTask}>
          <Plus size={16} />
          New Task
        </button>
      </div>
    </section>
  );
}
