type TaskStatus = "todo" | "in-progress" | "done";

interface KanBanListProps {
  status: TaskStatus;
}

interface Task {
  taskName: string;
  details: string;
  status: TaskStatus;
}

interface KanBanTaskProps {
  task: Task;
}

export function KanBanList({ status }: KanBanListProps) {
  const KanBanTaskComponents = getKanBanTaskComponents(status);
  return (
    <div className="bg-blue-100 border border-blue-300 rounded-lg w-64 flex flex-col">
      <div className="bg-blue-300 text-gray-800 font-bold text-lg px-3 py-2 rounded-t-lg">
          <h2 className="text-lg font-bold mb-3 capitalize">{status + " (" + KanBanTaskComponents.length + ")"}</h2>
      </div>
      <div className="flex flex-col gap-3 p-3">
        {KanBanTaskComponents}
      </div>
    </div>
  );
}

export function KanBanTaskComponent({ task }: KanBanTaskProps) {
  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-md p-2">
      <h3 className="font-semibold text-sm">{task.taskName}</h3>
      <p className="text-xs text-gray-700">{task.details}</p>
    </div>
  );
}

function getKanBanTaskComponents(taskStatus: TaskStatus) {
  return getTasks(taskStatus).map((task, index) => (
    <KanBanTaskComponent key={index} task={task} />
  ));
}

// Sample Data
const sampleTaskData: Task[] = [
  { taskName: "Task A", details: "do task a", status: "todo" },
  { taskName: "Task B", details: "do task B", status: "todo" },
  { taskName: "Task C", details: "do task C", status: "todo" },
];

function getTasks(taskStatus: TaskStatus): Task[] {
  return sampleTaskData.filter((task) => task.status === taskStatus);
}