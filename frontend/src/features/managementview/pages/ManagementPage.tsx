import { Club, Membership, Project, User } from "@/features/auth/types";
import { Tabs } from "@/shared/components/Tab"
import { useEffect, useState } from "react";
import { getUserClubs, getUserProjects, getUserMemeberships } from "../api/managementAPI";
import { useAuthCtx } from "@/features/auth/AuthProvider";

export function useFetchData<T>(
  getter: (user: User) => Promise<T[]>,
  setter: (data: T[]) => void,
  user: User | null,
  loginSignal: boolean
) {
  useEffect(() => {
    if(!user){
      // console.log("there was no user");
      return;
    }
    const fetchData = async () => {
      try {
        const ret = await getter(user);
        setter(ret);
        console.log("Fetched:", ret);
      } catch (err) {
        console.error("Error fetching:", err);
      }
    };
    fetchData();
  }, [loginSignal]);
}

export default function ManagementPage() {

    const [projectData, setProjectData] = useState<Project[]>([]);
    const [clubData, setClubData] = useState<Membership[]>([]);
    
    const { user, isAuthenticated } = useAuthCtx();

    useFetchData(getUserProjects, setProjectData, user, isAuthenticated);
    useFetchData(getUserMemeberships, setClubData, user, isAuthenticated);

    return (
        <div>
            <Tabs tabs = {[
                {
                    id: "clubs",
                    title: "clubs",
                    content: <div> <Clubs clubs={clubData}/>
                             </div>
                }, {
                    id: "projects",
                    title: "projects",
                    content: <div> <Projects projects={projectData}/>
                             </div>
                }
            ]}>
            </Tabs>
        </div>
    )
}

interface ClubsProps {
    clubs: Membership []
    onClubClick?: (club: Membership) => void;
}

function Clubs({ clubs, onClubClick }: ClubsProps) {
  return (
    <div className="w-64 flex flex-col space-y-3 overflow-y-auto">
      {clubs.map((club) => (
        <button
          key={club.club}
          onClick={() => onClubClick?.(club)}
          className="flex flex-col w-full p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-200 transition text-left"
        >
          <h3 className="text-sm font-medium text-gray-900">
            {club.club}
          </h3>
          <p className="mt-1 text-xs text-gray-600 line-clamp-2">
            Lorem ipsum dolor sit amet consectetur adipiscing elit.
          </p>
        </button>
      ))}
    </div>
  );
}

interface ProjectProps {
    projects: Project []
    onClubClick?: (project: Project) => void;
}

function Projects({ projects, onClubClick }: ProjectProps) {
  return (
    <div className="w-64 flex flex-col space-y-3 overflow-y-auto">
      {projects.map((project) => (
        <button
          key={project.id}
          onClick={() => onClubClick?.(project)}
          className="flex flex-col w-full p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-200 transition text-left"
        >
          <h3 className="text-sm font-medium text-gray-900 text-left">
            {project.project}
          </h3>
          {project.project && (
            <p className="mt-1 text-xs text-gray-600 text-left line-clamp-2">
              Lorem ipsum dolor sit amet consectetur adipiscing elit.
            </p>
          )}
        </button>
      ))}
    </div>
  );
}