# Week 10 Demo Commands

This document explains how to use the demo commands for the Monash Club Task Management system.

## Available Commands

### 1. `python manage.py week10demo --reset`

This command creates a comprehensive demo database with realistic data for demonstration purposes.

**Features:**
- Resets the database (if `--reset` flag is used)
- Creates realistic clubs with proper names and descriptions
- Sets up proper user permissions (club admins are automatically project admins)
- Creates projects with varying completion levels
- Generates tasks with realistic due dates (past, present, and future)
- Creates events and other related data
- All users have password `123` for easy demo access

**Usage:**
```bash
# Reset database and create demo data
python manage.py week10demo --reset

# Create demo data without resetting (adds to existing data)
python manage.py week10demo
```

### 2. `python manage.py demostatus`

This command shows the current status of the demo database.

**Features:**
- Shows user counts and details
- Displays club information with admin counts
- Lists projects (active and archived)
- Shows task distribution by status
- Displays event information
- Shows project completion rates

**Usage:**
```bash
python manage.py demostatus
```

## Demo User Accounts

All users have the password `123` for easy demonstration:

### Club Admins
- **clubadmin** - Sarah Johnson (admin of Engineering Society, Robotics Society, Cybersecurity Club)
- **admin2** - Michael Chen (admin of Computer Science Club, Data Science Group, Robotics Society)

### Project Admins
- **projectadmin** - Emma Williams (project admin of specific projects)
- **projlead** - David Brown (project admin of specific projects)

### Regular Members
- **member1** - Jessica Davis
- **member2** - James Wilson
- **member3** - Lisa Anderson
- **member4** - Robert Taylor
- **member5** - Maria Garcia
- **member6** - Kevin Martinez

## Demo Data Overview

### Clubs Created
1. **Monash Engineering Society** - Promoting engineering excellence and innovation
2. **Monash Computer Science Club** - Connecting CS students through competitions and meetups
3. **Monash Robotics Society** - Exploring robotics, AI, and automation
4. **Monash Data Science Group** - Advancing data science and ML through collaboration
5. **Monash Cybersecurity Club** - Protecting digital infrastructure through ethical hacking

### Projects Created
Each club has 2-3 projects with varying completion levels:
- **Smart Campus IoT Network** (75% complete)
- **Monash Hackathon 2024** (95% complete)
- **Autonomous Drone Project** (30% complete)
- **Security Awareness Campaign** (90% complete)
- And many more...

### Task Distribution
- Tasks are distributed across different statuses based on project completion
- Mix of overdue, current, and future due dates
- Realistic task names and descriptions
- Some tasks have subtasks

### Permission Structure
- Club admins automatically become admins of all projects in their clubs
- Project admins can be assigned to specific projects
- Regular members are added to projects as needed
- All permissions follow the established rules

## Demo Scenarios

### 1. Club Admin Experience
- Login as `clubadmin` or `admin2`
- Navigate to club admin dashboard
- View all projects in their clubs
- Create new projects
- Archive completed projects
- Manage club members

### 2. Project Admin Experience
- Login as `projectadmin` or `projlead`
- View projects they're admin of
- Manage project tasks and members
- Update project status

### 3. Regular Member Experience
- Login as any `member1-6`
- View assigned projects and tasks
- Update task status
- Participate in project activities

## Quick Start

1. **Reset and create demo data:**
   ```bash
   python manage.py week10demo --reset
   ```

2. **Check the status:**
   ```bash
   python manage.py demostatus
   ```

3. **Start the development server:**
   ```bash
   python manage.py runserver
   ```

4. **Login with any demo account (password: 123)**

## Notes

- The demo data is designed to look realistic and show the system in active use
- Project completion percentages are calculated based on task status distribution
- Some projects are automatically archived when they reach 100% completion
- Tasks have realistic due dates to demonstrate overdue task handling
- The permission system ensures club admins have proper access to all club projects
