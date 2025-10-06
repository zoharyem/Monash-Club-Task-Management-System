import { useEffect, useState } from "react";
import { getUserProjects, getUserTasks, getUserMemeberships, enrichTasksWithSubtasks } from "../api/tasksAPI";
import { KanBanList, TaskList } from "../components/TaskLists";
import { User, Task, Club, Project, Membership, TaskStatus, taskStatuses } from "../../auth/types";
import { faCheck } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Tabs } from "@/shared/components/Tab"
import { useAuthCtx } from "../../auth/hooks/useAuth";

export function useFetchData<T>(
  getter: (user: User) => Promise<T[]>,
  setter: (data: T[]) => void,
  user: User | null,
  loginSignal: boolean,
  enricher?: (data: T[]) => Promise<T[]>
) {
  useEffect(() => {
    if (!user) {
      // console.log("there was no user");
      return;
    }
    const fetchData = async () => {
      try {
        let ret = await getter(user);
        // If an enricher function is provided, enrich the data
        if (enricher) {
          ret = await enricher(ret);
        }
        setter(ret);
        console.log("Fetched:", ret);
      } catch (err) {
        console.error("Error fetching:", err);
      }
    };
    fetchData();
  }, [loginSignal]);
}

export default function TaskPage() {

  const [taskData, setTaskData] = useState<Task[]>([]);
  const [membershipData, setMembershipData] = useState<Membership[]>([]);
  const [projectData, setProjectData] = useState<Project[]>([]);

  const [showFilterPopup, setShowFilterPopup] = useState(false);
  const [selectedClubs, setSelectedClubs] = useState<string[]>([]);
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);

  const { user, isAuthenticated } = useAuthCtx();

  useFetchData(getUserTasks, setTaskData, user, isAuthenticated, enrichTasksWithSubtasks as any);
  useFetchData(getUserMemeberships, setMembershipData, user, isAuthenticated);
  useFetchData(getUserProjects, setProjectData, user, isAuthenticated);

  // Refresh function for tasks
  const refreshTasks = async () => {
    if (user) {
      try {
        const tasks = await getUserTasks(user);
        // Enrich tasks with full subtask data
        const enrichedTasks = await enrichTasksWithSubtasks(tasks);
        setTaskData(enrichedTasks);
      } catch (err) {
        console.error('Failed to refresh tasks:', err);
      }
    }
  };

  const userClubs: string[] = membershipData.reduce<string[]>((acc, membership) =>
    acc.includes(membership.club) ? acc : [...acc, membership.club], []);

  const userProjects: string[] = projectData.reduce<string[]>((acc, project) =>
    acc.includes(project.project) ? acc : [...acc, project.project], []);

  const filteredTasks = taskData.filter(task => {
    const clubMatch =
      selectedClubs.length === 0 || selectedClubs.includes(task.club_name);
    const projectMatch =
      selectedProjects.length === 0 || selectedProjects.includes(task.task_project);
    return clubMatch && projectMatch;
  })

  console.log(`FILTERED TASKS: ${filteredTasks}`)

  return (
    <div className="flex flex-col flex-1">
      <div className="relative p-3">
        <h1 className="text-2xl font-bold text-center text-white mix-blend-difference">My Tasks</h1>
        <button
          onClick={() => setShowFilterPopup(true)}
          className="text-white mix-blend-difference absolute right-0
                     top-1/2 transform -translate-y-1/2 px-3 py-1 
                     border border-gray-400 rounded hover:shadow-lg hover:border-black transition-all 
                     duration-200 hover:cursor-pointer"
        >
          Filter Tasks
        </button>
        {showFilterPopup && (
          <FilterPopup
            clubs={userClubs}
            projects={userProjects}
            taskData={taskData}
            setSelectedClubs={setSelectedClubs}
            setSelectedProjects={setSelectedProjects}
            onClose={() => (setShowFilterPopup(false))}>
          </FilterPopup>
        )}
      </div>
      <div>
        <Tabs
          tabs={[
            {
              id: "kanban",
              title: "Kanban",
              content:
                <div className="flex flex-1 justify-evenly gap-4">
                  <KanBanList status="todo" taskData={filteredTasks} onTaskModified={refreshTasks} />
                  <KanBanList status="in-progress" taskData={filteredTasks} onTaskModified={refreshTasks} />
                  <KanBanList status="done" taskData={filteredTasks} onTaskModified={refreshTasks} />
                </div>
            }, {
              id: "tasks",
              title: "Tasks",
              content:
                <div className="flex flex-col gap-2">
                  <TaskList status="todo" taskData={filteredTasks} onTaskModified={refreshTasks} />
                  <TaskList status="in-progress" taskData={filteredTasks} onTaskModified={refreshTasks} />
                  <TaskList status="done" taskData={filteredTasks} onTaskModified={refreshTasks} />
                </div>
            }
          ]}>
        </Tabs>
      </div>
    </div>
  )
}

interface FilterPopupProps {
  clubs: string[];
  projects: string[];
  taskData: Task[];
  setSelectedClubs: React.Dispatch<React.SetStateAction<string[]>>
  setSelectedProjects: React.Dispatch<React.SetStateAction<string[]>>
  onClose: () => void;
}

function FilterPopup({ clubs, projects, taskData, setSelectedClubs, setSelectedProjects, onClose }: FilterPopupProps) {
  const [localClubs, setLocalClubs] = useState<string[]>([]);
  const [localProjects, setLocalProjects] = useState<string[]>([]);

  // Create a mapping of project -> clubs (a project can belong to multiple clubs)
  const projectToClubs = new Map<string, Set<string>>();
  taskData.forEach(task => {
    if (!projectToClubs.has(task.task_project)) {
      projectToClubs.set(task.task_project, new Set());
    }
    projectToClubs.get(task.task_project)!.add(task.club_name);
  });

  // Check if a project should be enabled (not greyed out)
  const isProjectEnabled = (project: string): boolean => {
    if (localClubs.length === 0) return true; // No clubs selected, all projects enabled
    const projectClubs = projectToClubs.get(project);
    if (!projectClubs) return false;
    // Project is enabled if it belongs to at least one selected club
    return Array.from(projectClubs).some(club => localClubs.includes(club));
  };

  // Automatically deselect projects that are no longer enabled when clubs change
  useEffect(() => {
    if (localClubs.length > 0) {
      const validProjects = localProjects.filter(project => isProjectEnabled(project));
      if (validProjects.length !== localProjects.length) {
        setLocalProjects(validProjects);
      }
    }
  }, [localClubs]);

  const toggleSelection = (item: string, selected: string[], setSelected: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    if (selected.includes(item)) {
      setSelected(selected.filter((i) => i !== item));
    } else {
      setSelected([...selected, item]);
    }
  };

  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-black/30 flex justify-center items-center z-[70]">
      <div className="bg-white p-6 rounded-2xl shadow-xl w-fit max-w-2xl">
        <h2 className="text-xl font-bold mb-6 text-center">Filter Tasks</h2>

        {/* Two-column layout */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          {/* Clubs */}
          <div>
            <h3 className="font-semibold mb-3 text-center">Clubs</h3>
            <div className="flex flex-col items-center gap-2">
              {clubs.map((club) => (
                <button
                  key={club}
                  className="w-44 p-2 border rounded-lg flex justify-between items-center 
                             bg-gray-50 hover:shadow-md hover:border-gray-400 transition-all"
                  onClick={() => toggleSelection(club, localClubs, setLocalClubs)}
                >
                  <span className="font-medium text-sm break-words text-left flex-1">{club}</span>
                  {localClubs.includes(club) && (
                    <FontAwesomeIcon icon={faCheck} className="text-blue-500 text-sm ml-2 flex-shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Projects */}
          <div>
            <h3 className="font-semibold mb-3 text-center">Projects</h3>
            <div className="flex flex-col items-center gap-2">
              {projects.map((project) => {
                const enabled = isProjectEnabled(project);
                return (
                  <button
                    key={project}
                    disabled={!enabled}
                    className={`w-44 p-2 border rounded-lg flex justify-between items-center transition-all
                               ${enabled
                        ? 'bg-gray-50 hover:shadow-md hover:border-gray-400 cursor-pointer'
                        : 'bg-gray-200 opacity-50 cursor-not-allowed border-gray-300'}`}
                    onClick={() => enabled && toggleSelection(project, localProjects, setLocalProjects)}
                  >
                    <span className={`font-medium text-sm break-words text-left flex-1 ${!enabled ? 'text-gray-400' : ''}`}>
                      {project}
                    </span>
                    {localProjects.includes(project) && enabled && (
                      <FontAwesomeIcon icon={faCheck} className="text-blue-500 text-sm ml-2 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-center gap-4">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-lg hover:bg-gray-100 transition"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              setSelectedClubs(localClubs);
              setSelectedProjects(localProjects);
              onClose();
            }}
            className="px-5 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}