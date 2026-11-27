# MyCRM - Modern Enterprise Sales & Customer Relationship Management

A complete, full-featured CRM web application built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS**, and **Prisma ORM** with **MySQL**.

---

## 🌟 Key Features

1. **Dashboard Overview**: Real-time sales KPIs, interactive revenue projections area chart, live audit activity feed, and quick-add modals for Customers, Leads, and Deals.
2. **Customers Portfolio**: Comprehensive client directory, account values, multi-status filters, CSV export, and detailed profile dossiers.
3. **Leads Pipeline**: Interactive Kanban board and table views with 1-click lead-to-customer conversion.
4. **Deals & Sales Funnel**: Opportunity pipeline tracking with probability forecasting across 6 standard sales stages.
5. **Tasks & Action Items**: Filterable task management (All, Due Today, Upcoming, Completed), priority levels, and 1-click completion toggling.
6. **Team & Sales Organization**: Employee directory with role-based permissions (`ADMIN`, `MANAGER`, `EMPLOYEE`), department allocation, and performance metrics.
7. **Intelligence & Reports**: Financial analytics, 12-month revenue vs expenses trends, lead acquisition channel distribution, and sales rep leaderboards.
8. **Organization & System Settings**: Company profile management, localization preferences, and 1-click demo dataset reseed.
9. **Authentication**: Secure cookie-based session management with 1-click demo role switching.

---

## 🚀 Running with Docker (Recommended)

The project includes a complete Docker setup with **MySQL 8.0** and the **Next.js CRM Application**.

### 1. Start all services
Ensure Docker Desktop is running, then execute:

```bash
docker compose up -d
# or using npm:
npm run docker:up
```

This will automatically:
- Start the MySQL 8.0 container (`mycrm-mysql`) with health monitoring.
- Build and start the Next.js container (`mycrm-web`).
- Run `npx prisma db push` to synchronize tables.
- Seed demo enterprise data if the database is fresh.

### 2. Access the Application
Open your browser and navigate to:
- **Web App**: [http://localhost:3000](http://localhost:3000)
- **MySQL Database**: `localhost:3307` (user: `crm_user`, password: `crm_password`, db: `mycrm`)

### 3. View Logs or Stop Containers
```bash
# View live application logs
docker compose logs -f
# or
npm run docker:logs

# Stop containers
docker compose down
# or
npm run docker:down
```

---

## 💻 Running Locally on Host (Without Docker)

### 1. Database Configuration
Ensure MySQL or MariaDB is running on your machine on port 3306. Update `.env`:

```env
DATABASE_URL="mysql://crm_user:crm_password@127.0.0.1:3306/mycrm"
```

### 2. Push Schema & Seed Data
```bash
npx prisma db push
```

### 3. Start Development Server
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

---

## 🔑 Demo Login Credentials

The application provides 1-click demo login buttons on the login screen ([http://localhost:3000/login](http://localhost:3000/login)):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Super Admin** | `admin@mycrm.com` | `password123` |
| **Sales Manager** | `pooja@mycrm.com` | `password123` |
| **Sales Representative** | `vikram@mycrm.com` | `password123` |

---

## 📁 Project Architecture

```
my-crm/
├── Dockerfile                  # Multi-stage production container definition
├── docker-compose.yml          # MySQL 8.0 & Web App orchestration
├── docker-entrypoint.sh        # Container initialization, db sync & seeding
├── prisma/
│   ├── schema.prisma           # Complete relational schema (User, Customer, Lead, Deal, Task, Activity)
│   └── seed.ts                 # Realistic enterprise demo seed dataset
├── src/
│   ├── app/
│   │   ├── (auth)/login/       # Authentication page with 1-click demo access
│   │   ├── (dashboard)/        # Main CRM dashboard and module views
│   │   │   ├── dashboard/      # Executive KPIs and analytics
│   │   │   ├── customers/      # Account management & dossiers
│   │   │   ├── leads/          # Kanban and table pipeline
│   │   │   ├── deals/          # Sales stages & opportunity tracking
│   │   │   ├── tasks/          # Action items & follow-ups
│   │   │   ├── employees/      # Team directory
│   │   │   ├── reports/        # BI charts and leaderboards
│   │   │   └── settings/       # Organization preferences & reset
│   │   └── api/                # REST API endpoints for all modules
│   ├── components/layout/      # Sidebar, Header with live search & notifications
│   └── lib/                    # Prisma singleton, auth, and seed helpers
```
