import { createPortal } from "react-dom"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useRef, useState } from "react";
import { useAuthCtx } from "@/features/auth/AuthProvider";
import { deleteTask, patchTask, Task } from "../api/tasksAPI";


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
    
      const handleDeleteTask = async (task: Task) => {
        try {
          if (!user) return;
          await deleteTask(user, task);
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
    onApply: (task: Task) => Promise<void>;
}

function DeletePopup( { task, onClose,  onApply }: DeletePopupProps ) {
    return(
        createPortal(
        <>
            <div className="fixed inset-0 backdrop-blur-lg flex items-center justify-center z-50 ">
                <div className="flex flex-col items-center g-white p-8 rounded-lg shadow-lg bg-gray-200 hover:bg-gray-50 text-black border border-black" >
                    <div className="flex text-center content-center items-center justify-center">
                        <h3 className="font-semibold text-xl">Are you sure you want to delete <br/> <span className="text-blue-500">{task.task_name}</span></h3>
                    </div>
                    <div className="items-center justify-center">
                      <p className="text-[10px] text-gray-700">{`Assigned to: ${task.task_user}`}</p>
                    </div>
                    <div className="flex items-center gap-1 pr-2">
                      <button className="border border-black bg-red-500 hover:bg-red-300 rounded-md w-24" onClick={() => onApply(task)}>Yes, Delete</button>
                      <button className="border border-black bg-blue-400 hover:bg-blue-200 rounded-md w-24" onClick={() => onClose()}>No</button>
                    </div>
                  </div>
            </div>
        </>,
        document.body)
    );
}