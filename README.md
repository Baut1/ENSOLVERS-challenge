# Full Stack Implementation Exercise

This repository contains a complete full-stack Notes application, including:

* A **NestJS + PostgreSQL + TypeORM** backend
* A **React + Vite** frontend
* A **run.sh** script that automatically sets up and starts the entire application

The solution follows all requirements from the challenge, including tag management, filtering notes by tag, migrations, Docker usage, and a one-command startup.

---

## **1. Technologies and Versions**

### **Backend**

* Node.js: **v18+**
* npm: **v9+**
* NestJS: **10.x**
* TypeORM: **0.3.x**
* PostgreSQL: **14+**
* Docker & Docker Compose: **v20+**

### **Frontend**

* React: **18.x**
* Vite: **5.x**
* @vitejs/plugin-react: **4.x**

### **Development Tools**

* Prettier: **3.x**
* ESLint: **8.x**
* TypeScript: **5.x**

---

## **2. Project Architecture**

```
root/
│
├── backend/               # NestJS API (Notes, Tags, filtering)
│   ├── src/
│   ├── migrations/
│   ├── typeorm.config.ts
│   └── package.json
│
├── frontend/              # React + Vite UI
│   ├── src/
│   ├── public/
│   └── package.json
│
├── docker-compose.yml     # PostgreSQL database
├── run.sh                 # One-command startup script
└── README.md
```

---

## **3. Features**

### **Backend**

* Create, update, delete notes
* Create and manage tags
* Assign tags to notes
* Filter notes by tag:
  `GET /notes?tagId=<uuid>`
* PostgreSQL schema using TypeORM migrations
* Logging enabled
* Module isolation for Notes and Tags

### **Frontend**

* Create and list notes
* Assign tags when creating notes
* List and manage available tags
* Filter notes by tag using the backend query
* Live UI connected to the NestJS backend

---

## **4. Prerequisites**

Make sure you have:

| Tool           | Required Version       |
| -------------- | ---------------------- |
| Node.js        | **18 or higher**       |
| npm            | **9 or higher**        |
| Docker         | **20 or higher**       |
| Docker Compose | **v2+**                |
| Bash/Zsh       | Needed to run `run.sh` |

---

## **5. One-Command Setup (run.sh)**

This project includes a script that automatically:

1. Starts PostgreSQL via Docker Compose
2. Installs backend dependencies
3. Installs frontend dependencies
4. Runs backend migrations
5. Starts the backend
6. Starts the frontend

### **Run everything with one command:**

```bash
chmod +x run.sh
./run.sh
```

Backend will run at:
**[http://localhost:3000](http://localhost:3000)**

Frontend will run at:
**[http://localhost:5173](http://localhost:5173)**

---

## **6. Manual Startup (Optional)**

### **Start database**

```bash
docker compose up -d
```

### **Backend**

```bash
cd backend
npm install
npm run migration:run
npm run start:dev
```

### **Frontend**

```bash
cd frontend
npm install
npm run dev
```

---

## **7. Migrations**

Generate a migration:

```bash
npm run migration:generate -- src/migrations/your_migration_name
```

Apply migrations:

```bash
npm run migration:run
```

Revert last migration:

```bash
npm run migration:revert
```

---

## **8. API Endpoints (Summary)**

### **Notes**

```
POST   /notes
GET    /notes
GET    /notes/:id
PATCH  /notes/:id
DELETE /notes/:id
```

### **Filter Notes by Tag**

```
GET /notes?tagId=<uuid>
```

### **Tags**

```
POST   /tags
GET    /tags
DELETE /tags/:id
```

---

## **9. run.sh Script Reminder**

The repo includes the following script:

```bash
#!/bin/bash

echo "Starting Docker containers..."
docker compose up -d

echo "Backend: Installing dependencies..."
cd backend
npm install

echo "Backend: Running migrations..."
npm run migration:run

echo "Starting backend..."
npm run start:dev &
cd ..

echo "Frontend: Installing dependencies..."
cd frontend
npm install

echo "Starting frontend..."
npm run dev
```

---

## **10. Final Notes**

This project implements all functional requirements of the challenge, including:

* Notes CRUD
* Tags CRUD
* Tag assignment
* Filtering by tag
* Dockerized PostgreSQL
* TypeORM migrations
* Fully working frontend
* One-command startup using a Bash script
