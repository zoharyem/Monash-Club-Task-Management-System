# API Documentation

Below are all the endpoints, their available methods, the data they expect and any return values
- **Content-Type:** application/json
- **Base URL:** `{DN}/api/`

## Permission Classes

### Basic Role Permissions
| Permission Class | Description |
|------------------|-------------|
| `IsAuthenticated` | User must be logged in |
| `IsOwner` | User must be the owner of the resource |
| `IsClubAdmin` | User must be a club admin |
| `IsClubMember` | User must be a club member |
| `IsProjectAdmin` | User must be a project admin |
| `IsProjectMember` | User must be a project member |

### Combined Permissions
| Permission Class | Description | Use Case |
|------------------|-------------|----------|
| `IsClubAdminOrProjectAdmin` | User must be either a club admin OR a project admin | Project management operations |
| `IsProjectAdminOrClubAdmin` | User must be either a project admin (any project in club) OR club admin | Accessing club resources as project admin |
| `IsClubAdminOrProjectMember` | User must be either a club admin OR a member of any project in the club | General club access |

### Specialized Permissions
| Permission Class | Description | Use Case |
|------------------|-------------|----------|
| `IsClubAdminOrProjectAdminForAddMember` | User must be club admin OR project admin to add members | Member addition operations |
| `IsClubAdminOrProjectAdminReadOnly` | Club admin (full access) OR project admin (read-only) | Read-only operations where project admins can view but not modify |

## Authentication

All endpoints require authentication via token. Include the token in the Authorization header:
```
Authorization: Token your_token_here
```

## Complete Endpoint Reference

| Method | Endpoint | Description | Permissions |
|--------|----------|-------------|-------------|
| POST | `/api/signup/` | Create new user | None |
| POST | `/api/login/` | User login | None |
| POST | `/api/logout/` | User logout | `IsAuthenticated` |
| GET | `/api/user/` | List all users | `IsAuthenticated` |
| GET | `/api/user/<username>/` | Get user details | `IsAuthenticated` |
| GET | `/api/user/<username>/memberships/` | Get user memberships | `IsAuthenticated`, `IsOwner` |
| POST | `/api/user/<username>/dismiss/<type>/<id>/` | Dismiss notification | `IsAuthenticated`, `IsOwner` |
| GET | `/api/club/` | List all clubs | `IsAuthenticated` |
| GET | `/api/club/<club_name>/` | Get club details | `IsAuthenticated` |
| GET | `/api/club/<club_name>/projects/` | List club projects | `IsAuthenticated` |
| GET | `/api/club/<club_name>/members/` | List club members | `IsAuthenticated`, `IsClubAdminOrProjectMember` |
| GET | `/api/club/<club_slug>/invite-codes/` | List invite codes | `IsAuthenticated`, `IsClubAdmin` |
| POST | `/api/club/<club_slug>/invite-codes/` | Create invite code | `IsAuthenticated`, `IsClubAdmin` |
| GET | `/api/club/<club_slug>/members/` | Manage club members | `IsAuthenticated`, `IsClubAdmin` |
| PATCH | `/api/club/<club_slug>/members/<id>/` | Update member status/roles | `IsAuthenticated`, `IsClubAdmin` |
| GET | `/api/club/<club_slug>/project-members/` | Get club members (project admin) | `IsAuthenticated`, `IsProjectAdminOrClubAdmin` |
| POST | `/api/join-club/` | Join club with invite code | `IsAuthenticated` |
| GET | `/api/club/<club_name>/<project_id>/` | Get project details | `IsAuthenticated` |
| GET | `/api/club/<club_name>/<project_id>/members/` | List project members | `IsAuthenticated`, `IsClubAdminOrProjectMember` |
| POST | `/api/club/<club_name>/<project_id>/members/` | Add project member | `IsAuthenticated`, `IsClubAdminOrProjectAdmin` |
| DELETE | `/api/club/<club_slug>/<project_id>/members/<id>/` | Remove project member | `IsAuthenticated`, `IsClubAdminOrProjectAdmin` |
| POST | `/api/club/<club_slug>/<project_id>/promote-admin/` | Promote to admin | `IsAuthenticated`, `IsClubAdminOrProjectAdmin` |
| POST | `/api/club/<club_slug>/<project_id>/demote-admin/` | Demote from admin | `IsAuthenticated`, `IsClubAdminOrProjectAdmin` |
| POST | `/api/club/<club_slug>/<project_id>/add-member/` | Add member to project | `IsAuthenticated`, `IsClubAdminOrProjectAdminForAddMember` |
| GET | `/api/club/<club_name>/<project_id>/tasks/` | List project tasks | `IsAuthenticated` |
| POST | `/api/club/<club_name>/<project_id>/tasks/` | Create project task | `IsAuthenticated` |
| GET | `/api/club/<club_name>/<project_id>/<task_id>/` | Get task details | `IsAuthenticated` |
| PUT | `/api/club/<club_name>/<project_id>/<task_id>/` | Update task | `IsAuthenticated` |
| DELETE | `/api/club/<club_name>/<project_id>/<task_id>/` | Delete task | `IsAuthenticated` |
| GET | `/api/club/<club_name>/<project_id>/events/` | List project events | `IsAuthenticated` |
| POST | `/api/club/<club_name>/<project_id>/events/` | Create project event | `IsAuthenticated` |
| GET | `/api/club/<club_name>/<project_id>/events/<id>/` | Get event details | `IsAuthenticated` |
| PUT | `/api/club/<club_name>/<project_id>/events/<id>/` | Update event | `IsAuthenticated` |
| DELETE | `/api/club/<club_name>/<project_id>/events/<id>/` | Delete event | `IsAuthenticated` |
| GET | `/api/user/<username>/<club_slug>/projects/` | User's club projects | `IsAuthenticated`, `IsOwner` |
| POST | `/api/user/<username>/<club_slug>/projects/` | Create user project | `IsAuthenticated`, `IsOwner` |
| GET | `/api/user/<username>/<club_slug>/<project_id>/` | User project details | `IsAuthenticated`, `IsOwner` |
| PUT | `/api/user/<username>/<club_slug>/<project_id>/` | Update user project | `IsAuthenticated`, `IsOwner` |
| DELETE | `/api/user/<username>/<club_slug>/<project_id>/` | Delete user project | `IsAuthenticated`, `IsOwner` |
| GET | `/api/user/<username>/<club_slug>/<project_id>/tasks/` | User project tasks | `IsAuthenticated`, `IsOwner` |
| POST | `/api/user/<username>/<club_slug>/<project_id>/tasks/` | Create user task | `IsAuthenticated`, `IsOwner` |
| GET | `/api/user/<username>/<club_slug>/<project_id>/<task_pk>/` | User task details | `IsAuthenticated`, `IsOwner` |
| PUT | `/api/user/<username>/<club_slug>/<project_id>/<task_pk>/` | Update user task | `IsAuthenticated`, `IsOwner` |
| DELETE | `/api/user/<username>/<club_slug>/<project_id>/<task_pk>/` | Delete user task | `IsAuthenticated`, `IsOwner` |
| POST | `/api/user/<username>/<club_slug>/<project_id>/<task_pk>/subtasks/` | Create subtask | `IsAuthenticated`, `IsOwner` |

## {DN}/api/signup 

### Post
creates a new user
```json
{
"username" : "eagle", 
"password" : "testtesttest", 
"email" : "test@test.com"
}
```

-> 

```json
{
    "token": "cb8d85cfb0564e9aa9d336fc095ed5be247ff34f",
    "user_id": 3,
    "username": "eagle"
}
```


## {DN}/api/login

### Post 
```json
{
"username" : "eagle",
"password" : "testtesttest"
}
```

-> 

```json
{
    "token": "cb8d85cfb0564e9aa9d336fc095ed5be247ff34f",
    "user_id": 3,
    "username": "eagle"
}
```

## {DN}/api/user
list all the users ?? idk might be useful for data leak purposes

### get
```json
[
    {
        "username": "eenow",
        "first_name": "",
        "last_name": "",
        "email": "[iain@vbn.net](mailto:iain@vbn.net)"
    },
    {
        "username": "iain",
        "first_name": "",
        "last_name": "",
        "email": "[iain@example.com](mailto:iain@example.com)"
    },
    {
        "username": "eagle",
        "first_name": "",
        "last_name": "",
        "email": "[test@test.com](mailto:test@test.com)"
    }
]
```


## {DN}/api/user/\<username\>

### get `/api/user/iain`
```json
{
    "username": "iain",
    "first_name": "",
    "last_name": "",
    "email": "[iain@example.com](mailto:iain@example.com)"
}
```

## {DN}/api/user/\<username\>/memberships

### get `/api/user/iain/memberships`
```json
[
    {
        "user": "iain",
        "club": "Monash Judo",
        "roles": [
            "President"
        ],
        "joined": "2025-08-16"
    },
    {
        "user": "iain",
        "club": "chess club",
        "roles": [
            "member"
        ],
        "joined": "2025-08-16"
    }
]
```

>I have it so you can add memberships from here but i reckon only a club should add members 


## /api/user/\<username\>/\<club_slug\>/projects
all projects for a specific club
### GET `/api/user/alice_admin/tech-innovators-club/projects/`
```json
[
    {
        "id": 35,
        "club": "Tech Innovators Club",
        "project_name": "Digital Project",
        "projet_desc": "Like prepare trouble consider."
    },
    {
        "id": 37,
        "club": "Tech Innovators Club",
        "project_name": "Innovative Platform",
        "projet_desc": "Who call whole forward beyond suddenly between. Address century that wide avoid sit enter."
    }
]
```

### POST `/api/user/alice_admin/tech-innovators-club/projects/

```json
{
    "project_name": "name",
    "projet_desc":"desc 
}
```
->

```json
{
    "id": 38,
    "club": "Academic Research Circle",
    "project_name": "Test create project",
    "projet_desc": "proj"
}
```

## /api/user/\<username\>/\<club_slug\>/\<project_id\>/
specific project
GET `/api/user/alice_admin/academic-research-circle/38/`
```json
{
    "id": 38,
    "club": "Academic Research Circle",
    "project_name": "Test create project",
    "projet_desc": "proj"
}
```
### PUT & PATCH are here for editing




## /api/user/\<username\>/\<club_slug\>/\<project_name\>/tasks
all tasks for a specific project
### GET `api/user/alice_admin/academic-research-circle/38/tasks/`

```json

```


### POST `api/user/alice_admin/academic-research-circle/38/tasks/`
```json
{
"task_status_name":"In Progress",
"task_name":"wort wort wort",
"task_desc":"aragghhghh"
}
```
->
```json
{
    "id": 105,
    "task_user": "alice_admin",
    "club_name": "Academic Research Circle",
    "task_project": "Test create project",
    "task_status": "In Progress",
    "task_name": "wort wort wort",
    "task_desc": "aragghhghh",
    "task_due_date": "2025-09-07",
    "task_subtasks": []
}
```

## /api/user/\<username\>/\<club_slug\>/\<project_name\>/\<task_pk\>
a specific task


## {DN}/api/club
 list of all of the clubs 
 - TODO add permissions so only specific people can add clubs
 - TODO make it so a club comes with predefined roles
 - Anyone making request to `api/club` need to have admin privileges etc 
### Get
```json
[
    {
        "club_name": "Monash Judo",
        "club_desc": "the mon uni judo club!!!",
        "create_date": "2025-08-14",
        "club_slug": ""
    },
    {
        "club_name": "monash judo 2",
        "club_desc": "testing",
        "create_date": "2025-08-14",
        "club_slug": "monash-judo-2"
    }
]
```

### Post
makes a new club
```json
{
    "club_name": "chess club",
    "club_desc": "the monash uni chess club",
}
```

->

```json
{
    "club_name": "chess club",
    "club_desc": "the monash uni chess club",
    "create_date": "2025-08-16",
    "club_slug": "chess-club"
}
```

## {DN}/api/club/\<club_slug\>

### Get `/api/club/chess-club`
```json
{
    "club_name": "chess club",
    "club_desc": "the monash uni chess club",
    "create_date": "2025-08-16",
    "club_slug": "chess-club"
}
```

## {DN}/api/club/\<club_slug\>/roles

### get `/api/club/chess-club/roles`
```json
[
    {
        "role_name": "member",
        "club": "chess club"
    },
    {
        "role_name": "chairman",
        "club": "chess club"
    }
]
```

### Post
```json
{
"role_name" : "chairman"
}
```

-> 
```json
{
    "role_name": "chairman",
    "club": "chess club"
}
```

## {DN}/api/club/\<club_slug\>/members

### Get 
```json
[
    {
        "user": "eagle",
        "club": "chess club",
        "roles": [
            "President"
        ],
        "joined": "2025-08-16"
    },
    {
        "user": "iain",
        "club": "chess club",
        "roles": [
            "member"
        ],
        "joined": "2025-08-16"
    }
]
```

### post
```json
{
"username" : "iain",
"roles" : ["member"]
}
```

-> 
```json
{
    "user": "iain",
    "club": "chess club",
    "roles": [
        "member"
    ],
    "joined": "2025-08-16"
}
```


## {DN}/api/club/\<club_slug\>/projects
the projects a club has

### Get `/api/club/monash-judo-2/projects`
```json

[
    {
        "id": 1,
        "club": "monash judo 2",
        "project_name": "unigames",
        "projet_desc": "training for the 2025 unigames in GC"
    }
]
```

## post
```json
{
"project_name" : "unigames",
"project_description" : "training for the 2025 unigames in GC"
}
```

-> 
```json
    {
        "id": 1,
        "club": "monash judo 2",
        "project_name": "unigames",
        "projet_desc": "training for the 2025 unigames in GC"
    }
```




## {DN}/api/club/\<club_slug\>/\<project_pk\>/
specific project
### Get `/api/club/monash-judo-2/1/`
```json

{
    "id": 1,
    "club": "monash judo 2",
    "project_name": "unigames",
    "projet_desc": "training for the 2025 unigames in GC"
}
```

## {DN}/api/club/\<club_slug\>/\<project_name\>/members

### Get `/api/club/monash-judo-2/1/members`
```json
[
    {
        "id": 1,
        "user": "eagle",
        "project": "unigames",
        "user_role": []
    },
    {
        "id": 2,
        "user": "iain",
        "project": "unigames",
        "user_role": [
            "admin"
        ]
    },
    {
        "id": 3,
        "user": "iain",
        "project": "unigames",
        "user_role": [
            "admin"
        ]
    }
]
```
TODO it allows for duplicates which i need to fix
### Post
```json
{
"username" : "iain",
"user_role" : ["admin"]
}
```

-> 
```json
{
    "id": 2,
    "user": "iain",
    "project": "unigames",
    "user_role": [
        "admin"
    ]
}
```

## {DN}/api/club/\<club_slug\>/\<project_name\>/roles

### Get `/api/club/monash-judo-2/1/roles`
```json
[
    {
        "id": 1,
        "project": "unigames",
        "role_name": "admin"
    }
]
```

## post
```json
{
"role_name" : "admin"
}
```

-> 
```json
    {
        "id": 1,
        "project": "unigames",
        "role_name": "admin"
    }
```

## {DN}/api/club/\<club_slug\>/\<project_name\>/tasks
all the tasks for a project



## {DN}/api/club/\<club_slug\>/\<project_name\>/\<task_pk\>
specific task. ill change this to pk i should also change project_name to pk as well.... 

## {DN}/api/club/\<club_slug\>/\<project_name\>/Events
list all events

## {DN}/api/club/\<club_slug\>/\<project_name\>/\<event_name\>

## Club Admin and Invite Code Endpoints

### GET `/api/user/<username>/memberships/`
Get user's club and project memberships with notification flags. Used to determine admin clubs.

**Response:**
```json
{
    "club_memberships": [
        {
            "id": 1,
            "club_name": "Tech Club",
            "club_slug": "tech-club",
            "is_new_member": false,
            "status_changed": false,
            "roles": ["admin", "member"],
            "joined": "2024-01-15"
        }
    ],
    "project_memberships": [...]
}
```

### GET `/api/club/<club_slug>/invite-codes/`
Get all invite codes for a club (admin only).

**Response:**
```json
[
    {
        "id": 1,
        "code": "ABC12345",
        "club": 1,
        "club_name": "Tech Club",
        "created_by": 1,
        "created_by_username": "admin_user",
        "created_at": "2024-01-15T10:00:00Z",
        "expires_at": "2024-01-22T10:00:00Z",
        "is_used": false,
        "used_by": null,
        "used_by_username": null,
        "used_at": null,
        "is_expired": false
    }
]
```

### POST `/api/club/<club_slug>/invite-codes/`
Create a new invite code for a club (admin only).

**Response:**
```json
{
    "id": 2,
    "code": "XYZ67890",
    "club": 1,
    "club_name": "Tech Club",
    "created_by": 1,
    "created_by_username": "admin_user",
    "created_at": "2024-01-15T10:00:00Z",
    "expires_at": "2024-01-22T10:00:00Z",
    "is_used": false,
    "used_by": null,
    "used_by_username": null,
    "used_at": null,
    "is_expired": false
}
```

### POST `/api/join-club/`
Join a club using an invite code.

**Request:**
```json
{
    "invite_code": "ABC12345"
}
```

**Response:**
```json
{
    "message": "Successfully joined the club!",
    "membership": {
        "id": 1,
        "user": "new_user",
        "club": "Tech Club",
        "roles": ["Member"],
        "joined": "2024-01-15",
        "is_new_member": true,
        "status_changed": true,
        "status": "pending"
    }
}
```

### GET `/api/club/<club_slug>/members/`
Get all club members (admin only).

**Permissions:** `IsAuthenticated`, `IsClubAdmin`

**Response:**
```json
{
    "members": [
        {
            "id": 1,
            "user_id": 1,
            "username": "member1",
            "first_name": "John",
            "last_name": "Doe",
            "email": "john@example.com",
            "status": "active",
            "roles": ["admin"],
            "joined": "2024-01-15"
        }
    ]
}
```

### PATCH `/api/club/<club_slug>/members/<membership_id>/`
Update club member status or roles (admin only).

**Permissions:** `IsAuthenticated`, `IsClubAdmin`

**Request:**
```json
{
    "status": "active",
    "roles": ["admin", "member"]
}
```

**Response:**
```json
{
    "id": 1,
    "user": "member1",
    "club": "Tech Club",
    "roles": ["admin", "member"],
    "joined": "2024-01-15",
    "is_new_member": false,
    "status_changed": true,
    "status": "active"
}
```

## Club Admin Endpoints

### GET `/api/club/<club_slug>/invite-codes/`
Get all invite codes for a club (admin only).

**Permissions:** `IsAuthenticated`, `IsClubAdmin`

**Response:**
```json
[
    {
        "id": 1,
        "code": "ABC12345",
        "club": 1,
        "club_name": "Tech Innovators Club",
        "created_by": 1,
        "created_by_username": "admin_user",
        "created_at": "2024-01-15T10:30:00Z",
        "expires_at": "2024-01-22T10:30:00Z",
        "is_used": false,
        "used_by": null,
        "used_by_username": null,
        "used_at": null,
        "is_expired": false
    }
]
```

### POST `/api/club/<club_slug>/invite-codes/`
Create a new invite code for a club (admin only).

**Permissions:** `IsAuthenticated`, `IsClubAdmin`

**Request:**
```json
{}
```

**Response:**
```json
{
    "id": 2,
    "code": "XYZ67890",
    "club": 1,
    "club_name": "Tech Innovators Club",
    "created_by": 1,
    "created_by_username": "admin_user",
    "created_at": "2024-01-15T10:30:00Z",
    "expires_at": "2024-01-22T10:30:00Z",
    "is_used": false,
    "used_by": null,
    "used_by_username": null,
    "used_at": null,
    "is_expired": false
}
```

## Join Club Endpoints

### POST `/api/join-club/`
Join a club using an invite code.

**Permissions:** `IsAuthenticated`

**Request:**
```json
{
    "invite_code": "ABC12345"
}
```

**Response:**
```json
{
    "message": "Successfully joined the club",
    "membership": {
        "id": 1,
        "user": "new_member",
        "club": "Tech Innovators Club",
        "roles": ["member"],
        "joined": "2024-01-15",
        "status": "pending"
    }
}
```

## Project Admin Endpoints

### GET `/api/club/<club_slug>/project-members/`
Get all club members for project admins (read-only access).

**Permissions:** `IsAuthenticated`, `IsProjectAdminOrClubAdmin`

**Response:**
```json
{
    "members": [
        {
            "id": 1,
            "user_id": 1,
            "username": "member1",
            "first_name": "John",
            "last_name": "Doe",
            "email": "john@example.com",
            "status": "active",
            "roles": ["admin"],
            "joined": "2024-01-15"
        }
    ]
}
```

## Project Management Endpoints

### POST `/api/club/<club_slug>/<project_id>/promote-admin/`
Promote a project member to admin.

**Permissions:** `IsAuthenticated`, `IsClubAdminOrProjectAdmin`

**Request:**
```json
{
    "username": "member_username"
}
```

**Response:**
```json
{
    "message": "User promoted to project admin successfully"
}
```

### POST `/api/club/<club_slug>/<project_id>/demote-admin/`
Demote a project admin to regular member.

**Permissions:** `IsAuthenticated`, `IsClubAdminOrProjectAdmin`

**Request:**
```json
{
    "username": "admin_username"
}
```

**Response:**
```json
{
    "message": "User demoted from project admin successfully"
}
```

### POST `/api/club/<club_slug>/<project_id>/add-member/`
Add a member to a project.

**Permissions:** `IsAuthenticated`, `IsClubAdminOrProjectAdminForAddMember`

**Request:**
```json
{
    "username": "member_username",
    "user_role": ["Member"]
}
```

**Response:**
```json
{
    "message": "Member added to project successfully",
    "membership": {
        "id": 1,
        "user": "member_username",
        "project": "Project Name",
        "user_role": ["Member"]
    }
}
```

### DELETE `/api/club/<club_slug>/<project_id>/members/<membership_id>/`
Remove a member from a project.

**Permissions:** `IsAuthenticated`, `IsClubAdminOrProjectAdmin`

**Response:**
```json
{
    "message": "Member removed from project successfully"
}
```

## User Management Endpoints

### GET `/api/user/<username>/memberships/`
Get user's club and project memberships with notification flags.

**Permissions:** `IsAuthenticated`, `IsOwner`

**Response:**
```json
{
    "club_memberships": [
        {
            "id": 1,
            "club_name": "Tech Innovators Club",
            "club_slug": "tech-innovators-club",
            "is_new_member": false,
            "status_changed": false,
            "roles": ["admin"],
            "joined": "2024-01-15"
        }
    ],
    "project_memberships": [
        {
            "id": 1,
            "project_name": "Web Development",
            "project_id": 1,
            "club_name": "Tech Innovators Club",
            "club_slug": "tech-innovators-club",
            "is_new_member": false,
            "status_changed": false,
            "roles": ["admin"]
        }
    ]
}
```

### POST `/api/user/<username>/dismiss/<notification_type>/<membership_id>/`
Dismiss a notification for a user.

**Permissions:** `IsAuthenticated`, `IsOwner`

**Request:**
```json
{}
```

**Response:**
```json
{
    "message": "Notification dismissed successfully"
}
```

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
    "error": "Invalid request data",
    "details": "Specific error message"
}
```

### 401 Unauthorized
```json
{
    "error": "Authentication credentials were not provided"
}
```

### 403 Forbidden
```json
{
    "error": "You do not have permission to perform this action"
}
```

### 404 Not Found
```json
{
    "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
    "error": "An unexpected error occurred"
}
```