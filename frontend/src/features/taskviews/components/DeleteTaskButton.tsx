import { createPortal } from "react-dom"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useRef, useState } from "react";
import { useAuthCtx } from "@/features/auth/AuthProvider";
import { patchTask, Task } from "../api/tasksAPI";


interface DeleteTaskButtonAttrs{
    task: Task;
}

export default function DeleteTaskButton( { task }: DeleteTaskButtonAttrs) {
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
    
      const handleDeleteTask = async (task: Partial<Task>) => {
        try {
          if (!user) return;
          await patchTask(user, task, { deleted: true });
          window.location.reload();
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
}

function DeletePopup( { task, onClose }: DeletePopupProps ) {
    return(
        createPortal(
        <>
            <div className="flex justify-center">
                <div className="text-black" onClick={() => onClose()}>HELLO YOURE DELETING {task.task_name}</div>
                <div
                      className="w-full text-left bg-white text-red-500 border border-black-500 rounded-md p-2 cursor-pointer hover:bg-gray-50"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-xs">Are you sure you want to delete <span className="text-blue-500">{task.task_name}</span></h3>
                        <div className="flex items-center gap-1 pr-2">
                      </div>
                      {(isAdminView? 
                        <p className="text-[8px] text-gray-700">{`Assigned to: ${task.task_user}`}</p>:
                        <p className="text-[8px] text-gray-700">{`${task.club_name} - ${task.task_project}`}</p>)}
                      <p className="text-[10px] text-gray-700">{task.task_desc}</p>
                    </div>
            </div>
        </>,
        document.body)
    )
}