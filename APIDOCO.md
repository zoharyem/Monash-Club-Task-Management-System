Below are all the endpoints, their available methods, the data they expect and any return values
- **Content-Type:** application/json

most of these need some method to allow updating data... by that i mean all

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

## /api/user/\<username\>/projects
all projects the user is in seems to work now I need t

### get `/api/user/eagle/projects`
```json
```

## /api/user/\<username\>/\<club_slug\>/projects
all projects for a specific club

## /api/user/\<username\>/\<club_slug\>/\<project_name\>/
specific project

## /api/user/\<username\>/projects/tasks
all the tasks assigned to the user

## /api/user/\<username\>/\<club_slug\>/\<project_name\>/tasks
all tasks for a specific project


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
