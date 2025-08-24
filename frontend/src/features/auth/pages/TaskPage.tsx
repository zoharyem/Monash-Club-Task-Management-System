import { useEffect, useState } from "react";
import { getUserClubs, getUserProjects, getUserTasks } from "../api/tasksAPI";
import { KanBanList } from "../components/KanBanList";
import { User, Task, Club, Project } from "../types";
import { faCheck} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const u: User = {id :1, name: "eenow_1", email: "email"} // test user

export function TaskPage() {
    const [showFilterPopup, setShowFilterPopup] = useState(false);
    const [taskData, setTaskData] = useState<Task[]>([]);
    const [selectedClubs, setSelectedClubs] = useState<string[]>([]);
    const [selectedProjects, setSelectedProjects] = useState<string[]>([]); 
    // Absract away these functions
    useEffect(() => {
        const fetchData = async () => {
            try {
                const ret = await getUserTasks(u);
                setTaskData(ret);
                console.log("Fetched tasks:", ret);
            } catch (err) {
                console.error("Error fetching tasks:", err);
            }
        };
        fetchData();
    }, []);

    // useEffect(() => {
    //     const fetchData = async () => {
    //         try {
    //             const ret = await getUserClubs(u);
    //             setClubData(ret);
    //             console.log("Fetched clubs:", ret);
    //         } catch (err) {
    //             console.error("Error fetching clubs:", err);
    //         }
    //     };
    //     fetchData();
    // }, []);

    // useEffect(() => {
    //     const fetchData = async () => {
    //         try {
    //             const ret = await getUserProjects(u);
    //             setprojectData(ret);
    //             console.log("Fetched projects:", ret);
    //         } catch (err) {
    //             console.error("Error fetching projects:", err);
    //         }
    //     };
    //     fetchData();
    // }, []);

    const clubData: string[] = taskData.reduce<string[]>((acc, task) => 
        acc.includes(task.club_name) ? acc : [...acc, task.club_name], []);
    
    const projectData: string[] = taskData.reduce<string[]>((acc, task) => 
        acc.includes(task.task_project) ? acc : [...acc, task.task_project], []);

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
                        clubs={clubData}
                        projects={projectData}
                        setSelectedClubs={setSelectedClubs}
                        setSelectedProjects={setSelectedProjects}
                        onClose={() => (setShowFilterPopup(false))}>
                    </FilterPopup>
                )}
            </div>
            <div className="flex flex-1 justify-evenly gap-4"> 
                <KanBanList status="todo" taskData={filteredTasks} /> 
                <KanBanList status="in-progress" taskData={filteredTasks} />
                <KanBanList status="done" taskData={filteredTasks} /> 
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
    <div className="fixed inset-0 backdrop-blur-xs bg-opacity-90 flex justify-center items-center">
      <div className="bg-white p-6 rounded-lg shadow-lg w-96">
        <h2 className="text-lg font-bold mb-4">Filter Tasks</h2>

        {/* Clubs
        <div className="mb-4">
          <h3 className="font-semibold mb-2">Clubs</h3>
          <div className="gap-2">
            {clubs.map((club) => (
              <button
                key={club.club_name}
                onClick={() =>
                  toggleSelection(club.club_name, localClubs, setLocalClubs)
                }
              >
                club
              </button>
            ))}
          </div>
        </div> */}

        {/* Projects */}
        <div className="mb-4">
        <h3 className="font-semibold mb-2">Projects</h3>
            <div className="flex flex-col gap-2">
                {projects.map((project) => (
                <button
                    key={project}
                    className={`w-48 p-2 border rounded text-left flex justify-between items-center transition-all
                    bg-gray-100 hover:shadow hover:border-black`}
                    onClick={() => toggleSelection(project, localProjects, setLocalProjects)}
                >
                    <div className="font-semibold text-sm truncate">{project}</div>
                    {localProjects.includes(project) && (
                        <span className="w-5 flex justify-end" >
                            <FontAwesomeIcon icon={faCheck} className="text-blue-500" size = "sm" />
                        </span>
                    )}
                </button>
                ))}
            </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded hover:bg-gray-200"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              setSelectedClubs(localClubs);
              setSelectedProjects(localProjects);
              onClose();
            }}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}