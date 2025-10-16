import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEllipsisVertical, faPlus, faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { Task, TaskStatus, taskStatuses, User } from "../../auth/types";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { patchTask, postUserSubtask } from "../api/tasksAPI";
import { useAuthCtx } from "../../auth/AuthProvider";
import { addRecentTask } from "../../../shared/lib/recentTasks";
import DeleteTaskButton from "./DeleteTaskButton";
import { setSourceMapsEnabled } from "process";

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
  parentTask?: Task; // For subtasks, reference to parent
  columnStatus?: TaskStatus;
}

interface SubtaskCardProps {
  subtask: Task;
  parentTask: Task;
  isAdminView?: boolean;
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

// Helper function to filter out subtasks from the main task list
const filterOutSubtasks = (tasks: Task[]): Task[] => {
  const allSubtaskIds = new Set<number>();

  // Collect all subtask IDs
  tasks.forEach(task => {
    if (task.task_subtasks && task.task_subtasks.length > 0) {
      task.task_subtasks.forEach(subtask => {
        allSubtaskIds.add(subtask.id);
      });
    }
  });

  // Filter out tasks that are subtasks
  return tasks.filter(task => !allSubtaskIds.has(task.id));
};

const getMatchingTaskStatuses = (taskData: Task[], status: TaskStatus): Task[] => {
  // First filter out subtasks, then filter by status
  const parentTasksOnly = filterOutSubtasks(taskData);
  return parentTasksOnly.filter((task) => task.task_status === status);
}

// Subtask Card Component - compact version for displaying inside parent tasks
function SubtaskCard({ subtask, parentTask, isAdminView, onTaskModified }: SubtaskCardProps) {
  const [showInspectPopup, setShowInspectPopup] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(subtask.task_status);
  const { user } = useAuthCtx();

  const handleSubtaskClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent parent card click
    addRecentTask(subtask as any, 'viewed');
    setShowInspectPopup(true);
  };

  const handleStatusChange = async (newStatus: TaskStatus) => {
    try {
      if (!user) return;
      await patchTask(user, subtask, { task_status: newStatus });
      setCurrentStatus(newStatus);
      if (onTaskModified) onTaskModified();
    } catch (err) {
      console.error("Failed to change subtask status", err);
    }
  };
  
  const handleDescChange = async (newDesc: string, setSaving: (isSaving: boolean) => void) => {
    try {
      if (!user) return;
      await patchTask(user, subtask, { task_status: currentStatus , task_desc: newDesc });
      if (onTaskModified) onTaskModified();
      setSaving(false);
    } catch (err) {
      console.error("Failed to change subtask description", err);
    }
  };

  const statusColors = statusColourMap(subtask.task_status);

  return (
    <>
      <div
        className={`w-full text-left bg-gray-50 border border-gray-300 rounded px-2 py-1.5 hover:bg-gray-100 cursor-pointer transition-all text-xs ${showInspectPopup ? 'relative z-[55] ring-2 ring-blue-400 shadow-lg bg-white' : ''
          }`}
        onClick={handleSubtaskClick}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-gray-700 truncate flex-1">{subtask.task_name}</span>
          <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${statusColors.bg} ${statusColors.text} whitespace-nowrap`}>
            {subtask.task_status}
          </span>
        </div>
      </div>

      {showInspectPopup && (
        <InspectTaskPopup
          task={{ ...subtask, task_status: currentStatus }}
          isSubTask={true}
          parentTask={parentTask}
          onClose={() => setShowInspectPopup(false)}
          onStatusChange={handleStatusChange}
          onDescChange={handleDescChange}
        />
      )}
    </>
  );
}

export function KanBanList({ status, taskData, isAdminView = false, onTaskModified }: TaskListProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  if (!taskData) return <>Loading</>;
  const matchingTasks: Task[] = getMatchingTaskStatuses(taskData, status)
  console.log(`MATCHING TASKS: ${matchingTasks}`)
  const KanBanTaskComponents = getKanBanTaskComponents(matchingTasks, isAdminView, onTaskModified, status);

  const listColour = statusColourMap(status);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const taskId = e.dataTransfer.getData('taskId');
    const oldStatus = e.dataTransfer.getData('oldStatus');

    if (oldStatus !== status && taskId) {
      // Trigger status change through the task's own handler
      const event = new CustomEvent('taskDrop', {
        detail: { taskId, newStatus: status, oldStatus }
      });
      window.dispatchEvent(event);
    }
  };

  return (
    <div
      className={`flex flex-col min-h-0 border ${listColour.base} ${listColour.border} rounded-lg w-72 transition-all ${isDragOver ? 'ring-2 ring-blue-400 ring-offset-2 bg-blue-50' : ''
        }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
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
  const [isDragOver, setIsDragOver] = useState(false);

  if (!taskData) return <>Loading</>;
  const matchingTasks: Task[] = getMatchingTaskStatuses(taskData, status)
  const listTaskComponents = getListTaskComponents(matchingTasks, onTaskModified, status);
  const listColour = statusColourMap(status);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const taskId = e.dataTransfer.getData('taskId');
    const oldStatus = e.dataTransfer.getData('oldStatus');

    if (oldStatus !== status && taskId) {
      // Trigger status change through the task's own handler
      const event = new CustomEvent('taskDrop', {
        detail: { taskId, newStatus: status, oldStatus }
      });
      window.dispatchEvent(event);
    }
  };

  return (
    <div
      className={`flex flex-col min-h-0 border ${listColour.base} ${listColour.border} rounded-lg transition-all ${isDragOver ? 'ring-2 ring-blue-400 ring-offset-2 bg-blue-50' : ''
        }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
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

export function KanBanTaskComponent({ task, isAdminView, onTaskModified, columnStatus }: TaskProps) {
  const [showInspectPopup, setShowInspectPopup] = useState(false);
  const [showSubtaskPopup, setShowSubtaskPopup] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(task.task_status);
  const [isDragging, setIsDragging] = useState(false);
  const [showError, setShowError] = useState(false);
  const [customError, setCustomError] = useState("");
  const { user } = useAuthCtx();

  const handleTaskClick = () => {
    addRecentTask(task as any, 'viewed');
    setShowInspectPopup(true);
  };

  const handleStatusChange = async (newStatus: TaskStatus) => {
    const oldStatus = currentStatus;
    try {
      if (!user) return;
      if (!task.task_subtasks.every((task) => task.task_status == "done")) {
        setCustomError("All Subtasks Must Be Done To Do This Action.");
        throw Error("All Subtasks Must Be Done");
      }
      setCurrentStatus(newStatus); // Optimistic update
      await patchTask(user, task, { task_status: newStatus });
      if (onTaskModified) onTaskModified();
    } catch (err) {
      console.error("Failed to change status", err);
      setCurrentStatus(oldStatus); // Revert on error
      setShowError(true);
      setTimeout(() => {setShowError(false); setCustomError("")}, 3000);
    }
  };

    const handleDescChange = async (newDesc: string, setSaving: (isSaving: boolean) => void) => {
      try {
        if (!user) return;
        await patchTask(user, task, { task_status: currentStatus , task_desc: newDesc });
        if (onTaskModified) onTaskModified();
        setSaving(false);
      } catch (err) {
        console.error("Failed to change subtask description", err);
      }
    };

  // Listen for drop events from drag and drop
  useEffect(() => {
    const handleTaskDrop = (e: any) => {
      if (e.detail.taskId === String(task.id)) {
        handleStatusChange(e.detail.newStatus);
      }
    };

    window.addEventListener('taskDrop', handleTaskDrop);
    return () => window.removeEventListener('taskDrop', handleTaskDrop);
  }, [task.id, currentStatus]);

  const handleDragStart = (e: React.DragEvent) => {
    setIsDragging(true);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('taskId', String(task.id));
    e.dataTransfer.setData('oldStatus', currentStatus);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const hasSubtasks = task.task_subtasks && task.task_subtasks.length > 0;
  const isHighlighted = showInspectPopup || showSubtaskPopup;

  return (
    <>
      <div
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        className={`w-full text-left bg-white text-blue-500 border border-black-500 rounded-md p-2 hover:bg-gray-50 cursor-pointer transition-all ${isHighlighted ? 'relative z-[55] ring-2 ring-blue-400 shadow-2xl' : ''
          } ${isDragging ? 'opacity-50' : ''}`}
        data-task-id={task.id}
        onClick={handleTaskClick}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-xs">{task.task_name}</h3>
          <div className="flex items-center gap-1 pr-2" onClick={(e) => e.stopPropagation()}>
            <AddSubtaskButton task={task} onTaskModified={onTaskModified} onPopupStateChange={setShowSubtaskPopup} />
            {isAdminView && <DeleteTaskButton task={task} onTaskModified={onTaskModified} />}
          </div>
        </div>
        {(isAdminView ?
          <p className="text-[8px] text-gray-900">{`Assigned to: ${task.task_user}`}</p> :
          <p className="text-[8px] text-gray-700">{`${task.club_name} - ${task.task_project}`}</p>)}
        <p className="text-[10px] text-gray-700">{task.task_desc}</p>

        {/* Subtasks Section */}
        {hasSubtasks && (
          <div className="mt-2 pt-2 border-t border-gray-200 space-y-1" onClick={(e) => e.stopPropagation()}>
            <div className="text-[9px] text-gray-500 font-semibold uppercase mb-1">
              Subtasks ({task.task_subtasks.length})
            </div>
            {task.task_subtasks.map((subtask) => (
              <SubtaskCard
                key={subtask.id}
                subtask={subtask}
                parentTask={task}
                isAdminView={isAdminView}
                onTaskModified={onTaskModified}
              />
            ))}
          </div>
        )}
      </div>

      {showInspectPopup && (
        <InspectTaskPopup
          task={{ ...task, task_status: currentStatus }}
          isSubTask={isAdminView} // dirty hack to basically just enable modifying the description
          onClose={() => setShowInspectPopup(false)}
          onStatusChange={handleStatusChange}
          onDescChange={handleDescChange}
        />
      )}

      {/* Error toast */}
      {showError && createPortal(
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-[100] animate-fade-in">
          <p className="font-medium">Failed to update task status. {customError} Changes reverted.</p>
        </div>,
        document.body
      )}
    </>
  );
}

export function ListTaskComponent({ task, isAdminView, onTaskModified, columnStatus }: TaskProps) {
  const [showInspectPopup, setShowInspectPopup] = useState(false);
  const [showSubtaskPopup, setShowSubtaskPopup] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(task.task_status);
  const [isDragging, setIsDragging] = useState(false);
  const [showError, setShowError] = useState(false);
  const { user } = useAuthCtx();

  const handleTaskClick = () => {
    addRecentTask(task as any, 'viewed');
    setShowInspectPopup(true);
  };

  const handleStatusChange = async (newStatus: TaskStatus) => {
    const oldStatus = currentStatus;
    try {
      if (!user) return;
      setCurrentStatus(newStatus); // Optimistic update
      await patchTask(user, task, { task_status: newStatus });
      if (onTaskModified) onTaskModified();
    } catch (err) {
      console.error("Failed to change status", err);
      setCurrentStatus(oldStatus); // Revert on error
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
    }
  };

  // Listen for drop events from drag and drop
  useEffect(() => {
    const handleTaskDrop = (e: any) => {
      if (e.detail.taskId === String(task.id)) {
        handleStatusChange(e.detail.newStatus);
      }
    };

    window.addEventListener('taskDrop', handleTaskDrop);
    return () => window.removeEventListener('taskDrop', handleTaskDrop);
  }, [task.id, currentStatus]);

  const handleDragStart = (e: React.DragEvent) => {
    setIsDragging(true);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('taskId', String(task.id));
    e.dataTransfer.setData('oldStatus', currentStatus);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const hasSubtasks = task.task_subtasks && task.task_subtasks.length > 0;
  const isHighlighted = showInspectPopup || showSubtaskPopup;

  return (
    <>
      <div
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        className={`flex flex-col w-full bg-white text-blue-500 border-b border border-black-500 rounded-md p-2 hover:bg-gray-50 cursor-pointer transition-all ${isHighlighted ? 'relative z-[55] ring-2 ring-blue-400 shadow-2xl' : ''
          } ${isDragging ? 'opacity-50' : ''}`}
        data-task-id={task.id}
        onClick={handleTaskClick}
      >
        <div className="flex items-center justify-between">
          <div className="flex flex-col flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-medium text-sm text-gray-800">{task.task_name}</h3>
              {isAdminView && (<span className="text-sm text-gray-600">{`- ${task.club_name} - ${task.task_project}`}</span>)}
            </div>
            <p className="text-[11px] text-gray-600 truncate">{task.task_desc}</p>
          </div>
          <div onClick={(e) => e.stopPropagation()}>
            <AddSubtaskButton task={task} onTaskModified={onTaskModified} onPopupStateChange={setShowSubtaskPopup} />
          </div>
        </div>

        {/* Subtasks Section */}
        {hasSubtasks && (
          <div className="mt-2 pt-2 border-t border-gray-200 space-y-1" onClick={(e) => e.stopPropagation()}>
            <div className="text-[9px] text-gray-500 font-semibold uppercase mb-1">
              Subtasks ({task.task_subtasks.length})
            </div>
            {task.task_subtasks.map((subtask) => (
              <SubtaskCard
                key={subtask.id}
                subtask={subtask}
                parentTask={task}
                isAdminView={isAdminView}
                onTaskModified={onTaskModified}
              />
            ))}
          </div>
        )}
      </div>

      {showInspectPopup && (
        <InspectTaskPopup
          task={{ ...task, task_status: currentStatus }}
          onClose={() => setShowInspectPopup(false)}
          onStatusChange={handleStatusChange}
        />
      )}

      {/* Error toast */}
      {showError && createPortal(
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-[100] animate-fade-in">
          <p className="font-medium">Failed to update task status. Changes reverted.</p>
        </div>,
        document.body
      )}
    </>
  );
}

function getKanBanTaskComponents(filteredTasks: Task[], isAdminView: boolean, onTaskModified?: () => void, columnStatus?: TaskStatus) {
  return filteredTasks.map((task, index) => (
    <KanBanTaskComponent key={index} task={task} isAdminView={isAdminView} onTaskModified={onTaskModified} columnStatus={columnStatus} />
  ));
}

function getListTaskComponents(filteredTasks: Task[], onTaskModified?: () => void, columnStatus?: TaskStatus) {
  return filteredTasks.map((task, index) => (
    <ListTaskComponent key={index} task={task} onTaskModified={onTaskModified} columnStatus={columnStatus} />
  ));
}

interface AddSubtaskButtonProps {
  task: Task;
  onTaskModified?: () => void;
  onPopupStateChange?: (isOpen: boolean) => void;
}


interface AddSubtaskPopupProps {
  parentTask: Task;
  onClose: () => void;
  onApply: (subTask: Partial<Task>) => void; // send to backend
}


export function AddSubtaskButton({ task: parentTask, onTaskModified, onPopupStateChange }: AddSubtaskButtonProps) {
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

  // Notify parent when popup state changes
  useEffect(() => {
    if (onPopupStateChange) {
      onPopupStateChange(showPopup);
    }
  }, [showPopup, onPopupStateChange]);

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
    username: parentTask.task_user, // Subtask must have same assignee as parent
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
    <>
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity z-[50]"
        onClick={onClose}
      />
      <div className="fixed top-0 right-0 h-full w-[28rem] bg-white shadow-2xl p-6 flex flex-col gap-6 border-l border-gray-200 z-[60]">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-gray-900 truncate">
            Add Subtask to: {parentTask.task_name}
          </h2>
          <p className="text-sm text-gray-500">{parentTask.club_name}</p>
          <p className="text-sm text-gray-500">{parentTask.task_project}</p>

          {/* Assignee Info */}
          <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded">
            <p className="text-xs text-blue-700">
              <strong>Assigned to:</strong> {parentTask.task_user}
            </p>
            <p className="text-xs text-blue-600 mt-1">
              Subtasks automatically inherit the parent task's assignee
            </p>
          </div>

          {/* Parent Due Date Info */}
          <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded">
            <p className="text-xs text-amber-700">
              <strong>Parent task due date:</strong> {parentTask.task_due_date}
            </p>
            <p className="text-xs text-amber-600 mt-1">
              ⚠️ Subtasks must be due on or before the parent task's due date
            </p>
          </div>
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
    </>,
    document.body
  );
}

interface InspectTaskPopupProps {
  task: Task;
  onClose: () => void;
  onStatusChange: (newStatus: TaskStatus) => void;
  parentTask?: Task; // Optional parent task for subtasks
  isSubTask?: boolean; // indicates its a subtask and can have it's description changed
  onDescChange?: (desc: string, setSaving: (isSaving: boolean) => void) => void;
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
  parentTask,
  isSubTask = false,
  onDescChange = () => {},
}: InspectTaskPopupProps) {
  const [statusOpen, setStatusOpen] = useState(false);
  const [taskDesc, setDesc] = useState(task.task_desc);
  const [saving, setSavingFlag] = useState(false);
  const setSaving = (isSaving: boolean) => {
    setSavingFlag(isSaving);
    console.log("Set saving to " + isSaving);
  } 

  const handleStatusSelect = (newStatus: TaskStatus) => {
    onStatusChange(newStatus);
    setStatusOpen(false);
  };

  return createPortal(
    <>
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity z-[50]"
        onClick={() => { if(!saving){onClose()} }}
      />
      <div className="fixed top-0 right-0 h-full w-96 bg-white shadow-2xl p-6 flex flex-col gap-6 border-l border-gray-200 z-[60]">
        <div className="flex flex-col gap-2">
          <div className="space-y-1">
            {/* Show parent task if this is a subtask */}
            {parentTask && (
              <div className="mb-2 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs text-blue-600 font-semibold uppercase">Subtask of:</p>
                <p className="text-sm text-blue-800 font-medium">{parentTask.task_name}</p>
              </div>
            )}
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
        <textarea 
        value={taskDesc}
        disabled={!isSubTask}
        onInput={(desc) => { setSaving(true); setDesc(desc.currentTarget.value)} }
        onBlur={(desc) => { onDescChange(desc.currentTarget.value, setSaving);}}
        className="border border-gray-200 p-4 rounded-lg bg-gray-50 text-gray-800 text-sm leading-relaxed h-32 overflow-auto">
        </textarea>
      </div>
    </>,
    document.body
  );
}