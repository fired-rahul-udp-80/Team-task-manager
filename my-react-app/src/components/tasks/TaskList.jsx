import TaskCard from "./TaskCard";

const TaskList = ({ tasks, onStatusUpdate, onDeleteTask, userRole }) => {
  return (
    <div className="grid gap-4">
      {tasks.map((task) => (
        <TaskCard key={task._id} task={task} onStatusUpdate={onStatusUpdate} onDeleteTask={onDeleteTask} userRole={userRole} />
      ))}
    </div>
  );
};

export default TaskList;
