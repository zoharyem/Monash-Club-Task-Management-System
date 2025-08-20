import { api } from "@/shared/lib/api"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faPencil} from "@fortawesome/free-solid-svg-icons";
import { getUserTasks } from "../api/tasksAPI";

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

export async function KanBanList({ status }: KanBanListProps) {
  const KanBanTaskComponents = await getKanBanTaskComponents(status);
  const listColourMap = (): { base: string; border: string; header: string } => {
    switch (status) {
      case "todo":
        return { base: "bg-blue-100", border: "border-blue-300", header: "bg-blue-300" };
      case "in-progress":
        return { base: "bg-yellow-100", border: "border-yellow-300", header: "bg-yellow-300" };
      case "done":
        return { base: "bg-green-100", border: "border-green-300", header: "bg-green-300" };
      default:
        return { base: "bg-gray-100", border: "border-gray-300", header: "bg-gray-300" };
    }
  };

  const listColour = listColourMap();

  return (
    <div className={`flex flex-col min-h-0 border ${listColour.base} ${listColour.border} rounded-lg w-72 overflow-hidden`}>
      <div className={`flex items-center ${listColour.header} text-gray-800 px-3 py-1`}>
          <h2 className="text-lg font-bold">{status + " (" + KanBanTaskComponents.length + ")"}</h2>
          <AddTaskButton/>
      </div>
      <div className="flex-1 flex flex-col gap-3 p-3 overflow-y-auto min-h-0"> 
        {KanBanTaskComponents}
      </div>
    </div>
  );
}

export function KanBanTaskComponent({ task }: KanBanTaskProps) {
  return (
    <div className="w-full text-left bg-white border border-black-500 rounded-md p-2 hover:bg-gray-200 hover:text-gray-500">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">{task.taskName}</h3>
        <EditTaskButton />
      </div>
      <p className="text-xs text-gray-700">{task.details}</p>
    </div>
  );
}

async function getKanBanTaskComponents() {
  const res = (await getTasks());
  return res.map((task, index) => (
    <KanBanTaskComponent key={index} task={task} />
  ));
}

function AddTaskButton() {
  return (
    <button onClick = {() => {console.log("add task button clicked"); addTask()}} className = "ml-auto text-black hover:bg-gray-300 rounded">
      <span> <FontAwesomeIcon icon = {faPlus} size = "sm"/> </span>
    </button>
  );
}

function EditTaskButton() {
  return (
    <button onClick = {() => {console.log("edit-task button clicked"); editTask()}} className = "ml-auto text-black hover:bg-gray-300 rounded">
      <span> <FontAwesomeIcon icon = {faPencil} size = "xs"/> </span>
    </button>
  );
}

function addTask () {
  // implement
}

function editTask () {
  // implement
}


// Sample Data
const sampleTaskData: Task[] = [
  // { taskName: "Task A", details: "do task A", status: "todo" },
  // { taskName: "Task B", details: "do task B", status: "todo" },
  // { taskName: "Task C", details: "do task C", status: "todo" },
  // { taskName: "Task D", details: "do task D", status: "todo" },
  // { taskName: "Task E", details: "do task E", status: "todo" },
  // { taskName: "Task F", details: "do task F", status: "todo" },
  // { taskName: "Task G", details: "do task G", status: "todo" },

  // { taskName: "Task A", details: "do task A", status: "in-progress" },
  // { taskName: "Task B", details: "do task B", status: "in-progress" },

  // { taskName: "Task A", details: "do task A", status: "done" },
  // { taskName: "Task B", details: "do task B", status: "done" },
  // { taskName: "Task C", details: "do task C", status: "done" },
  // { taskName: "Task D", details: "do task D", status: "done" },
];

// sample get function
async function getTasks(taskStatus: TaskStatus): Promise<Task[]> {
  const user = {name: "eenow_1"} // comes from getUser 
  const response = await getUserTasks(user);
  // console.log(response);
  const taskData: Task[] = response;
  return taskData.filter((task) => task.status === taskStatus);
}

