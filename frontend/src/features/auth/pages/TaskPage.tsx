import { useEffect, useState } from "react";
import { getUserTasks } from "../api/tasksAPI";
import { KanBanList } from "../components/KanBanList";
import { User, Task } from "../types";

export function TaskPage() {
    const u: User = {id :1, name: "eenow_1", email: "email"} // test user
    const [taskData, setTaskData] = useState<Task[]>([]); 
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

    const [selectedClub, setSelectedClub] = useState<String[]>([]);
    const [selectedProject, setSelectedProject] = useState<String[]>([]); 

    const filteredTasks = taskData.filter(task => {
        const clubMatch =
            selectedClub.length === 0 || selectedClub.includes(task.club_name);
        const projectMatch =
            selectedProject.length === 0 || selectedProject.includes(task.task_project);
        return clubMatch && projectMatch;
    })

    return (
        <div className ="flex flex-col flex-1">
            <h1 className="text-2xl font-bold text-center p-3">My Tasks</h1>
            <div className="flex flex-1 justify-evenly gap-4"> 
                <KanBanList status="todo" taskData={filteredTasks} /> 
                <KanBanList status="in-progress" taskData={filteredTasks} />
                <KanBanList status="done" taskData={filteredTasks} /> 
            </div>
        </div>
    )
}