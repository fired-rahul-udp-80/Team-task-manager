import React from "react";
import Card from "../common/Card";
import Button from "../common/Button";

const statusLabels = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  DONE: "Done",
};

const TaskCard = React.memo(({ task, onStatusUpdate, onDeleteTask, userRole }) => {
  const nextStatusMap = {
    TODO: "IN_PROGRESS",
    IN_PROGRESS: "DONE",
    DONE: "DONE",
  };

  const nextStatus = nextStatusMap[task.status] || "TODO";
  const canAdvance = task.status !== "DONE";

  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-950">{task.title}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <p className="text-sm text-slate-500">{task.project?.name || "No project"}</p>
            {task.assignedTo ? (
              <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                Assigned to: {task.assignedTo.name}
              </span>
            ) : (
              <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                Not Assigned
              </span>
            )}
          </div>
          <p className="mt-2 text-sm text-slate-600">{statusLabels[task.status] || task.status}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          {task.dueDate && (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700">
              Due {new Date(task.dueDate).toLocaleDateString()}
            </span>
          )}
          <div className="flex items-center gap-2">
            {userRole === "ADMIN" && (
              <button
                onClick={() => onDeleteTask(task._id)}
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-100"
              >
                Delete
              </button>
            )}
            <Button
              type={canAdvance ? "primary" : "secondary"}
              onClick={() => onStatusUpdate(task._id, nextStatus)}
              disabled={!canAdvance}
            >
              {canAdvance ? `Move to ${statusLabels[nextStatus]}` : "Done"}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
});

export default TaskCard;
