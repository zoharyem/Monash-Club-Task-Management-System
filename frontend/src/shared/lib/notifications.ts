import { Task, Project } from '../../features/dashboard/api/taskApi';

export interface Notification {
    id: string;
    type: string;
    title: string;
    message: string;
    created_at: string;
    club_name?: string;
    club_slug?: string;
    project_name?: string;
    project_id?: number;
    task_name?: string;
    task_id?: number;
    is_dismissed: boolean;
    membership_id?: number;
}

export interface NotificationData {
    tasks: Task[];
    projects: Project[];
    userMemberships: {
        club_memberships: any[];
        project_memberships: any[];
    };
}

class NotificationService {
    private static instance: NotificationService;
    private notifications: Notification[] = [];
    private dismissedNotifications: Set<string> = new Set();

    private constructor() {
        this.loadDismissedNotifications();
    }

    static getInstance(): NotificationService {
        if (!NotificationService.instance) {
            NotificationService.instance = new NotificationService();
        }
        return NotificationService.instance;
    }

    private loadDismissedNotifications(): void {
        const stored = localStorage.getItem('dismissed_notifications');
        if (stored) {
            this.dismissedNotifications = new Set(JSON.parse(stored));
        }
    }

    private saveDismissedNotifications(): void {
        localStorage.setItem('dismissed_notifications', JSON.stringify([...this.dismissedNotifications]));
    }

    generateNotifications(data: NotificationData): Notification[] {
        const notifications: Notification[] = [];



        // 1. Club Membership Notifications
        data.userMemberships.club_memberships.forEach(membership => {
            // New club member notification
            if (membership.is_new_member) {
                const notificationId = `club_new_member_${membership.id}`;
                if (!this.dismissedNotifications.has(notificationId)) {
                    notifications.push({
                        id: notificationId,
                        type: 'club_new_member',
                        title: 'Welcome to Club!',
                        message: `You have been added to ${membership.club_name}`,
                        created_at: membership.joined || new Date().toISOString(),
                        club_name: membership.club_name,
                        club_slug: membership.club_slug,
                        membership_id: membership.id,
                        is_dismissed: false
                    });
                }
            }

            // Club role change notification
            if (membership.status_changed) {
                const isAdmin = membership.roles.some((role: string) =>
                    role.toLowerCase().includes('admin') ||
                    role.toLowerCase().includes('owner')
                );
                const notificationId = `club_status_changed_${membership.id}`;
                if (!this.dismissedNotifications.has(notificationId)) {
                    notifications.push({
                        id: notificationId,
                        type: 'club_status_changed',
                        title: isAdmin ? 'Promoted in Club!' : 'Club Role Changed',
                        message: isAdmin
                            ? `You have been promoted to admin in ${membership.club_name}`
                            : `Your role in ${membership.club_name} has been changed`,
                        created_at: new Date().toISOString(),
                        club_name: membership.club_name,
                        club_slug: membership.club_slug,
                        membership_id: membership.id,
                        is_dismissed: false
                    });
                }
            }
        });

        // 2. Project Membership Notifications
        data.userMemberships.project_memberships.forEach(membership => {
            // New project member notification
            if (membership.is_new_member) {
                const notificationId = `project_new_member_${membership.id}`;
                if (!this.dismissedNotifications.has(notificationId)) {
                    notifications.push({
                        id: notificationId,
                        type: 'project_new_member',
                        title: 'Added to Project!',
                        message: `You have been added to project "${membership.project_name}" in ${membership.club_name}`,
                        created_at: new Date().toISOString(),
                        project_name: membership.project_name,
                        project_id: membership.project_id,
                        club_name: membership.club_name,
                        club_slug: membership.club_slug,
                        membership_id: membership.id,
                        is_dismissed: false
                    });
                }
            }

            // Project role change notification
            if (membership.status_changed) {
                const isAdmin = membership.roles.some((role: string) =>
                    role.toLowerCase().includes('admin') ||
                    role.toLowerCase().includes('owner')
                );
                const notificationId = `project_status_changed_${membership.id}`;
                if (!this.dismissedNotifications.has(notificationId)) {
                    notifications.push({
                        id: notificationId,
                        type: 'project_status_changed',
                        title: isAdmin ? 'Promoted in Project!' : 'Project Role Changed',
                        message: isAdmin
                            ? `You have been promoted to admin in project "${membership.project_name}"`
                            : `Your role in project "${membership.project_name}" has been changed`,
                        created_at: new Date().toISOString(),
                        project_name: membership.project_name,
                        project_id: membership.project_id,
                        club_name: membership.club_name,
                        club_slug: membership.club_slug,
                        membership_id: membership.id,
                        is_dismissed: false
                    });
                }
            }
        });

        // Sort by created_at (most recent first)
        notifications.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

        this.notifications = notifications;
        return notifications;
    }

    async dismissNotification(notificationId: string, username: string): Promise<void> {
        // Find the notification to get its type and membership_id
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification && notification.membership_id) {
            try {
                // Import the API function dynamically to avoid circular imports
                const { dismissNotification } = await import('../../features/dashboard/api/taskApi');
                await dismissNotification(username, notification.type, notification.membership_id);
            } catch (error) {
                console.error('Failed to dismiss notification via API:', error);
            }
        }

        this.dismissedNotifications.add(notificationId);
        this.saveDismissedNotifications();

        // Remove from current notifications
        this.notifications = this.notifications.filter(n => n.id !== notificationId);
    }

    dismissAllNotifications(): void {
        this.notifications.forEach(notification => {
            this.dismissedNotifications.add(notification.id);
        });
        this.saveDismissedNotifications();
        this.notifications = [];
    }

    getNotifications(): Notification[] {
        return this.notifications;
    }

    getNotificationCount(): number {
        return this.notifications.length;
    }

    // Method to add custom notifications (for testing or specific events)
    addCustomNotification(notification: Omit<Notification, 'id' | 'created_at' | 'is_dismissed'>): void {
        const customNotification: Notification = {
            ...notification,
            id: `custom_${Date.now()}`,
            created_at: new Date().toISOString(),
            is_dismissed: false
        };

        if (!this.dismissedNotifications.has(customNotification.id)) {
            this.notifications.unshift(customNotification);
        }
    }

    // Method to create test notifications
    createTestNotifications(): void {
        const testNotifications = [
            {
                type: 'project_added',
                title: 'Added to Project',
                message: 'You have been added to project "Test Project" in Academic Research Circle',
                club_name: 'Academic Research Circle',
                club_slug: 'academic-research-circle',
                project_name: 'Test Project',
                project_id: 1
            },
            {
                type: 'task_due_today',
                title: 'Task Due Today',
                message: 'Task "Complete documentation" is due today in Test Project',
                task_name: 'Complete documentation',
                task_id: 1,
                project_name: 'Test Project',
                project_id: 1,
                club_name: 'Academic Research Circle',
                club_slug: 'academic-research-circle'
            },
            {
                type: 'task_overdue',
                title: 'Overdue Task',
                message: 'Task "Review code" is 2 day(s) overdue in Test Project',
                task_name: 'Review code',
                task_id: 2,
                project_name: 'Test Project',
                project_id: 1,
                club_name: 'Academic Research Circle',
                club_slug: 'academic-research-circle'
            }
        ];

        testNotifications.forEach(notification => {
            this.addCustomNotification(notification);
        });
    }

    // Method to trigger notifications when tasks are updated
    onTaskStatusChanged(task: Task, oldStatus: string, newStatus: string): void {
        if (oldStatus !== 'done' && newStatus === 'done') {
            this.addCustomNotification({
                type: 'task_completed',
                title: 'Task Completed',
                message: `Task "${task.task_name}" has been marked as completed`,
                task_name: task.task_name,
                task_id: task.id,
                project_name: task.task_project_name || task.task_project,
                project_id: task.task_project_id,
                club_name: task.club_name,
                club_slug: task.club_slug
            });
        }
    }

    // Method to trigger notifications when projects are created
    onProjectCreated(project: Project): void {
        this.addCustomNotification({
            type: 'project_created',
            title: 'New Project Created',
            message: `A new project "${project.project_name}" has been created in ${project.club}`,
            project_name: project.project_name,
            project_id: project.id,
            club_name: project.club,
            club_slug: project.club_slug || ''
        });
    }
}

export const notificationService = NotificationService.getInstance();
