import React, { useEffect, useRef, useState } from 'react';
import { KanBanList, statusColourMap } from '../../taskviews/components/TaskLists';
import { Task, TaskStatus, taskStatuses, User } from '../../auth/types';
import { api } from '../../../shared/lib/api';
import { addRecentTask } from '../../../shared/lib/recentTasks';
import { useAuthCtx } from '@/features/auth/AuthProvider';
import { createPortal } from 'react-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown } from '@fortawesome/free-solid-svg-icons';
import { postUserTask } from '../api/projectsApi';
import { enrichTasksWithSubtasks } from '../../taskviews/api/tasksAPI';

interface ProjectTasksTabProps {
  projectId: number;
  projectName: string;
  clubSlug: string;
}

interface ClubMember {
  id: number;
  user: string;
  roles: string[];
  joined: string;
}

export const ProjectTasksTab: React.FC<ProjectTasksTabProps> = ({ projectId, projectName, clubSlug }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProjectTasks = async () => {
    try {
      setLoading(true);
      // Fetch all tasks for this specific project
      const response = await api.get(`club/${clubSlug}/${projectId}/tasks/`);
      // Enrich tasks with full subtask data
      const enrichedTasks = await enrichTasksWithSubtasks(response.data);
      setTasks(enrichedTasks);
    } catch (error) {
      console.error('Error fetching project tasks:', error);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (clubSlug && projectId) {
      fetchProjectTasks();
    }
  }, [projectId, projectName, clubSlug]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-600">Loading tasks...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <AddTaskButton
          projectId={projectId}
          projectName={projectName}
          clubSlug={clubSlug}
          onTaskAdded={fetchProjectTasks}
        />
      </div>
      <div className="flex flex-1 justify-evenly gap-4" id="project-tasks-container">
        <KanBanList status="todo" taskData={tasks} isAdminView={true} onTaskModified={fetchProjectTasks} />
        <KanBanList status="in-progress" taskData={tasks} isAdminView={true} onTaskModified={fetchProjectTasks} />
        <KanBanList status="done" taskData={tasks} isAdminView={true} onTaskModified={fetchProjectTasks} />
      </div>
    </div>
  );
};

interface AddTaskButtonProps {
  projectId: number;
  projectName: string
  clubSlug: string;
  onTaskAdded: () => void;
}

interface AddTaskPopupProps {
  onClose: () => void;
  onApply: (task: Partial<Task>) => void; // send to backend
  projectName: string;
  projectId: number;
  clubSlug: string;
}


export function AddTaskButton({ projectId, projectName, clubSlug, onTaskAdded }: AddTaskButtonProps) {
  const [showPopup, setShowPopup] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const { user } = useAuthCtx();

  const handleApplyTask = async (task: Partial<Task>) => {
    try {
      if (!user) return;
      await postUserTask(task); // send to backend
      onTaskAdded(); // Refresh the tasks list
    } catch (err) {
      console.error("Failed to add task:", err);
    }
  };

  return (
    <>
      <button
        ref={buttonRef}
        onClick={() => setShowPopup(true)}
        className="
          inline-flex items-center justify-center
          px-4 py-2
          bg-blue-600 hover:bg-blue-700
          text-white font-medium
          rounded-lg shadow
          transition-colors duration-200
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1
        "
      >
        <svg
          className="w-4 h-4 mr-2"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        Add Task
      </button>

      {showPopup && (
        <AddTaskPopup
          onClose={() => setShowPopup(false)}
          onApply={handleApplyTask}
          projectName={projectName}
          projectId={projectId}
          clubSlug={clubSlug}
        />
      )}
    </>
  );
}

interface AddTaskPopupProps {
  onClose: () => void;
  onApply: (task: Partial<Task>) => void;
  projectName: string;
  projectId: number;
  clubSlug: string;
}

export function AddTaskPopup({
  onClose,
  onApply,
  projectName,
  projectId,
  clubSlug,
}: AddTaskPopupProps) {
  const [statusOpen, setStatusOpen] = useState(false);
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [assignedUser, setAssignedUser] = useState<string | null>(null);

  const handleStatusSelect = (newStatus: TaskStatus) => {
    setStatus(newStatus);
    setStatusOpen(false);
  };

  const handleApply = () => {
    if (!title.trim()) {
      alert('Please provide a task title.');
      return;
    }
    if (!assignedUser) {
      alert('Please assign a user to this task.');
      return;
    }

    const task: Partial<Task> = {
      task_name: title,
      task_status: status,
      task_desc: description,
      task_due_date: dueDate,
      task_project_id: projectId,
      task_project: projectName,
      club_slug: clubSlug,
      username: assignedUser,
    };

    onApply(task);
    onClose();
  };

  const statusColors = statusColourMap(status);

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* popup container */}
      <div className="absolute top-0 right-0 h-full w-[28rem] bg-white shadow-2xl p-6 flex flex-col gap-6 border-l border-gray-200 overflow-y-auto">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-gray-900 truncate">Add Task</h2>
          {/* //todo replace with club name */}
          <p className="text-sm text-gray-500">{clubSlug}</p>
          <p className="text-sm text-gray-500">{projectName}</p>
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

        {/* Title input */}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task title"
          className="w-full border border-gray-300 rounded-lg p-2 text-sm bg-gray-50"
        />

        {/* Description input */}
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Task description"
          className="w-full border border-gray-300 rounded-lg p-2 text-sm bg-gray-50"
        />

        {/* Due date input */}
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="w-full border border-gray-300 rounded-lg p-2 text-sm bg-gray-50"
        />

        {/* Assigned user dropdown */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Assign to
          </label>
          <ProjectMemberDropdown
            clubSlug={clubSlug}
            projectId={projectId}
            value={assignedUser}
            onChange={setAssignedUser}
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-4 mt-auto">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-lg hover:bg-gray-100 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-5 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
          >
            Add Task
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

interface ProjectMemberDropdownProps {
  clubSlug: string;
  projectId: number;
  value: string | null;
  onChange: (username: string) => void;
  onClose?: () => void;
}

export const ProjectMemberDropdown: React.FC<ProjectMemberDropdownProps> = ({
  clubSlug,
  projectId,
  value,
  onChange
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [members, setMembers] = useState<ClubMember[]>([]);
  const [filteredMembers, setFilteredMembers] = useState<ClubMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchClubMembers = async () => {
      try {
        setLoading(true);
        const response = await api.get(`club/${clubSlug}/${projectId}/members/`);
        setMembers(response.data);
        setFilteredMembers(response.data);
      } finally {
        setLoading(false);
      }
    };
    if (clubSlug) fetchClubMembers();
  }, [clubSlug, projectId]);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredMembers(members);
    } else {
      setFilteredMembers(
        members.filter(member =>
          member.user.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }
  }, [searchTerm, members]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (loading) return <div>Loading members...</div>;

  return (
    <div ref={dropdownRef} className="relative w-full">
      <input
        type="text"
        placeholder="Assign member..."
        value={value || searchTerm}
        onChange={e => {
          setSearchTerm(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        className="w-full border border-gray-300 rounded-lg p-2 text-sm"
      />
      {open && (
        <div
          className="
            absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow
            max-h-[70vh] overflow-y-auto  /* key: scroll when taller than 70% of viewport */
          "
        >
          {filteredMembers.map(member => (
            <button
              key={member.id}
              onClick={() => {
                onChange(member.user);
                setOpen(false);
                setSearchTerm('');
              }}
              className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 ${value === member.user ? 'bg-gray-200' : ''
                }`}
            >
              {member.user}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
