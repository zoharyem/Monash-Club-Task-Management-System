import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faPencil} from "@fortawesome/free-solid-svg-icons";
import { getUserTasks, Task } from "../api/tasksAPI";
import { useState } from "react";

type TaskStatus = "todo" | "in-progress" | "done";

interface TaskListProps {
  status: TaskStatus;
  taskData: Task[];
}

interface TaskProps {
  task: Task;
}

const listColourMap = (status: TaskStatus): { base: string; border: string; header: string } => {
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

  const getMatchingTaskStatuses = (taskData: Task[], status: TaskStatus): Task[] => {
      return taskData.filter((task) => task.task_status === status)
  }


export function KanBanList({ status, taskData }: TaskListProps) {
  if(! taskData) return <>Loading</>;
  const matchingTasks: Task[] = getMatchingTaskStatuses(taskData, status)
  const KanBanTaskComponents = getKanBanTaskComponents(matchingTasks);

  const listColour = listColourMap(status);

  return (
    <div className={`flex flex-col min-h-0 border ${listColour.base} ${listColour.border} rounded-lg w-72`}>
      <div className={`flex items-center justify-between ${listColour.header} text-gray-800 px-3 py-1`}>
        <h2 className="font-bold">
          {status + " (" + KanBanTaskComponents.length + ")"}
        </h2>
        <AddTaskButton />
      </div>
      <div className="flex-1 flex flex-col gap-3 p-3 overflow-y-auto min-h-0">
        {KanBanTaskComponents}
      </div>
    </div>
  );
}

export function TaskList({ status, taskData }: TaskListProps) {
  if(! taskData) return <>Loading</>;
  const matchingTasks: Task[] = getMatchingTaskStatuses(taskData, status)
  const listTaskComponents = getListTaskComponents(matchingTasks);
  const listColour = listColourMap(status);
  return (
    <div className={`flex flex-col min-h-0 border ${listColour.base} ${listColour.border} rounded-lg`}>
      <div className={`flex items-center justify-between ${listColour.header} text-gray-800 px-3 py-1`}>
        <h2 className="font-bold">
          {status + " (" + listTaskComponents.length + ")"}
        </h2>
        <AddTaskButton />
      </div>
      <div className="flex-1 flex flex-col gap-1 p-3 overflow-y-auto min-h-0">
        {listTaskComponents}
      </div>
    </div>
  );
}

export function KanBanTaskComponent({ task }: TaskProps) {
  return (
    <div className="w-full text-left bg-white text-blue-500 border border-black-500 rounded-md p-2 hover:bg-gray-200 hover:text-gray-500">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-xs">{task.task_name}</h3>
        <EditTaskButton />
      </div>
      <p className="text-[8px] text-gray-700">{`${task.club_name} - ${task.task_project}`}</p>
      <p className="text-[10px] text-gray-700">{task.task_desc}</p>
    </div>
  );
}

export function ListTaskComponent({ task }: TaskProps) {
  return (
    <div className="flex items-center justify-between w-full bg-white border-b border-gray-200 px-3 py-2 hover:bg-gray-100">
      {/* Left side: task info */}
      <div className="flex flex-col flex-1">
        <div className="flex items-center gap-2">
          <h3 className="font-medium text-sm text-gray-800">{task.task_name}</h3>
          <span className="text-sm text-gray-600">{`- ${task.club_name} - ${task.task_project}`}</span>
        </div>
        <p className="text-[11px] text-gray-600 truncate">{task.task_desc}</p>
      </div>

      {/* Right side: actions */}
      <EditTaskButton />
    </div>
  );
}

function getKanBanTaskComponents(filteredTasks: Task[]) {
  return filteredTasks.map((task, index) => (
    <KanBanTaskComponent key={index} task={task} />
  ));
}

function getListTaskComponents(filteredTasks: Task[]) {
  return filteredTasks.map((task, index) => (
    <ListTaskComponent key={index} task={task} />
  ));
}

function AddTaskButton() {
  const [showAddTaskPopup, setshowAddTaskPopup] = useState(false) 
  return (
    <div>
      <button onClick = {() => {

        console.log("add task button clicked"); 
        setshowAddTaskPopup(true)}} 
        className = "ml-auto text-black hover:bg-gray-300 rounded">
          <span> <FontAwesomeIcon icon = {faPlus} size = "sm"/> </span>
      </button>
    </div>
  );
}

function EditTaskButton() {
  return (
    <button onClick = {() => {console.log("edit-task button clicked"); editTask()}} className = "ml-auto text-black hover:bg-gray-300 rounded">
      <span> <FontAwesomeIcon icon = {faPencil} size = "xs"/> </span>
    </button>
  );
}


function editTask () {
  // implement
}

// function addTask(task: Task) {
//   postUserTask()
// }