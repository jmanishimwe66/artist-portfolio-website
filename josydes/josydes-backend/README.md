# Josydes Backend — Local Setup & Deployment Guide

Welcome to the **Josydes Backend** (`josydes-backend`) repository!  
This guide walks you step by step through setting up the project locally from scratch and deploying it to a server or container environment.

---

## Tech Stack

| Component | Version / Tool |
| --- | --- |
| **Language** | Java 21 |
| **Framework** | Spring Boot 4.2.0 |
| **Build Tool** | Maven (via included Maven Wrapper `mvnw` / `mvnw.cmd` — no global Maven install required) |
| **Database** | PostgreSQL 16 (`postgres:16-alpine` via Docker Compose) |
| **Migrations** | Flyway (`src/main/resources/db/migration`) |
| **Observability** | Spring Boot Actuator (`/actuator/health`, `/actuator/info`, `/actuator/metrics`) |

---

## 1. Prerequisites

Before you start, install the following tools on your machine:

1. **Git** — to clone the repository.
2. **Java 21 (JDK 21)** — e.g., [Eclipse Temurin 21](https://adoptium.net/) or [Amazon Corretto 21](https://aws.amazon.com/corretto/).
   > **Note:** Java 17 or older will not compile this project. Make sure `JAVA_HOME` points to JDK 21.
3. **Docker Desktop** (or Docker Engine + Docker Compose plugin) — used to run PostgreSQL locally without installing Postgres directly on your OS.
4. **An IDE (recommended)** — IntelliJ IDEA or VS Code (with the *Extension Pack for Java*).

### Verify Your Environment

Run these commands in your terminal (PowerShell on Windows, or Terminal on macOS/Linux):

```bash
git --version
java -version
docker --version
docker compose version
```

Confirm that `java -version` reports **21.x.x** and that Docker Desktop is running before continuing.

---

## 2. Local Setup (Step-by-Step)

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd demo
```

### Step 2: Start PostgreSQL with Docker Compose

The project includes a `docker-compose.yml` file that starts a PostgreSQL 16 database pre-configured with the credentials expected by `application.properties`.

Start the database in the background:

```bash
docker compose up -d
```

Check that the container is **healthy**:

```bash
docker compose ps
```

You should see `josydes-postgres` with status `Up ... (healthy)` on port `5432`.

> **Default local database credentials** (defined in `docker-compose.yml`):
> - **Host / Port:** `localhost:5432`
> - **Database:** `josydes`
> - **Username:** `josydes`
> - **Password:** `josydes_secret`

### Step 3: Run the Application

Use the Maven Wrapper included in the repository (this automatically downloads the exact Maven version needed):

- **macOS / Linux:**
  ```bash
  ./mvnw spring-boot:run
  ```
- **Windows (PowerShell):**
  ```powershell
  .\mvnw.cmd spring-boot:run
  ```

#### What happens on first startup?
1. Maven downloads project dependencies (the first run takes a minute or two).
2. Spring Boot connects to PostgreSQL at `jdbc:postgresql://localhost:5432/josydes`.
3. **Flyway** automatically applies database migrations from `src/main/resources/db/migration`: `V1__init_schema.sql` creates `admin_users`, `products`, `sessions`, `slots`, and `bookings`; `V2__sync_storefront_admin.sql` adds storefront product fields, customer accounts, orders and contact messages, and seeds the 16-product catalogue plus wellness sessions and time slots; `V3__admin_profile_and_request_channels.sql` adds the administrator profile fields and the order/booking contact channel columns.
4. **Hibernate** validates that the Java entities match the database schema (`spring.jpa.hibernate.ddl-auto=validate`).
5. The server starts on port **8080** (`http://localhost:8080`).

### Step 4: Verify Everything Works

Open a second terminal and check the Actuator health endpoint:

```bash
curl http://localhost:8080/actuator/health
```

Expected response:

```json
{"status":"UP"}
```

> **Note on Security:** `spring-boot-starter-security` is enabled in this project. If you hit protected endpoints (such as `/api/v1/products`) and receive `401 Unauthorized`, check the startup logs for the generated security password (default username: `user`) or supply the appropriate bearer token/credentials depending on the active security configuration.

---

## 3. Configuration & Environment Variables

All settings live in `src/main/resources/application.properties` and can be overridden with environment variables. Defaults are safe for **local development only**.

| Environment Variable | Default (Local Dev) | Required in Production? | Description |
| --- | --- | --- | --- |
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://localhost:5432/josydes` | **Yes** | JDBC connection URL for PostgreSQL |
| `SPRING_DATASOURCE_USERNAME` | `josydes` | **Yes** | PostgreSQL username |
| `SPRING_DATASOURCE_PASSWORD` | `josydes_secret` | **Yes** | PostgreSQL password |
| `APP_JWT_SECRET` | `change-this-default-dev-secret-key-at-least-32-chars!` | **Yes** | HS256 JWT signing secret (**must be at least 32 characters**) |
| `APP_JWT_EXPIRATION_SECONDS` | `3600` | Optional | JWT lifetime in seconds (default: 1 hour) |
| `APP_BOOTSTRAP_ADMIN_ENABLED` | `true` | Recommended: `false` after initial seed | Seeds an initial admin if `admin_users` is empty |
| `APP_ADMIN_EMAIL` | `admin@josydes.com` | **Yes** (if bootstrap enabled) | Initial admin email |
| `APP_ADMIN_PASSWORD` | `Admin123!` | **Yes** (if bootstrap enabled) | Initial admin password |
| `APP_CORS_ALLOWED_ORIGINS` | `http://localhost:3000,http://localhost:5173,http://localhost:5174` | **Yes** | Comma-separated frontend origins allowed by CORS (storefront `:5173`, admin `:5174`) |
| `APP_BOOKING_RATE_LIMIT` | `20` | Optional | Public booking requests allowed per minute per IP |
| `APP_NOTIFY_OWNER_EMAIL` | `musajoselynes@gmail.com` | Optional | Address that receives order and booking emails |
| `APP_NOTIFY_WHATSAPP_NUMBER` | `250785435158` | Optional | Owner WhatsApp number used in `wa.me` links |
| `APP_NOTIFY_MAIL_FROM` | _(empty)_ | Optional | From address on notification emails |
| `SPRING_MAIL_HOST` | _(empty)_ | Optional | SMTP host. Email is skipped while this is empty |
| `SPRING_MAIL_PORT` | `587` | Optional | SMTP port |
| `SPRING_MAIL_USERNAME` | _(empty)_ | Optional | SMTP user name |
| `SPRING_MAIL_PASSWORD` | _(empty)_ | Optional | SMTP password or app password |

Orders and bookings store the channel the customer chose (`email`, `whatsapp`, `both`) plus the
email and WhatsApp status. The server sends the email itself. For WhatsApp it only builds a
pre-filled `https://wa.me/250785435158` link; the customer presses send in WhatsApp.
The administrator can change their own name, email, phone, picture and password at
`PATCH /api/v1/auth/profile` and `POST /api/v1/auth/password`, from the admin
**Account settings** page.

### Overriding Environment Variables Locally

- **macOS / Linux:**
  ```bash
  export APP_CORS_ALLOWED_ORIGINS="http://localhost:3000"
  ./mvnw spring-boot:run
  ```
- **Windows (PowerShell):**
  ```powershell
  $env:APP_CORS_ALLOWED_ORIGINS = "http://localhost:3000"
  .\mvnw.cmd spring-boot:run
  ```

---

## 4. Running Tests

Unit and web-layer tests run without a database:

- **macOS / Linux:**
  ```bash
  ./mvnw test
  ```
- **Windows (PowerShell):**
  ```powershell
  .\mvnw.cmd test
  ```

To also run the full-context test (`DemoApplicationTests`), start the Docker database first (`docker compose up -d`) and set `RUN_DB_TESTS=true` before running the command.

---

## 5. Useful Local Database Commands

- **View PostgreSQL logs:**
  ```bash
  docker compose logs -f postgres
  ```
- **Open an interactive `psql` shell:**
  ```bash
  docker exec -it josydes-postgres psql -U josydes -d josydes
  ```
  Useful `psql` commands once inside: `\dt` (list tables), `\d products` (inspect table schema), `\q` (quit).
- **Stop PostgreSQL (keeps your data):**
  ```bash
  docker compose down
  ```
- **Reset the database completely (deletes all local data and volumes):**
  ```bash
  docker compose down -v
  docker compose up -d
  ```
  The next time you start the app, Flyway will recreate the schema from scratch.

---

## 6. Deployment Guide

### Pre-Deployment Checklist

Before deploying to staging or production, make sure you have:

- [ ] Provisioned a managed **PostgreSQL 16+** database (e.g., AWS RDS, Google Cloud SQL, Supabase, Render, Railway).
- [ ] Generated a strong, random `APP_JWT_SECRET` (at least 32 characters — e.g., `openssl rand -base64 48`).
- [ ] Set production `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, and `SPRING_DATASOURCE_PASSWORD` via your platform's secret manager (never commit secrets to Git).
- [ ] Set `APP_CORS_ALLOWED_ORIGINS` to your production frontend domain(s) (e.g., `https://josydes.com`).
- [ ] Changed `APP_ADMIN_EMAIL` / `APP_ADMIN_PASSWORD` for the initial seed, and set `APP_BOOTSTRAP_ADMIN_ENABLED=false` once the admin account exists.
- [ ] Configured HTTPS / TLS termination (via a reverse proxy like Nginx, Caddy, or a cloud load balancer).

---

### Option A: Deploy as an Executable JAR (VM / Bare Metal / PaaS)

1. **Build the production JAR:**
   - macOS / Linux:
     ```bash
     ./mvnw clean package
     ```
   - Windows (PowerShell):
     ```powershell
     .\mvnw.cmd clean package
     ```
   *(If building on a CI machine without a database running, you can skip tests with `-DskipTests`, though tests should always be run in a CI step with Postgres.)*

   This creates an executable fat JAR at:
   ```text
   target/demo-0.0.1-SNAPSHOT.jar
   ```

2. **Copy the JAR to your server** (ensure Java 21 JRE/JDK is installed on the target host).

3. **Run the JAR with production environment variables:**
   ```bash
   export SPRING_DATASOURCE_URL="jdbc:postgresql://<db-host>:5432/<db-name>?sslmode=require"
   export SPRING_DATASOURCE_USERNAME="<db-user>"
   export SPRING_DATASOURCE_PASSWORD="<db-password>"
   export APP_JWT_SECRET="<strong-32+-char-secret>"
   export APP_CORS_ALLOWED_ORIGINS="https://your-frontend-domain.com"
   export APP_BOOTSTRAP_ADMIN_ENABLED="false"

   java -jar target/demo-0.0.1-SNAPSHOT.jar
   ```
   To run on a custom port, pass `--server.port=8081` or set `SERVER_PORT=8081`.

---

### Option B: Deploy as a Container Image (Docker / Kubernetes / Cloud Run)

Spring Boot includes built-in Cloud Native Buildpacks support, so you can build a production-ready OCI container image **without writing a `Dockerfile`**:

1. **Build the container image** (requires Docker running locally):
   - macOS / Linux:
     ```bash
     ./mvnw spring-boot:build-image -Dspring-boot.build-image.imageName=josydes-backend:latest
     ```
   - Windows (PowerShell):
     ```powershell
     .\mvnw.cmd spring-boot:build-image "-Dspring-boot.build-image.imageName=josydes-backend:latest"
     ```

2. **Push to your container registry** (Docker Hub, GitHub Container Registry, AWS ECR, GCP Artifact Registry, etc.):
   ```bash
   docker tag josydes-backend:latest <registry>/josydes-backend:<tag>
   docker push <registry>/josydes-backend:<tag>
   ```

3. **Run the container** (example using `docker run`):
   ```bash
   docker run -d \
     --name josydes-backend \
     -p 8080:8080 \
     -e SPRING_DATASOURCE_URL="jdbc:postgresql://<db-host>:5432/<db-name>?sslmode=require" \
     -e SPRING_DATASOURCE_USERNAME="<db-user>" \
     -e SPRING_DATASOURCE_PASSWORD="<db-password>" \
     -e APP_JWT_SECRET="<strong-32+-char-secret>" \
     -e APP_CORS_ALLOWED_ORIGINS="https://your-frontend-domain.com" \
     -e APP_BOOTSTRAP_ADMIN_ENABLED="false" \
     <registry>/josydes-backend:<tag>
   ```

---

### Production Operations Notes

- **Health Checks:** Point your load balancer or container orchestrator (Kubernetes liveness/readiness probe, ECS, Cloud Run) to:
  ```text
  GET /actuator/health
  ```
- **Database Migrations:** Flyway runs automatically when the application boots (`spring.flyway.enabled=true`). Always back up the production database before deploying a release that includes new files under `src/main/resources/db/migration/`, and **never edit an already-applied migration file** — always add a new versioned file (e.g., `V2__add_new_column.sql`).

---

## 7. Troubleshooting

| Problem | Likely Cause | How to Fix |
| --- | --- | --- |
| `Connection to localhost:5432 refused` | PostgreSQL container is not running. | Start Docker Desktop and run `docker compose up -d`. |
| `Bind for 0.0.0.0:5432 failed: port is already allocated` | Another PostgreSQL instance is already using port `5432`. | Stop your local Postgres service, or change the host port mapping in `docker-compose.yml` (e.g., `"5433:5432"`) and update `SPRING_DATASOURCE_URL`. |
| `Web server failed to start. Port 8080 was already in use.` | Another app is running on port `8080`. | Stop the other process or run with `SERVER_PORT=8081`. |
| `release version 21 not supported` / `UnsupportedClassVersionError` | Maven is using a JDK older than Java 21. | Install JDK 21 and set `JAVA_HOME` to the JDK 21 directory, then reopen your terminal. |
| `FlywayValidateException` or checksum mismatch | An already-applied SQL migration file was modified locally. | Reset your local DB with `docker compose down -v && docker compose up -d` (for local dev only — never do this in production). |
| `./mvnw: Permission denied` (macOS/Linux) | Execute bit is not set on `mvnw`. | Run `chmod +x mvnw` and try again. |
