# SmartFlow 5G — Smart Traffic Signal Management & 5G NR Simulation

A full-stack real-time traffic signal management and 5G NR network simulation dashboard built with **React**, **Vite**, **Tailwind CSS**, **Node.js**, **Express**, **Socket.IO**, and **MongoDB**.

It compares traffic telemetry and signal responsiveness across **3G**, **4G**, and **5G** network generations under a simulated load of **60,000 connected vehicles/devices**, including **Massive MIMO** beamforming status and **URLLC Emergency Green Wave** preemption.

---

## Features

- **City Traffic Control Dashboard (`/`)**: Live view of 4 traffic junctions (`JNC-01` Downtown Central, `JNC-02` Tech Park Avenue, `JNC-03` Hospital Road, `JNC-04` Highway Exit 5), connected vehicle count, system latency, signal states/timers, and traffic density bars.
- **Network 5G NR Simulation (`/simulation`)**: Real-time network physics engine switching between **3G** (150–300 ms latency, 5–15% packet loss), **4G** (30–60 ms latency, 1–3% packet loss), and **5G** (1–5 ms URLLC latency, ~10 Gbps eMBB throughput, <0.1% packet loss, Massive MIMO active).
- **Emergency Priority Matrix (`/emergency`)**: Dispatch emergency vehicles (e.g., Ambulance, Police) to immediately force a target junction signal to green (`90s` hold) via Socket.IO and resolve active operations.
- **System Analytics — KPIs & Logs (`/analytics`)**: Live network generation tracking, packet loss monitoring, and periodic MongoDB metric logging.

---

## Tech Stack

- **Frontend (`client/`)**: React 18, Vite, React Router, Tailwind CSS, Chart.js (`react-chartjs-2`), Socket.IO Client, Axios, Lucide React
- **Backend (`server/`)**: Node.js, Express, Socket.IO, Mongoose (MongoDB), JWT Auth, dotenv

---

## Project Setup

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally on `mongodb://localhost:27017`

### 1. Backend Setup (`server/`)
Create a `server/.env` file:
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/smartflow5g_react
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRE=7d
```

Install dependencies and start the server:
```bash
cd server
npm install
npm start
```

### 2. Frontend Setup (`client/`)
Install dependencies and start the Vite dev server (runs on `http://localhost:3000`):
```bash
cd client
npm install
npm run dev
```

---

## Proof of Execution (Screenshots)

### 1. City Traffic Control Dashboard (3G Mode & Emergency Junction)
![City Traffic Control Dashboard](screenshots/01-dashboard-3g-emergency.png)

### 2. 5G NR Massive MIMO Simulation
![5G NR Massive MIMO Simulation](screenshots/02-network-5g-nr-simulation.png)

### 3. Emergency Priority Matrix (URLLC Green Wave Routing)
![Emergency Priority Matrix](screenshots/03-emergency-priority-matrix.png)

### 4. System Analytics — KPIs & Logs (5G, 4G, and 3G Comparison)
| 5G (Packet Loss: 0.09%) | 4G (Packet Loss: 2.99%) | 3G (Packet Loss: 8.96%) |
| :---: | :---: | :---: |
| ![5G Analytics](screenshots/04-kpis-logs-5g.png) | ![4G Analytics](screenshots/05-kpis-logs-4g.png) | ![3G Analytics](screenshots/06-kpis-logs-3g.png) |
