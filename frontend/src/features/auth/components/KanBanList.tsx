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


// function AddTaskPopup({ onClose, onSubmit}: 
//   {onClose: () => void, onSubmit: (task: Task) => void}) {
//   const [title, setTitle] = useState("");
//   const [description, setDescription] = useState("");
//   const [dueDate, setDueDate] = useState("");

//   const handleSubmit = () => {
//     // Gather input values
//     const taskData = { title, description, dueDate };
//     onSubmit(taskData); // pass it back to parent
//     onClose(); // close the modal
//   };

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
//       <div className="bg-white p-6 rounded shadow-md w-96">
//         <h2 className="text-lg font-bold mb-4">Add Task</h2>

//         <div className="mb-3">
//           <label className="block font-medium mb-1">Title</label>
//           <input
//             type="text"
//             value={title}
//             onChange={(e) => setTitle(e.target.value)}
//             className="border rounded w-full p-2"
//           />
//         </div>

//         <div className="mb-3">
//           <label className="block font-medium mb-1">Description</label>
//           <textarea
//             value={description}
//             onChange={(e) => setDescription(e.target.value)}
//             className="border rounded w-full p-2"
//           />
//         </div>

//         <div className="mb-3">
//           <label className="block font-medium mb-1">Due Date</label>
//           <input
//             type="date"
//             value={dueDate}
//             onChange={(e) => setDueDate(e.target.value)}
//             className="border rounded w-full p-2"
//           />
//         </div>

//         <div className="flex justify-end gap-2">
//           <button
//             onClick={onClose}
//             className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
//           >
//             Cancel
//           </button>
//           <button
//             onClick={handleSubmit}
//             className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
//           >
//             Add
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }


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


