import { Club, Project, User } from "@/features/auth/types";
import { Tabs } from "@/shared/components/Tab"
import { useEffect, useState } from "react";
import { getUserAdminClubs, getUserAdminProjects } from "../api/managementAPI";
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
    const [clubData, setClubData] = useState<Club[]>([]);
    
    const { user, isAuthenticated } = useAuthCtx();

    useFetchData(getUserAdminProjects, setProjectData, user, isAuthenticated);
    useFetchData(getUserAdminClubs, setClubData, user, isAuthenticated);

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
    clubs: Club []
    onClubClick?: (club: Club) => void;
}

function Clubs({ clubs, onClubClick }: ClubsProps) {
  return (
    <div className="w-64 flex flex-col space-y-3 overflow-y-auto">
      {clubs.map((club) => (
        <button
          key={club.club_slug}
          onClick={() => onClubClick?.(club)}
          className="flex flex-col w-full p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-sm transition"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-900">
              {club.club_name}
            </h3>
            <span className="text-xs text-gray-400">
              {new Date(club.create_date).toLocaleDateString()}
            </span>
          </div>
          <p className="mt-1 text-xs text-gray-600 line-clamp-2">
            {club.club_desc}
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
          className="flex flex-col w-full p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-sm transition"
        >
          <h3 className="text-sm font-medium text-gray-900">{project.project}</h3>
          {project.project && (
            <p className="mt-1 text-xs text-gray-600 line-clamp-2">
              {project.project}
            </p>
          )}
        </button>
      ))}
    </div>
  );
}