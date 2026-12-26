# Scentify: Docker Deployment and GitHub Actions CI/CD

## Architecture
- `app`: one Docker image containing the built React frontend and NestJS API.
- `postgres`: PostgreSQL 16 database container.
- `scentify_pgdata`: named Docker volume so database records survive container replacement.
- GitHub Actions verifies the React and NestJS builds, builds the Docker image, pushes it to GHCR, then deploys it to a Linux server over SSH.

## A. Run locally with Docker
1. Install Docker Desktop and start it.
2. Open a terminal in the project root (the folder containing this README).
3. Copy `.env.docker.example` to `.env` and change the database password.
   - PowerShell: `Copy-Item .env.docker.example .env`
   - macOS/Linux: `cp .env.docker.example .env`
4. Build and start both containers:
   ```bash
   docker compose up --build -d
   ```
5. Open `http://localhost:3000`.
6. Check running containers and logs:
   ```bash
   docker compose ps
   docker compose logs -f app
   docker compose logs -f postgres
   ```
7. Stop containers (database volume remains):
   ```bash
   docker compose down
   ```
   To delete the database data too, use `docker compose down -v` (destructive).

## B. GitHub Actions CI/CD setup
1. Create a GitHub repository and push this project to its `main` branch.
2. In GitHub, open **Settings → Actions → General** and allow GitHub Actions to create and approve pull requests only if your workflow needs it; the workflow already requests `contents: read` and `packages: write`.
3. Open **Settings → Secrets and variables → Actions → New repository secret** and add:
   - `DEPLOY_HOST`: public IP or hostname of your Linux deployment server.
   - `DEPLOY_USER`: SSH username on that server.
   - `DEPLOY_SSH_KEY`: private SSH key that can log in to the server.
   - `DEPLOY_PATH`: absolute path to the project folder on the server, e.g. `/opt/scentify`.
   - `GHCR_USERNAME`: GitHub username with permission to read the package.
   - `GHCR_TOKEN`: GitHub Personal Access Token with `read:packages` permission (and SSO authorization if required).
4. Install Docker Engine and the Docker Compose plugin on the Linux server.
5. Copy the project deployment files to the server once, into `DEPLOY_PATH`. Create `.env` there with strong database credentials and set:
   ```env
   PGUSER=scentify_user
   PGPASSWORD=REPLACE_WITH_A_LONG_RANDOM_PASSWORD
   PGDATABASE=scentify_db
   IMAGE_NAME=ghcr.io/YOUR_GITHUB_OWNER/YOUR_REPOSITORY/scentify
   ```
   Use lowercase owner/repository names in the image path. Keep `.env` private and do not commit it.
6. Ensure the server user can run Docker commands and that inbound TCP port 3000 is allowed (or put a reverse proxy such as Nginx/HTTPS in front of it).
7. Push a commit to `main`. The workflow runs build verification, publishes `latest` and commit-SHA image tags to GHCR, and deploys the new image over SSH.

## CI/CD stages
1. **Continuous Integration:** checkout, Node.js setup, dependency install, React production build, NestJS production build.
2. **Container delivery:** Docker Buildx builds the image and pushes `latest` and the commit SHA tags to GitHub Container Registry.
3. **Continuous Deployment:** SSH into the server, authenticate to GHCR, pull the new image, and recreate the app container. PostgreSQL data remains in its named volume.

## Important notes
- The app uses `/api` endpoints and serves the built React files from NestJS `public`, so frontend API calls remain same-origin in Docker.
- PostgreSQL is addressed by the Compose service name `postgres`, not `localhost`, from inside the app container.
- Do not expose PostgreSQL port 5432 publicly. The Compose file intentionally does not publish it to the host.
- This is a student deployment setup. Before real production use, replace TypeORM `synchronize: true` with migrations, use strong secrets, HTTPS, proper authentication/authorization, backups, and monitoring.
- The deployment job requires a Linux server and configured GitHub secrets. Without these, CI can build and publish the image, but cannot deploy to a remote host.
