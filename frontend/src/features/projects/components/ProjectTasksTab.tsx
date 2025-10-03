import React, { useEffect, useState } from 'react';
import { KanBanList } from '../../taskviews/components/TaskLists';
import { Task } from '../../auth/types';
import { api } from '../../../shared/lib/api';
import { addRecentTask } from '../../../shared/lib/recentTasks';

interface ProjectTasksTabProps {
    projectId: number;
    projectName: string;
    clubSlug: string;
}

export const ProjectTasksTab: React.FC<ProjectTasksTabProps> = ({ projectId, projectName, clubSlug }) => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProjectTasks = async () => {
            try {
                setLoading(true);
                // Fetch all tasks for this specific project
                const response = await api.get(`club/${clubSlug}/${projectId}/tasks/`);
                setTasks(response.data);
            } catch (error) {
                console.error('Error fetching project tasks:', error);
                setTasks([]);
            } finally {
                setLoading(false);
            }
        };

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
        <div className="flex flex-1 justify-evenly gap-4" id="project-tasks-container">
            <KanBanList status="todo" taskData={tasks} isAdminView={true} />
            <KanBanList status="in-progress" taskData={tasks} isAdminView={true} />
            <KanBanList status="done" taskData={tasks} isAdminView={true}/>
        </div>
    );
};
