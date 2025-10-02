import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProjectWithRole, fetchClubSlug } from '../api/projectsApi';
import { Task } from '../../auth/types';
import { api } from '../../../shared/lib/api';

interface ProjectOverviewContentProps {
    project: ProjectWithRole;
}

export const ProjectOverviewContent: React.FC<ProjectOverviewContentProps> = ({ project }) => {
    const navigate = useNavigate();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [members, setMembers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProjectData = async () => {
            try {
                setLoading(true);
                const clubSlug = await fetchClubSlug(project.club);

                if (clubSlug) {
                    // Fetch tasks
                    const tasksResponse = await api.get(`club/${clubSlug}/${project.id}/tasks/`);
                    setTasks(tasksResponse.data);

                    // Fetch members
                    const membersResponse = await api.get(`club/${clubSlug}/${project.id}/members/`);
                    setMembers(membersResponse.data);
                }
            } catch (error) {
                console.error('Error fetching project data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProjectData();
    }, [project.id, project.club]);

    // Calculate task breakdown
    const todoTasks = tasks.filter(task => task.task_status === 'todo');
    const inProgressTasks = tasks.filter(task => task.task_status === 'in-progress');
    const doneTasks = tasks.filter(task => task.task_status === 'done');
    const totalTasks = tasks.length;
    const completionPercentage = totalTasks > 0 ? Math.round((doneTasks.length / totalTasks) * 100) : 0;

    // Calculate overdue tasks
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const overdueTasks = tasks.filter(task => {
        if (task.task_status === 'done') return false;
        if (!task.task_due_date) return false;
        const dueDate = new Date(task.task_due_date);
        dueDate.setHours(0, 0, 0, 0);
        return dueDate < today;
    });

    const handleMembersClick = () => {
        // Switch to members tab
        const membersTab = document.querySelector('[data-tab-id="members"]') as HTMLButtonElement;
        if (membersTab) {
            membersTab.click();
        }
    };

    const handleOverdueTaskClick = (task: Task) => {
        // Switch to tasks tab
        const tasksTab = document.querySelector('[data-tab-id="tasks"]') as HTMLButtonElement;
        if (tasksTab) {
            tasksTab.click();

            // Wait for the tasks tab to load, then trigger the task inspection
            setTimeout(() => {
                // Find the task in the tasks tab and trigger its inspection
                const taskElement = document.querySelector(`[data-task-id="${task.id}"]`);
                if (taskElement) {
                    const inspectButton = taskElement.querySelector('[data-inspect-button]') as HTMLButtonElement;
                    if (inspectButton) {
                        inspectButton.click();
                    }
                }
            }, 100);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-gray-600">Loading project data...</div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Project Description */}
            <div className="bg-yellow-100 dark:bg-yellow-900 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
                    Project Description
                </h3>
                <p className="text-gray-700 dark:text-gray-300 italic">
                    {project.project_desc || 'No description available'}
                </p>
            </div>

            {/* Task Breakdown */}
            <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">
                    Task Breakdown
                </h3>
                <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Progress</span>
                        <span className="text-sm text-gray-500 dark:text-gray-500">{completionPercentage}% Complete</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 flex overflow-hidden">
                        {/* To Do segment - Blue */}
                        {todoTasks.length > 0 && (
                            <div
                                className="bg-blue-500 h-3"
                                style={{ width: `${(todoTasks.length / totalTasks) * 100}%` }}
                            ></div>
                        )}
                        {/* In Progress segment - Yellow */}
                        {inProgressTasks.length > 0 && (
                            <div
                                className="bg-yellow-500 h-3"
                                style={{ width: `${(inProgressTasks.length / totalTasks) * 100}%` }}
                            ></div>
                        )}
                        {/* Done segment - Green */}
                        {doneTasks.length > 0 && (
                            <div
                                className="bg-green-500 h-3"
                                style={{ width: `${(doneTasks.length / totalTasks) * 100}%` }}
                            ></div>
                        )}
                    </div>
                    <div className="flex justify-between mt-3 text-sm">
                        <div className="flex items-center">
                            <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                            <span className="text-gray-600 dark:text-gray-400">{todoTasks.length} To Do</span>
                        </div>
                        <div className="flex items-center">
                            <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                            <span className="text-gray-600 dark:text-gray-400">{inProgressTasks.length} In Progress</span>
                        </div>
                        <div className="flex items-center">
                            <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                            <span className="text-gray-600 dark:text-gray-400">{doneTasks.length} Done</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Content Boxes */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 opacity-60">
                    <h4 className="font-semibold text-gray-600 dark:text-gray-400 mb-2">
                        Upcoming Milestones
                    </h4>
                    <p className="text-gray-500 dark:text-gray-500 italic text-sm">
                        Out of scope for now
                    </p>
                </div>

                <div
                    className="bg-yellow-100 dark:bg-yellow-900 rounded-lg p-4 cursor-pointer hover:bg-yellow-200 dark:hover:bg-yellow-800 transition-colors"
                    onClick={handleMembersClick}
                >
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-3">
                        Member List
                    </h4>
                    <div className="flex flex-wrap gap-2">
                        {members.slice(0, 3).map((member, index) => (
                            <div
                                key={index}
                                className="inline-flex items-center px-3 py-1 bg-white dark:bg-gray-700 rounded-full text-xs font-medium text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600 shadow-sm"
                            >
                                <span className="mr-1">👤</span>
                                <span className="font-medium">{member.user}</span>
                                {member.user_role.length > 0 && (
                                    <span className="ml-1 px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full text-xs">
                                        {member.user_role[0]}
                                    </span>
                                )}
                            </div>
                        ))}
                        {members.length > 3 && (
                            <div className="inline-flex items-center px-3 py-1 bg-gray-100 dark:bg-gray-600 rounded-full text-xs font-medium text-gray-500 dark:text-gray-400 italic">
                                +{members.length - 3} more
                            </div>
                        )}
                        {members.length === 0 && (
                            <div className="text-sm text-gray-500 dark:text-gray-500 italic">
                                No members found
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-yellow-100 dark:bg-yellow-900 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-3">
                        Overdue Tasks
                    </h4>
                    <div className="flex flex-wrap gap-2">
                        {overdueTasks.slice(0, 3).map((task, index) => (
                            <div
                                key={index}
                                className="inline-flex items-center px-3 py-1 bg-red-100 dark:bg-red-900 rounded-full text-xs font-medium text-red-700 dark:text-red-300 border border-red-200 dark:border-red-700 shadow-sm cursor-pointer hover:bg-red-200 dark:hover:bg-red-800 transition-colors"
                                onClick={() => handleOverdueTaskClick(task)}
                                title={`Click to inspect: ${task.task_name}`}
                            >
                                <span className="mr-1">⚠️</span>
                                <span className="truncate max-w-32">
                                    {task.task_name}
                                </span>
                            </div>
                        ))}
                        {overdueTasks.length > 3 && (
                            <div className="inline-flex items-center px-3 py-1 bg-gray-100 dark:bg-gray-600 rounded-full text-xs font-medium text-gray-500 dark:text-gray-400 italic">
                                +{overdueTasks.length - 3} more
                            </div>
                        )}
                        {overdueTasks.length === 0 && (
                            <div className="text-sm text-gray-500 dark:text-gray-500 italic">
                                No overdue tasks
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
