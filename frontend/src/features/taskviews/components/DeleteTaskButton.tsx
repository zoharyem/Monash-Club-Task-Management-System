import { createPortal } from "react-dom"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useRef, useState } from "react";
import { useAuthCtx } from "@/features/auth/AuthProvider";
import { deleteTask, patchTask, Task } from "../api/tasksAPI";


interface DeleteTaskButtonAttrs {
  task: Task;
  onTaskModified?: () => void;
}

export default function DeleteTaskButton({ task, onTaskModified }: DeleteTaskButtonAttrs) {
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

  const handleDeleteTask = async (task: Task) => {
    try {
      if (!user) return;
      await deleteTask(user, task);
      if (onTaskModified) onTaskModified();
    } catch (err) {
      console.error("Failed to delete task:", err);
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
        <FontAwesomeIcon icon={faTrashCan} size="sm" />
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
            Delete Task
          </span>,
          document.body
        )}

      {showPopup && (
        <DeletePopup
          task={task}
          onClose={() => setShowPopup(false)}
          onApply={handleDeleteTask}
        />
      )}
    </>
  );
}

interface DeletePopupProps {
  task: Task;
  onClose: () => void;
  onApply: (task: Task) => Promise<void>;
}

function DeletePopup({ task, onClose, onApply }: DeletePopupProps) {
  const hasSubtasks = task.task_subtasks && task.task_subtasks.length > 0;
  const subtaskCount = hasSubtasks ? task.task_subtasks.length : 0;

  return (
    createPortal(
      <>
        <div className="fixed inset-0 backdrop-blur-lg flex items-center justify-center z-50 ">
          <div className="flex flex-col items-center g-white p-8 rounded-lg shadow-lg bg-gray-200 hover:bg-gray-50 text-black border border-black max-w-md" >
            <div className="flex text-center content-center items-center justify-center mb-4">
              <h3 className="font-semibold text-xl">Are you sure you want to delete <br /> <span className="text-blue-500">{task.task_name}</span>?</h3>
            </div>
            <div className="items-center justify-center mb-4">
              <p className="text-[10px] text-gray-700">{`Assigned to: ${task.task_user}`}</p>
            </div>

            {/* Warning about subtasks */}
            {hasSubtasks && (
              <div className="w-full mb-4 p-3 bg-red-50 border-2 border-red-300 rounded-lg">
                <p className="text-sm font-semibold text-red-800 mb-2">
                  ⚠️ Warning: This will also delete {subtaskCount} subtask{subtaskCount !== 1 ? 's' : ''}!
                </p>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {task.task_subtasks.map((subtask, index) => (
                    <p key={index} className="text-xs text-red-700 pl-2">
                      • {subtask.task_name}
                    </p>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                className="border border-black bg-red-500 hover:bg-red-300 rounded-md px-4 py-2 font-semibold"
                onClick={() => onApply(task)}
              >
                Yes, Delete {hasSubtasks ? 'All' : ''}
              </button>
              <button
                className="border border-black bg-blue-400 hover:bg-blue-200 rounded-md px-4 py-2 font-semibold"
                onClick={() => onClose()}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </>,
      document.body)
  );
}