type TaskStatus = "todo" | "in-progress" | "done";

interface KanBanListProps {
  listTitle: string;
  status: TaskStatus
}

interface Task {
    taskName: string
    details: string
    status: TaskStatus
    // TODO add task attributes
}

interface KanBanTaskProps { 
  task: Task;
}

export function KanBanList({ listTitle, status }: KanBanListProps) {
  return (
    <div className="bg-gray-100 min-h-screen min-w-screen">
      <h2>{listTitle}</h2>
      {getKanBanTaskComponents(status)}
    </div>
  );
}

// the kanban task comonent
  export function KanBanTaskComponent({task}: KanBanTaskProps) {
    return (
      <div className="bg-yellow-100 border border-yellow-300 rounded-md p-2 inline-block">
        <h3>{task.taskName}</h3>
        <p>{task.details}</p>
      </div>
    );
  }

// a funtion which generates kanban tasks for a patricular list of stakss of status "taskstatus"
function getKanBanTaskComponents(taskStatus: TaskStatus) {
  return getTasks(taskStatus).map((task, index) => (<KanBanTaskComponent key={index} task={task} />))};

//Sample Data
const sampleTaskData: Task[] = [
    {taskName: "Task A", details: "do task a", status: "todo"},
    {taskName: "Task B", details: "do task B", status: "todo"},
    {taskName: "Task C", details: "do task C", status: "todo"}
]

// sample function for getting tasks:
function getTasks(taskStatus: TaskStatus): Task[] {
  return sampleTaskData;
}