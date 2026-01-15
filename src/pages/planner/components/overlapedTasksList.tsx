import { GanttTask } from "../models/PlannerModel";

interface TaskManagementCardProps {
  tasks: GanttTask[];
  formatDate: any;
  taskTitle?: string;
  taskType?: string;
  totalDuration?: string;
}

const TaskManagementCard = ({
  tasks,
  taskTitle,
  taskType,
  totalDuration,
  formatDate,
}: TaskManagementCardProps) => {
  const chipClass = taskType === "VENDOR" ? "vendor-chip" : "inhouse-chip";

  return (
    <div className="overlap-task-card">
      <div className="task-card__header">
        <h2 className="task-card__title">{taskTitle}</h2>
        <div className="task-card__title-container">
          <span className={`chip ${chipClass} text-ellipsis`}>
            {taskType?.toLowerCase() === "VENDOR"?.toLowerCase()
              ? "Vendor"
              : "In-House"}
          </span>

          <span className="task-card__task-count">{tasks.length} Tasks</span>
        </div>
      </div>

      <div className="task-card__scroll-container">
        <div className="task-card__task-list">
          {tasks.map((task, index) => (
            <div key={task.id || index} className="task-chip">
              <div className="task-chip__header">
                <h3 className="task-chip__name">{task.frequency}</h3>
                <span
                  className={`status-badge status_${task.status?.toLowerCase()}`}
                >
                  {task.status}
                </span>
              </div>
              <div className="task-chip__date-container">
                <svg className="task-chip__calendar-icon" viewBox="0 0 24 24">
                  <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" />
                </svg>
                <span>{formatDate(task.start_date)}</span>
                <span className="task-chip__dash">-</span>
                <svg className="task-chip__calendar-icon" viewBox="0 0 24 24">
                  <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" />
                </svg>
                <span>{formatDate(task.end_date)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="task-card__footer">
        <div className="task-card__duration-container">
          <svg className="task-card__clock-icon" viewBox="0 0 24 24">
            <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z" />
          </svg>
          <span className="task-card__duration-label">Duration:</span>
          <span>{totalDuration}</span>
        </div>
      </div>
    </div>
  );
};

export default TaskManagementCard;
