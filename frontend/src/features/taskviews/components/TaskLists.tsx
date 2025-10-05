import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEllipsisVertical, faPlus, faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { Task, TaskStatus, taskStatuses, User } from "../../auth/types";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { patchTask, postUserSubtask } from "../api/tasksAPI";
import { useAuthCtx } from "../../auth/AuthProvider";
import { addRecentTask } from "../../../shared/lib/recentTasks";
import DeleteTaskButton from "./DeleteTaskButton";

interface TaskListProps {
  status: TaskStatus;
  taskData: Task[];
  isAdminView?: boolean
  onTaskModified?: () => void;
}

interface TaskProps {
  task: Task;
  isAdminView?: boolean
  onTaskModified?: () => void;
}

export const statusColourMap = (status: TaskStatus): { base: string; border: string; header: string, bg: string, text: string } => {
  switch (status) {
    case "todo":
      return { base: "bg-blue-100", border: "border-blue-300", header: "bg-blue-300", bg: "bg-blue-100", text: "text-blue-800" };
    case "in-progress":
      return { base: "bg-yellow-100", border: "border-yellow-300", header: "bg-yellow-300", bg: "bg-yellow-100", text: "text-yellow-800" };
    case "done":
      return { base: "bg-green-100", border: "border-green-300", header: "bg-green-300", bg: "bg-green-100", text: "text-green-800" };
    default:
      return { base: "bg-gray-100", border: "border-gray-300", header: "bg-gray-300", bg: "bg-gray-100", text: "text-gray-800" };
  }
};

const getMatchingTaskStatuses = (taskData: Task[], status: TaskStatus): Task[] => {
  return taskData.filter((task) => task.task_status === status)
}


export function KanBanList({ status, taskData, isAdminView = false, onTaskModified }: TaskListProps) {
  if (!taskData) return <>Loading</>;
  const matchingTasks: Task[] = getMatchingTaskStatuses(taskData, status)
  console.log(`MATCHING TASKS: ${matchingTasks}`)
  const KanBanTaskComponents = getKanBanTaskComponents(matchingTasks, isAdminView, onTaskModified);

  const listColour = statusColourMap(status);

  return (
    <div className={`flex flex-col min-h-0 border ${listColour.base} ${listColour.border} rounded-lg w-72`}>
      <div className={`flex items-center justify-between ${listColour.header} text-gray-800 px-3 py-1`}>
        <h2 className="font-bold">
          {status + " (" + KanBanTaskComponents.length + ")"}
        </h2>
      </div>
      <div className="flex-1 flex flex-col gap-3 p-3 overflow-y-auto min-h-0">
        {KanBanTaskComponents}
      </div>
    </div>
  );
}

export function TaskList({ status, taskData, onTaskModified }: TaskListProps) {
  if (!taskData) return <>Loading</>;
  const matchingTasks: Task[] = getMatchingTaskStatuses(taskData, status)
  const listTaskComponents = getListTaskComponents(matchingTasks, onTaskModified);
  const listColour = statusColourMap(status);
  return (
    <div className={`flex flex-col min-h-0 border ${listColour.base} ${listColour.border} rounded-lg`}>
      <div className={`flex items-center justify-between ${listColour.header} text-gray-800 px-3 py-1`}>
        <h2 className="font-bold">
          {status + " (" + listTaskComponents.length + ")"}
        </h2>
      </div>
      <div className="flex-1 flex flex-col gap-1 p-3 overflow-y-auto min-h-0">
        {listTaskComponents}
      </div>
    </div>
  );
}

export function KanBanTaskComponent({ task, isAdminView, onTaskModified }: TaskProps) {
  const [showInspectPopup, setShowInspectPopup] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(task.task_status);
  const { user } = useAuthCtx();

  const handleTaskClick = () => {
    addRecentTask(task as any, 'viewed');
    setShowInspectPopup(true);
  };

  const handleStatusChange = async (newStatus: TaskStatus) => {
    try {
      if (!user) return;
      await patchTask(user, task, { task_status: newStatus });
      setCurrentStatus(newStatus);
      if (onTaskModified) onTaskModified();
    } catch (err) {
      console.error("Failed to change status", err);
    }
  };

  return (
    <>
      <div
        className="w-full text-left bg-white text-blue-500 border border-black-500 rounded-md p-2 hover:bg-gray-50 cursor-pointer"
        data-task-id={task.id}
        onClick={handleTaskClick}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-xs">{task.task_name}</h3>
          <div className="flex items-center gap-1 pr-2" onClick={(e) => e.stopPropagation()}>
            <AddSubtaskButton task={task} onTaskModified={onTaskModified} />
            {isAdminView && <DeleteTaskButton task={task} onTaskModified={onTaskModified} />}
          </div>
        </div>
        {(isAdminView ?
          <p className="text-[8px] text-gray-900">{`Assigned to: ${task.task_user}`}</p> :
          <p className="text-[8px] text-gray-700">{`${task.club_name} - ${task.task_project}`}</p>)}
        <p className="text-[10px] text-gray-700">{task.task_desc}</p>
      </div>

      {showInspectPopup && (
        <InspectTaskPopup
          task={{ ...task, task_status: currentStatus }}
          onClose={() => setShowInspectPopup(false)}
          onStatusChange={handleStatusChange}
        />
      )}
    </>
  );
}

export function ListTaskComponent({ task, isAdminView, onTaskModified }: TaskProps) {
  const [showInspectPopup, setShowInspectPopup] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(task.task_status);
  const { user } = useAuthCtx();

  const handleTaskClick = () => {
    addRecentTask(task as any, 'viewed');
    setShowInspectPopup(true);
  };

  const handleStatusChange = async (newStatus: TaskStatus) => {
    try {
      if (!user) return;
      await patchTask(user, task, { task_status: newStatus });
      setCurrentStatus(newStatus);
      if (onTaskModified) onTaskModified();
    } catch (err) {
      console.error("Failed to change status", err);
    }
  };

  return (
    <>
      <div
        className="flex items-center justify-between w-full bg-white text-blue-500 border-b border border-black-500 rounded-md p-2 hover:bg-gray-50 cursor-pointer"
        data-task-id={task.id}
        onClick={handleTaskClick}
      >
        <div className="flex flex-col flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-sm text-gray-800">{task.task_name}</h3>
            {isAdminView && (<span className="text-sm text-gray-600">{`- ${task.club_name} - ${task.task_project}`}</span>)}
          </div>
          <p className="text-[11px] text-gray-600 truncate">{task.task_desc}</p>
        </div>
        <div onClick={(e) => e.stopPropagation()}>
          <AddSubtaskButton task={task} onTaskModified={onTaskModified} />
        </div>
      </div>

      {showInspectPopup && (
        <InspectTaskPopup
          task={{ ...task, task_status: currentStatus }}
          onClose={() => setShowInspectPopup(false)}
          onStatusChange={handleStatusChange}
        />
      )}
    </>
  );
}

function getKanBanTaskComponents(filteredTasks: Task[], isAdminView: boolean, onTaskModified?: () => void) {
  return filteredTasks.map((task, index) => (
    <KanBanTaskComponent key={index} task={task} isAdminView={isAdminView} onTaskModified={onTaskModified} />
  ));
}

function getListTaskComponents(filteredTasks: Task[], onTaskModified?: () => void) {
  return filteredTasks.map((task, index) => (
    <ListTaskComponent key={index} task={task} onTaskModified={onTaskModified} />
  ));
}

interface AddSubtaskButtonProps {
  task: Task;
  onTaskModified?: () => void;
}


interface AddSubtaskPopupProps {
  parentTask: Task;
  onClose: () => void;
  onApply: (subTask: Partial<Task>) => void; // send to backend
}


export function AddSubtaskButton({ task: parentTask, onTaskModified }: AddSubtaskButtonProps) {
  const [showPopup, setShowPopup] = useState(false);
  const [hovering, setHovering] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 });
  const { user } = useAuthCtx();

  useEffect(() => {
    if (hovering && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setTooltipPos({
        top: rect.bottom + window.scrollY + 4,
        left: rect.left + rect.width / 2 + window.scrollX,
      });
    }
  }, [hovering]);

  const handleApplySubtask = async (subTask: Partial<Task>) => {
    try {
      if (!user) return;
      await postUserSubtask(user, parentTask, subTask);
      if (onTaskModified) onTaskModified();
    } catch (err) {
      console.error("Failed to add subtask:", err);
    }
  };

  return (
    <>
      <button
        ref={buttonRef}
        onClick={() => setShowPopup(true)}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        className="text-black hover:bg-gray-300 rounded p-1"
      >
        <FontAwesomeIcon icon={faPlus} size="sm" />
      </button>

      {hovering &&
        createPortal(
          <span
            style={{
              position: "absolute",
              top: tooltipPos.top,
              left: tooltipPos.left,
              transform: "translateX(-50%)",
              backgroundColor: "white",
              color: "black",
              fontSize: "0.75rem",
              padding: "2px 4px",
              whiteSpace: "nowrap",
              zIndex: 50,
              boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
            }}
          >
            Add Subtask
          </span>,
          document.body
        )}

      {showPopup && (
        <AddSubtaskPopup
          parentTask={parentTask}
          onClose={() => setShowPopup(false)}
          onApply={handleApplySubtask}
        />
      )}
    </>
  );
}

export function AddSubtaskPopup({
  parentTask,
  onClose,
  onApply,
}: AddSubtaskPopupProps) {
  const [statusOpen, setStatusOpen] = useState(false);
  const [status, setStatus] = useState<TaskStatus>("todo");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");

  const handleStatusSelect = (newStatus: TaskStatus) => {
    setStatus(newStatus);
    setStatusOpen(false);
  };

  const subTask: Partial<Task> = {
    task_name: title,
    task_status: status,
    task_desc: description,
    task_due_date: dueDate,
    task_project: parentTask.task_project,
    club_name: parentTask.club_name,
  };

  const handleApply = () => {
    if (!title.trim()) {
      alert("Please provide a subtask title.");
      return;
    }

    if (new Date(dueDate) > new Date(parentTask.task_due_date)) {
      alert("Subtask due date cannot be after parent task's due date.");
      return;
    }

    onApply(subTask);
    onClose();
  };

  const statusColors = statusColourMap(status);

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="absolute top-0 right-0 h-full w-[28rem] bg-white shadow-2xl p-6 flex flex-col gap-6 border-l border-gray-200">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-gray-900 truncate">
            Add Subtask to: {parentTask.task_name}
          </h2>
          <p className="text-sm text-gray-500">{parentTask.club_name}</p>
          <p className="text-sm text-gray-500">{parentTask.task_project}</p>
        </div>

        {/* Status selector */}
        <div className="relative">
          <button
            onClick={() => setStatusOpen(!statusOpen)}
            className={`px-3 py-1.5 rounded-lg border border-gray-300 bg-${statusColors.bg}-50 text-sm font-medium flex items-center gap-1 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 ${statusColors.text}`}
          >
            {status}
            <FontAwesomeIcon icon={faChevronDown} size="xs" />
          </button>
          {statusOpen && (
            <div className="absolute mt-2 w-44 bg-white border border-gray-200 rounded-md shadow-lg z-10 overflow-hidden">
              {taskStatuses.map((s) => {
                const colors = statusColourMap(s);
                return (
                  <button
                    key={s}
                    onClick={() => handleStatusSelect(s)}
                    className={`w-full text-left px-4 py-2 text-sm ${colors.text} ${colors.bg} hover:brightness-95`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="space-y-4 text-black">
          {/* Title input */}
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Subtask title"
            className="w-full border border-gray-300 rounded-lg p-2 text-sm bg-gray-50"
          />

          {/* Description input */}
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Subtask description"
            className="w-full border border-gray-300 rounded-lg p-2 text-sm bg-gray-50"
          />

          {/* Due date input */}
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            max={parentTask.task_due_date}
            className="w-full border border-gray-300 rounded-lg p-2 text-sm bg-gray-50"
          />
        </div>

        <div className="flex justify-end gap-4 mt-auto">
          <button
            onClick={onClose}
            className="px-4 py-2 border bg-red-400 rounded-lg hover:bg-red-100 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-5 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
          >
            Add Subtask
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

interface InspectTaskPopupProps {
  task: Task;
  onClose: () => void;
  onStatusChange: (newStatus: TaskStatus) => void;
}


export function InspectTaskButton({ task, onTaskModified }: { task: Task, onTaskModified?: () => void }) {
  const [showInspectPopup, setShowInspectPopup] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(task.task_status);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 });
  const { user } = useAuthCtx();

  useEffect(() => {
    if (hovering && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setTooltipPos({
        top: rect.bottom + window.scrollY + 4,
        left: rect.left + rect.width / 2 + window.scrollX
      });
    }
  }, [hovering]);

  return (
    <>
      <button
        ref={buttonRef}
        onClick={() => setShowInspectPopup(true)}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        className="ml-auto text-black hover:bg-gray-300 rounded p-1"
      >
        <FontAwesomeIcon icon={faEllipsisVertical} size="xs" />
      </button>

      {hovering &&
        createPortal(
          <span
            style={{
              position: "absolute",
              top: tooltipPos.top,
              left: tooltipPos.left,
              transform: "translateX(-50%)",
              backgroundColor: "white",
              color: "black",
              fontSize: "0.75rem",
              padding: "2px 4px",
              whiteSpace: "nowrap",
              zIndex: 50,
              boxShadow: "0 1px 3px rgba(0,0,0,0.2)"
            }}
          >
            Inspect task
          </span>,
          document.body
        )}

      {showInspectPopup && (
        <InspectTaskPopup
          task={{ ...task, task_status: currentStatus }}
          onClose={() => setShowInspectPopup(false)}
          onStatusChange={async (newStatus) => {
            try {
              if (!user) return;
              const updatedTask = await patchTask(user, task, { task_status: newStatus });
              setCurrentStatus(newStatus);
              if (onTaskModified) onTaskModified();
            } catch (err) {
              console.error("Failed to change status", err);
            }
          }}
        />
      )}
    </>
  );
}

export function InspectTaskPopup({
  task,
  onClose,
  onStatusChange,
}: InspectTaskPopupProps) {
  const [statusOpen, setStatusOpen] = useState(false);

  const handleStatusSelect = (newStatus: TaskStatus) => {
    onStatusChange(newStatus);
    setStatusOpen(false);
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="absolute top-0 right-0 h-full w-96 bg-white shadow-2xl p-6 flex flex-col gap-6 border-l border-gray-200">
        <div className="flex flex-col gap-2">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold text-gray-900 truncate">
              {task.task_name}
            </h2>
            <div className="flex flex-col mt-2 space-y-2">
              <span className="px-2 py-0.5 rounded-full bg-gray-100 text-s text-gray-700">
                {task.club_name}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-gray-100 text-s text-gray-700">
                {task.task_project}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-gray-100 text-s text-gray-700">
                Assigned to: {task.task_user}
              </span>
            </div>
          </div>
          <div className="relative">
            <button
              onClick={() => setStatusOpen((o) => !o)}
              className="px-3 py-1.5 rounded-lg border border-gray-300 bg-gray-50 text-gray-800 text-sm font-medium flex items-center gap-1
                         hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {task.task_status}
              <FontAwesomeIcon icon={faChevronDown} size="xs" />
            </button>
            {statusOpen && (
              <div className="absolute right-0 mt-2 w-44 bg-white border border-gray-200 rounded-md shadow-lg z-10 overflow-hidden">
                {taskStatuses.map((status) => (
                  <button
                    key={status}
                    onClick={() => handleStatusSelect(status)}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 focus:bg-gray-100"
                  >
                    {status}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex justify-end items-center gap-2 text-sm">
          <span className="px-3 py-1 rounded-full bg-red-100 text-red-800 font-medium">
            Due: {task.task_due_date}
          </span>
        </div>
        <div className="border border-gray-200 p-4 rounded-lg bg-gray-50 text-gray-800 text-sm leading-relaxed h-32 overflow-auto">
          {task.task_desc}
        </div>
      </div>
    </div>,
    document.body
  );
}