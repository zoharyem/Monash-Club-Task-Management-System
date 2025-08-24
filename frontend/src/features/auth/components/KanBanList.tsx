import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faPencil} from "@fortawesome/free-solid-svg-icons";
import { getUserTasks, Task } from "../api/tasksAPI";
import { useState } from "react";

type TaskStatus = "todo" | "in-progress" | "done";

interface KanBanListProps {
  status: TaskStatus;
  taskData: Task[];
}

interface KanBanTaskProps {
  task: Task;
}

export function KanBanList({ status, taskData }: KanBanListProps) {
  if(! taskData) return <>Loading</>;
  const matchingTasks = taskData.filter((task) => task.task_status === status);
  const KanBanTaskComponents = getKanBanTaskComponents(matchingTasks);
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
          <h2 className=" font-bold">{status + " (" + KanBanTaskComponents.length + ")"}</h2>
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
    <div className="w-full text-left bg-white text-blue-500 border border-black-500 rounded-md p-2 hover:bg-gray-200 hover:text-gray-500">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">{task.task_name}</h3>
        <EditTaskButton />
      </div>
      <p className="text-[10px] text-gray-700">{`${task.club_name} - ${task.task_project}`}</p>
      <p className="text-xs text-gray-700">{task.task_desc}</p>
    </div>
  );
}

function getKanBanTaskComponents(filteredTasks: Task[]) {
  return filteredTasks.map((task, index) => (
    <KanBanTaskComponent key={index} task={task} />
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

      {/* {showAddTaskPopup && (
        <AddTaskPopup
          onClose={() => (setshowAddTaskPopup(false))}
          onSubmit = {addTask}>
        </AddTaskPopup>
      )} */}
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