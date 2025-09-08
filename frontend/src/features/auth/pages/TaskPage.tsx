import { useEffect, useState } from "react";
import { getUserClubs, getUserProjects, getUserTasks, getUserMemeberships } from "../api/tasksAPI";
import { KanBanList, TaskList } from "../components/TaskLists";
import { User, Task, Club, Project, Membership } from "../types";
import { faCheck} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Tabs } from "@/shared/components/Tab"
import { getCookie } from "@/shared/lib/cookies";
import { useAuthCtx } from "../AuthProvider";

// const u: User = {
//         username: "eenow_1",
//         first_name: "iain",
//         last_name: "hill-lynch",
//         email: "@example.org"
//     } // test user
    


export function TaskPage() {
  
  const [showFilterPopup, setShowFilterPopup] = useState(false);
  const [taskData, setTaskData] = useState<Task[]>([]);
  const [membershipData, setMembershipData] = useState<Membership[]>([]);
  const [projectData, setProjectData] = useState<Project[]>([]);
  const [selectedClubs, setSelectedClubs] = useState<string[]>([]);
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]); 
  const { user } = useAuthCtx();
  
  async function useFetchData<T>(
    getter: (user: User) => Promise<T[]>,
    setter: (data: T[]) => void,
    user: User
  ) {
    const fetchData = async () => {
      try {
        const ret = await getter(user);
        setter(ret);
        console.log("Fetched:", ret);
      } catch (err) {
        console.error("Error fetching:", err);
      }
       };
       await fetchData();
      }
      useEffect(
        () => {
          if(!user){
            return;
          }
          useFetchData(getUserTasks, setTaskData, user);
          useFetchData(getUserMemeberships, setMembershipData, user);
          useFetchData(getUserProjects, setProjectData, user);
        }, [taskData, membershipData, projectData, user]);
      if(!user){
        return (<></>);
      }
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

    return (
        <div className ="flex flex-col flex-1">
            <div className="relative p-3">
                <h1 className="text-2xl font-bold text-center">My Tasks</h1>
                <button
                    onClick={() => setShowFilterPopup(true)}
                    className="absolute right-0 top-1/2 transform -translate-y-1/2 px-3 py-1 border border-gray-400 rounded hover:shadow-lg hover:border-black transition-all duration-200"
                >
                    Filter Tasks
                </button>
                {showFilterPopup && (
                    <FilterPopup 
                        clubs={userClubs}
                        projects={userProjects}
                        setSelectedClubs={setSelectedClubs}
                        setSelectedProjects={setSelectedProjects}
                        onClose={() => (setShowFilterPopup(false))}>
                    </FilterPopup>
                )}
            </div>
            <div>
              <Tabs 
              tabs = {[
                {
                  id: "kanban", 
                  title: "Kanban", 
                  content: 
                  <div className="flex flex-1 justify-evenly gap-4"> 
                    <KanBanList status="todo" taskData={filteredTasks} /> 
                    <KanBanList status="in-progress" taskData={filteredTasks} />
                    <KanBanList status="done" taskData={filteredTasks} /> 
                  </div>
                  }, {
                    id: "tasks", 
                    title: "Tasks", 
                    content: 
                    <div className="flex flex-col gap-2"> 
                      <TaskList status="todo" taskData={filteredTasks} /> 
                      <TaskList status="in-progress" taskData={filteredTasks} />
                      <TaskList status="done" taskData={filteredTasks} /> 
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
  setSelectedClubs: React.Dispatch<React.SetStateAction<string[]>>
  setSelectedProjects: React.Dispatch<React.SetStateAction<string[]>>
  onClose: () => void;
}

function FilterPopup({ clubs, projects, setSelectedClubs, setSelectedProjects, onClose }: FilterPopupProps)  {
    const [localClubs, setLocalClubs] = useState<string[]>([]);
    const [localProjects, setLocalProjects] = useState<string[]>([]);

    const toggleSelection = (item: string, selected: string[], setSelected: React.Dispatch<React.SetStateAction<string[]>>
    ) => {
        if (selected.includes(item)) {
            setSelected(selected.filter((i) => i !== item));
        } else {
            setSelected([...selected, item]);
        }
    };
    return (
    <div className="fixed inset-0 backdrop-blur-sm bg-black/30 flex justify-center items-center">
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
                  <span className="font-medium text-sm truncate">{club}</span>
                  {localClubs.includes(club) && (
                    <FontAwesomeIcon icon={faCheck} className="text-blue-500 text-sm" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Projects */}
          <div>
            <h3 className="font-semibold mb-3 text-center">Projects</h3>
            <div className="flex flex-col items-center gap-2">
              {projects.map((project) => (
                <button
                  key={project}
                  className="w-44 p-2 border rounded-lg flex justify-between items-center 
                             bg-gray-50 hover:shadow-md hover:border-gray-400 transition-all"
                  onClick={() =>
                    toggleSelection(project, localProjects, setLocalProjects)
                  }
                >
                  <span className="font-medium text-sm truncate">{project}</span>
                  {localProjects.includes(project) && (
                    <FontAwesomeIcon icon={faCheck} className="text-blue-500 text-sm" />
                  )}
                </button>
              ))}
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

interface AddTaskPopupProps {
  clubs: string[];
  projects: string[];
  setSelectedClubs: React.Dispatch<React.SetStateAction<string[]>>
  setSelectedProjects: React.Dispatch<React.SetStateAction<string[]>>
  onClose: () => void;
}