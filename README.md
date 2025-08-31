# Monash Club Task Management

A full-stack web application for managing tasks within Monash University clubs, built with Django (backend) and React (frontend).

## Architecture Overview

The application consists of two main components:
- **Backend**: Django REST API with PostgreSQL/SQLite database support
- **Frontend**: React application built with Vite, served by Django in production

## Environment Configuration

### Local Development

The app automatically detects local development and configures itself accordingly:

#### Backend (Django)
```sh
cd rest
# activate python venv
source .venv/bin/activate # On Windows: .venv\Scripts\activate
cd src/
python3 manage.py runserver
```

**Local Database**: Uses SQLite by default (`db.sqlite3`)
- No additional configuration required
- Run `python3 manage.py migrate` to set up initial database schema

#### Frontend (React)
```sh
# ensure backend is already running, open a new terminal
cd frontend/
npm run dev
```

**Local Development Features**:
- Development server runs on `http://localhost:5173`
- Automatic proxy configuration routes `/api` calls to backend at `http://localhost:8000`
- Hot module replacement enabled
- Uses development-specific CORS settings

### Production Deployment

The app automatically switches to production mode when deployed:

#### Backend Production
- **Database**: PostgreSQL (configured via environment variables)
- **Server**: Gunicorn with WSGI
- **Static Files**: Served by Django with WhiteNoise middleware
- **Security**: HTTPS enforced, secure cookies enabled

#### Frontend Production
- **Build**: Static files built to `/frontend/dist` directory
- **Serving**: Django serves the built React app
- **Routing**: All non-API routes serve the React application (SPA routing)

## Database Configuration

### Local Development (SQLite)
- **Default**: No configuration needed
- **File**: `rest/src/db.sqlite3`
- **Command**: `python3 manage.py migrate`

### Production (PostgreSQL)
To switch to PostgreSQL, set these environment variables:
```sh
# Copy example.env to .env and uncomment PGHOST
PGHOST=your-postgres-host
PGUSER=your-username
PGPORT=5432
PGDATABASE=your-database
PGPASSWORD=your-password
```

**Note**: When `PGHOST` is set, Django automatically switches from SQLite to PostgreSQL.

## Environment Variables

### Backend (.env file)
```sh
# Database (optional - defaults to SQLite if not set)
PGHOST=your-postgres-host
PGUSER=your-username
PGPORT=5432
PGDATABASE=your-database
PGPASSWORD=your-password

# Django settings
CLOUD_HOST=your-production-domain
```

### Frontend
The frontend automatically detects the environment:
- **Local**: Uses proxy to backend at `localhost:8000`
- **Production**: Uses `VITE_API_URL` environment variable

## Deployment

### Docker Deployment
The application includes a multi-stage Dockerfile that:
1. Builds the React frontend
2. Sets up the Python backend
3. Combines both into a single production image

**Production Command**:
```sh
gunicorn --bind=0.0.0.0 --timeout 600 src.wsgi --chdir src
```

### Azure Deployment
- Configured for Azure Container Apps
- Uses GitLab CI/CD for automated deployment
- Environment variables configured through Azure environment settings

## Development Workflow

1. **Start Backend**: Run Django development server
2. **Start Frontend**: Run Vite development server
3. **API Calls**: Frontend automatically proxies to backend
4. **Database**: Use SQLite for local development
5. **Build**: Frontend builds to `/frontend/dist` for production

## Security Notes

### Local Development
- DEBUG mode enabled
- HTTP cookies allowed
- CORS configured for localhost
- SQLite database (file-based)

### Production
- DEBUG mode disabled
- HTTPS cookies enforced
- CORS restricted to production domains
- PostgreSQL with proper authentication
- Security headers enabled

## Troubleshooting

### Common Issues
1. **Database Connection**: Ensure `.env` file is properly configured for PostgreSQL
2. **CORS Errors**: Check that frontend origin is in `CORS_ALLOWED_ORIGINS`
3. **Static Files**: Run `python3 manage.py collectstatic` in production
4. **Port Conflicts**: Backend uses 8000, Frontend uses 5173

### Reset Local Database
```sh
cd rest/src/
rm db.sqlite3
python3 manage.py migrate
python3 manage.py createsuperuser  # Optional
```

## Getting started

To make it easy for you to get started with GitLab, here's a list of recommended next steps.

Already a pro? Just edit this README.md and make it your own. Want to make it easy? [Use the template at the bottom](#editing-this-readme)!

## Add your files

- [ ] [Create](https://docs.gitlab.com/ee/user/project/repository/web_editor.html#create-a-file) or [upload](https://docs.gitlab.com/ee/user/project/repository/web_editor.html#upload-a-file) files
- [ ] [Add files using the command line](https://docs.gitlab.com/topics/git/add_files/#add-files-to-a-git-repository) or push an existing Git repository with the following command:

```
cd existing_repo
git remote add origin https://git.infotech.monash.edu/fit3161-25-team-cl-17/monash-club-task-management.git
git branch -M main
git push -uf origin main
```

## Integrate with your tools

- [ ] [Set up project integrations](https://git.infotech.monash.edu/fit3161-25-team-cl-17/monash-club-task-management/-/settings/integrations)

## Collaborate with your team

- [ ] [Invite team members and collaborators](https://docs.gitlab.com/ee/user/project/members/)
- [ ] [Create a new merge request](https://docs.gitlab.com/ee/user/project/merge_requests/creating_merge_requests.html)
- [ ] [Automatically close issues from merge requests](https://docs.gitlab.com/ee/user/project/issues/managing_issues.html#closing-issues-automatically)
- [ ] [Enable merge request approvals](https://docs.gitlab.com/ee/user/project/merge_requests/approvals/)
- [ ] [Set auto-merge](https://docs.gitlab.com/user/project/merge_requests/auto_merge/)

## Test and Deploy

Use the built-in continuous integration in GitLab.

- [ ] [Get started with GitLab CI/CD](https://docs.gitlab.com/ee/ci/quick_start/)
- [ ] [Analyze your code for known vulnerabilities with Static Application Security Testing (SAST)](https://docs.gitlab.com/ee/user/application_security/sast/)
- [ ] [Deploy to Kubernetes, Amazon EC2, or Amazon ECS using Auto Deploy](https://docs.gitlab.com/ee/topics/autodevops/requirements.html)
- [ ] [Use pull-based deployments for improved Kubernetes management](https://docs.gitlab.com/ee/user/clusters/agent/)
- [ ] [Set up protected environments](https://docs.gitlab.com/ee/ci/environments/protected_environments.html)

***

# Editing this README

When you're ready to make this README your own, just edit this file and use the handy template below (or feel free to structure it however you want - this is just a starting point!). Thanks to [makeareadme.com](https://www.makeareadme.com/) for this template.

## Suggestions for a good README

Every project is different, so consider which of these sections apply to yours. The sections used in the template are suggestions for most open source projects. Also keep in mind that while a README can be too long and detailed, too long is better than too short. If you think your README is too long, consider utilizing another form of documentation rather than cutting out information.

## Name
Choose a self-explaining name for your project.

## Description
Let people know what your project can do specifically. Provide context and add a link to any reference visitors might be unfamiliar with. A list of Features or a Background subsection can also be added here. If there are alternatives to your project, this is a good place to list differentiating factors.

## Badges
On some READMEs, you may see small images that convey metadata, such as whether or not all the tests are passing for the project. You can use Shields to add some to your README. Many services also have instructions for adding a badge.

## Visuals
Depending on what you are making, it can be a good idea to include screenshots or even a video (you'll frequently see GIFs rather than actual videos). Tools like ttygif can help, but check out Asciinema for a more sophisticated method.

## Installation
Within a particular ecosystem, there may be a common way of installing things, such as using Yarn, NuGet, or Homebrew. However, consider the possibility that whoever is reading your README is a novice and would like more guidance. Listing specific steps helps remove ambiguity and gets people to using your project as quickly as possible. If it only runs in a specific context like a particular programming language version or operating system or has dependencies that have to be installed manually, also add a Requirements subsection.

## Usage
Use examples liberally, and show the expected output if you can. It's helpful to have inline the smallest example of usage that you can demonstrate, while providing links to more sophisticated examples if they are too long to reasonably include in the README.

## Support
Tell people where they can go to for help. It can be any combination of an issue tracker, a chat room, an email address, etc.

## Roadmap
If you have ideas for releases in the future, it is a good idea to list them in the README.

## Contributing
State if you are open to contributions and what your requirements are for accepting them.

For people who want to make changes to your project, it's helpful to have some documentation on how to get started. Perhaps there is a script that they should run or some environment variables that they need to set. Make these steps explicit. These instructions could also be useful to your future self.

You can also document commands to lint the code or run tests. These steps help to ensure high code quality and reduce the likelihood that the changes inadvertently break something. Having instructions for running tests is especially helpful if it requires external setup, such as starting a Selenium server for testing in a browser.

## Authors and acknowledgment
Show your appreciation to those who have contributed to the project.

## License
For open source projects, say how it is licensed.

## Project status
If you have run out of energy or time for your project, put a note at the top of the README saying that development has slowed down or stopped completely. Someone may choose to fork your project or volunteer to step in as a maintainer or owner, allowing your project to keep going. You can also make an explicit request for maintainers.
