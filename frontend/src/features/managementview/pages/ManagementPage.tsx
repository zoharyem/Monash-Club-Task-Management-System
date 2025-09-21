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
                    content: <div>
                                <p>club management section</p>
                             </div>
                }, {
                    id: "projects",
                    title: "projects",
                    content: <div>
                                <p>project management section</p>
                             </div>
                }
            ]}>
            </Tabs>
        </div>
    )
}

interface ClubsProps {
    clubs: Club []
}

function Clubs({clubs}: ClubsProps) {

} 

interface ProjectProps {
    projects: Project []
}

function Projects({projects}: ProjectProps) {

} 