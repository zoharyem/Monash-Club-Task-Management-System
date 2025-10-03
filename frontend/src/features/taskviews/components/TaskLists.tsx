import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEllipsisVertical, faPlus, faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { Task, TaskStatus, taskStatuses, User } from "../../auth/types";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { patchTask } from "../api/tasksAPI";
import { useAuthCtx } from "../../auth/AuthProvider";
import { addRecentTask } from "../../../shared/lib/recentTasks";

interface TaskListProps {
  status: TaskStatus;
  taskData: Task[];
  onRefresh?: () => void;
}

interface TaskProps {
  task: Task;
  onRefresh?: () => void;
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


export function KanBanList({ status, taskData, onRefresh }: TaskListProps) {
  if (!taskData) return <>Loading</>;
  const matchingTasks: Task[] = getMatchingTaskStatuses(taskData, status)
  console.log(`MATCHING TASKS: ${matchingTasks}`)
  const KanBanTaskComponents = getKanBanTaskComponents(matchingTasks, onRefresh);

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

export function TaskList({ status, taskData, onRefresh }: TaskListProps) {
  if (!taskData) return <>Loading</>;
  const matchingTasks: Task[] = getMatchingTaskStatuses(taskData, status)
  const listTaskComponents = getListTaskComponents(matchingTasks, onRefresh);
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

export function KanBanTaskComponent({ task, onRefresh }: TaskProps) {
  return (
    <div
      className="w-full text-left bg-white text-blue-500 border border-black-500 rounded-md p-2 cursor-pointer hover:bg-gray-50"
      data-task-id={task.id}
      onClick={() => addRecentTask(task as any, 'viewed')}
    >
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-xs">{task.task_name}</h3>
        <InspectTaskButton task={task} onRefresh={onRefresh} />
      </div>
      <p className="text-[8px] text-gray-700">{`${task.club_name} - ${task.task_project}`}</p>
      <p className="text-[10px] text-gray-700">{task.task_desc}</p>
    </div>
  );
}

export function ListTaskComponent({ task, onRefresh }: TaskProps) {
  return (
    <div
      className="flex items-center justify-between w-full bg-white text-blue-500 border-b border border-black-500 rounded-md p-2 cursor-pointer hover:bg-gray-50"
      data-task-id={task.id}
      onClick={() => addRecentTask(task as any, 'viewed')}
    >
      {/* Left side: task info */}
      <div className="flex flex-col flex-1">
        <div className="flex items-center gap-2">
          <h3 className="font-medium text-sm text-gray-800">{task.task_name}</h3>
          <span className="text-sm text-gray-600">{`- ${task.club_name} - ${task.task_project}`}</span>
        </div>
        <p className="text-[11px] text-gray-600 truncate">{task.task_desc}</p>
      </div>

      {/* Right side: actions */}
      <InspectTaskButton task={task} onRefresh={onRefresh} />
    </div>
  );
}

function getKanBanTaskComponents(filteredTasks: Task[], onRefresh?: () => void) {
  return filteredTasks.map((task, index) => (
    <KanBanTaskComponent key={index} task={task} onRefresh={onRefresh} />
  ));
}

function getListTaskComponents(filteredTasks: Task[], onRefresh?: () => void) {
  return filteredTasks.map((task, index) => (
    <ListTaskComponent key={index} task={task} onRefresh={onRefresh} />
  ));
}

export function AddTaskButton() {
  const [showAddTaskPopup, setshowAddTaskPopup] = useState(false)
  return (
    <div>
      <button onClick={() => {

        console.log("add task button clicked");
        setshowAddTaskPopup(true)
      }}
        className="ml-auto text-black hover:bg-gray-300 rounded">
        <span> <FontAwesomeIcon icon={faPlus} size="sm" /> </span>
      </button>
    </div>
  );
}

interface InspectTaskPopupProps {
  task: Task;
  onClose: () => void;
  onStatusChange: (newStatus: TaskStatus) => void;
}


function InspectTaskButton({ task, onRefresh }: { task: Task; onRefresh?: () => void }) {
  const [showPopup, setShowPopup] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(task.task_status);
  const user = useAuthCtx().user;

  return (
    <>
      <button
        onClick={() => setShowPopup(true)}
        className="ml-auto text-black hover:bg-gray-300 rounded p-1"
        data-inspect-button
      >
        <FontAwesomeIcon icon={faEllipsisVertical} size="xs" />
      </button>

      {showPopup && (
        <InspectTaskPopup
          task={{ ...task, task_status: currentStatus }}
          onClose={() => setShowPopup(false)}
          onStatusChange={async (newStatus) => {
            try {
              const updatedTask = await patchTask(user!, task, { task_status: newStatus });
              // Track the task update in recent tasks
              addRecentTask(task as any, 'updated');
              // Refresh task data without page reload
              if (onRefresh) {
                await onRefresh();
              } else {
                window.location.reload(); // Fallback to page reload if no refresh function
              }
            } catch (err) {
              console.log("failed to change status", err)
            }
          }}
        />
      )}
    </>
  );
}


export function InspectTaskPopup({ task, onClose, onStatusChange }: InspectTaskPopupProps) {
  const [statusOpen, setStatusOpen] = useState(false);

  const handleStatusSelect = (newStatus: TaskStatus) => {
    onStatusChange(newStatus);
    setStatusOpen(false);
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Background overlay */}
      <div
        className="absolute inset-0 bg-black/30"
        onClick={onClose}
      />

      {/* Popup panel */}
      <div className="absolute top-0 right-0 h-full w-96 bg-white shadow-xl p-6 flex flex-col gap-4">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div className="flex-1 min-w-0 pr-4">
            <h2 className="text-xl font-bold truncate">{task.task_name}</h2>
            <p className="text-sm text-gray-500">{task.club_name}</p>
            <p className="text-sm text-gray-500">{task.task_project}</p>
          </div>

          {/* Status dropdown */}
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setStatusOpen(!statusOpen)}
              className="px-3 py-1 border rounded text-black flex items-center gap-1 hover:bg-gray-100 whitespace-nowrap"
            >
              {task.task_status}
              <FontAwesomeIcon icon={faChevronDown} size="xs" />
            </button>
            {statusOpen && (
              <div className="absolute right-0 mt-2 w-40 text-black bg-white border rounded shadow-lg z-10" style={{ transform: 'translateX(-100%)' }}>
                {taskStatuses.map((status) => (
                  <button
                    key={status}
                    className="w-full text-left px-3 py-2 hover:bg-gray-100"
                    onClick={() => handleStatusSelect(status)}
                  >
                    {status}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="border p-3 rounded bg-gray-50 text-black h-32 overflow-auto">
          {task.task_desc}
        </div>

        {/* Due date */}
        <p className="text-sm text-gray-600">Due: {task.task_due_date}</p>
      </div>
    </div>,
    document.body
  );
}
