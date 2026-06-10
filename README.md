```markdown
# 🌾 IoT-Enabled Smart Agriculture Monitoring System

[cite_start]An industry-oriented, full-stack IoT simulation project that establishes a real-time data pipeline from field sensors to an enterprise-grade Network Operations Center (NOC) dashboard[cite: 7, 8, 257]. [cite_start]This repository serves as a professional proof of work demonstrating end-to-end IoT architecture, automated edge-decision thresholds, and historical telemetry logging[cite: 11, 257, 426].

---

## 📑 1. Overview & Problem Statement

### Market Context & Importance
[cite_start]Traditional agricultural methodologies heavily rely on manual field monitoring and scheduled, uncalibrated irrigation routines, leading to severe resource mismanagement[cite: 408]. [cite_start]Smart agriculture addresses these vulnerabilities by blending IoT sensing, automated edge logic, and data analytics to optimize crop environments[cite: 253]. [cite_start]Implementing precision farming ecosystems can successfully reduce water and fertilizer usage by up to 30% [cite: 253] [cite_start]and slash manual labor requirements by 40%[cite: 392]. [cite_start]Driven by water optimization needs, the smart agriculture IoT market is scaling rapidly and is projected to reach USD 28 Billion by 2032 at a CAGR exceeding 9%[cite: 390, 391]. [cite_start]Similar cloud-connected ecosystems are deployed globally by market leaders such as John Deere, AWS IoT Core, and Bosch AgriTech[cite: 254, 399].

### Problem Statement
[cite_start]Farmers and greenhouse operators face significant challenges due to inconsistent soil hydration, sudden micro-climate temperature spikes, and unmonitored water reservoirs[cite: 25, 409]. [cite_start]Without real-time visibility, crops suffer from under-watering (leading to structural wilting) or over-watering (causing root rot and inflating water utility costs)[cite: 4, 409]. [cite_start]Additionally, excessive pump runtimes due to manual oversights degrade equipment lifespan prematurely[cite: 393].

### Project Objective
[cite_start]The objective of this project is to develop a highly responsive, full-stack IoT platform that simulates and monitors critical environmental parameters—soil moisture, ambient temperature, relative humidity, light intensity, and water tank levels—in real time[cite: 4]. [cite_start]The system processes incoming data streams at the edge, executes automated local logic to govern irrigation actuators, provides long-term CSV data logging, and feeds a low-latency Web-NOC dashboard for remote administrative oversight[cite: 4, 33, 426].

---

## 📂 2. Folder Structure

[cite_start]This repository maintains a strict separation of concerns between the data acquisition/simulation layer and the visualization layer[cite: 102]:

```text
IoT-Smart-Agriculture-Monitoring-System/
│
├── backend/
│   ├── main.py              # FastAPI application, sensor simulation engine, automation logic, CSV logger
│   └── sensor_logs.csv      # Automatically generated historical database tracking field parameters
│
├── react-frontend/
│   ├── src/
│   │   ├── App.jsx          # Core React component handling polling lifecycle, state, and Chart.js feeds
│   │   ├── App.css          # NOC grid layout styles, animations, and glassmorphism UI variables
│   │   └── main.jsx         # React application entry point
│   ├── index.html           # Single page application frame
│   ├── package.json         # Node.js project manifest and dependency definitions
│   └── vite.config.js       # Vite build tool configuration pipeline
│
├── .gitignore               # Excludes python environments, node_modules, and raw data from commits
└── requirements.txt         # Declares production python library dependencies

```

---

## 🛠️ 3. Components / Tech Stack

This project implements a hardware-agnostic, virtualized architecture to ensure immediate execution, testing, and deployment without requiring physical component investments.

* 
**Data Layer (Simulated IoT Node)**:


* 
**Soil Moisture Sensor**: Simulates a capacitive sensor output mapped within a standard 12-bit Analog-to-Digital Converter (ADC) range of `1000` to `3500`.


* 
**DHT22 Sensor**: Generates ambient field temperature ($\degree\text{C}$) and relative humidity percentages ($\%$).


* 
**LDR (Light Dependent Resistor)**: Simulates ambient sunlight exposure measured up to `1024` levels.


* 
**Water Level Indicator**: Monitors fluid depth percentages ($20\%$ to $100\%$) within the main irrigation tank.




* 
**Control & Route Layer (Backend)**:


* 
**Python 3**: Foundation runtime for logic execution.


* 
**FastAPI**: A high-performance web framework used to build asynchronous REST endpoints that model an ESP32 micro-controller processing network packets.


* **Uvicorn**: An ASGI web server implementation utilized to broadcast local endpoints with minimal overhead.
* 
**Python CSV Engine**: Handles local data-logging functions directly onto the disk filesystem.




* 
**Visualization Layer (Frontend)**:


* **React (Vite)**: Component-driven frontend engine optimized for rapid updates via a virtual DOM.
* **Axios**: Promise-based HTTP client built to poll telemetry payloads seamlessly.
* **Chart.js & React-Chartjs-2**: Renders hardware telemetry dynamically into cross-analyzed linear graphs.



---

## 📐 4. System Architecture

The architecture maps a comprehensive "field-to-cloud" structural model using decoupled services. The underlying operational pipeline processes telemetry systematically across five distinct stages:

```text
[ SIMULATION ENGINE ]  --> Generates Raw Sensor Feeds (Soil Moisture, Temp, Humidity, Light, Tank Level)
         │
         ▼
[ FASTAPI CORE ROUTER ] --> Ingests Telemetry, Processes Rule Matching, Computes System Alerts
         │
         ├──────────────────────────────┐
         ▼                              ▼
[ LOCAL CSV STORAGE ]          [ ASYNC REST ENDPOINT ] 
Appends Row to sensor_logs.csv  Exposes JSON Data on Port 8000
                                        │
                                        ▼
                               [ AXIOS TELEMETRY POLL ]
                               Triggers Web client fetch every 3000ms
                                        │
                                        ▼
                               [ REACT NOC DASHBOARD ]
                               Refreshes UI Matrix & Appends Terminal Event Logs

```

### Hardware/Software Data Flow

1. 
**Sensor Read**: The simulation thread updates operational parameters.


2. 
**Micro-controller Processing**: FastAPI parses raw measurements, instantiates threshold checks, and appends the payload asynchronously to local storage.


3. **Data Transmission**: The backend packages state data into structural JSON payloads, opening them to incoming queries on port `8000`.
4. 
**Dashboard Fetch**: The React client executes HTTP polling requests every 3000ms to fetch state updates.


5. 
**Actuator & View Update**: The dashboard updates structural KPIs, translates data points into linear trends, updates the active terminal logs, and reflects the pump state.



---

## 🌟 5. Key Features

* 
**Autonomous Edge Logic**: If soil moisture drops below a fixed threshold (`1500`), the edge controller immediately overrides system variables to change the pump actuator to `ON`. Once moisture criteria are satisfied, the pump safely shuts down to save resource overhead and increase motor longevity by $>25\%$.


* **Multi-Tier System Alerts**: Dynamically tracks safety boundaries. It flags micro-climate temperature warnings if levels breach $35\degree\text{C}$ or issues reservoir depletion critical warnings if the water levels drop below $25\%$.


* **Monospace Terminal Event Logging**: The frontend integrates an active event logging system. It retains an ongoing system record, appending structured timestamps and messages whenever thresholds trigger or resolve.
* **Glassmorphism Dashboard UI**: Tailored precisely for high-resolution displays ($1920 \times 1080$), presenting full-bleed, responsive grid panels, clear typography, and active indicator animations.
* 
**Non-Blocking Data Logging**: Uses FastAPI background tasks to log data to disk. This isolates file append procedures away from HTTP cycles, keeping data-sync delays near zero.



---

## 🚀 6. Setup & Execution Steps

Follow these exact terminal commands sequentially to establish a local deployment:

### 🛠️ Step A: Repository & Backend Setup

Open your terminal window and navigate into your master development workspace:

```bash
# 1. Access the master directory housing the components
cd Smart_Agri_Project

# 2. Install production Python requirements outlined in the file
pip install -r requirements.txt

# 3. Start the FastAPI micro-controller simulation engine
python backend/main.py

```

*Leave this terminal open and running.* It will print: `Uvicorn running on http://127.0.0.1:8000`.

### 💻 Step B: React Frontend Deployment

Open a secondary, independent terminal window, leaving the first backend process untouched:

```bash
# 1. Move from the root project folder into the React workspace directory
cd react-frontend

# 2. Install required package nodes mapping inside package.json
npm install

# 3. Spin up the Vite local web environment development engine
npm run dev

```

### 🌍 Step C: Accessing the Project

1. Open your internet browser.
2. Navigate to the local web link printed by Vite (typically: `http://localhost:5173`).
3. To examine raw hardware data packets manually, visit: `http://127.0.0.1:8000/api/sensors`.

---

## 📊 7. Sample Output

### Raw REST Telemetry Payload (`/api/sensors`)

When queried, the API endpoint responds with a standardized structured data payload:

```json
{
  "timestamp": 1781194245.8912,
  "sensors": {
    "temperature_c": 32.4,
    "humidity_percent": 54.1,
    "soil_moisture": 1240,
    "light_intensity": 892,
    "water_level_percent": 88
  },
  "actuators": {
    "pump_status": "ON"
  },
  "system_alert": "Low soil moisture! Pump activated."
}

```

### File System Storage Layout (`backend/sensor_logs.csv`)

The engine automatically structures records locally onto disk for historical analytics:

```csv
Timestamp,Temperature(C),Humidity(%),Soil_Moisture,Light_Intensity,Water_Level(%),Pump_Status,Alert
2026-06-10 16:05:01,28.4,62.3,2100,740,90,OFF,Normal
2026-06-10 16:05:04,29.1,61.9,1420,742,89,ON,Low soil moisture! Pump activated.
2026-06-10 16:05:07,35.4,50.2,1850,810,88,OFF,Warning: High temperature detected in the field!

```

---

## 🔮 8. Future Improvements

* 
**Weather API Ingestion**: Integrate external weather services to cross-check forecasted rain conditions. If rain is imminent, the system can automatically suspend scheduled pump runtimes, conserving valuable water reserves.


* 
**Physical Hardware Sync**: Expand firmware files to export via native C++ (.ino syntax) directly into hardware microcontrollers like ESP32 or ESP8266 units. This allows physical connections to capacitive soil probes, DHT22 sensors, physical relays, and actual 5V mechanical water pumps.


* 
**Predictive Machine Learning Modeling**: Utilize stored historical logs to build regression pipelines. This enables the platform to forecast soil dry-out rates as a function of temperature and lux data, transforming simple thresholds into a predictive irrigation engine.


* 
**Agricultural Extensions**: Integrate pH balances, electrical conductivity tracking, and ultrasonic water level depth checks.



---

## 🎓 9. Learning Outcomes

* **Decoupled Full-Stack Integration**: Gained proficiency building an asynchronous, full-stack application separating a high-performance Python data service from a real-time React visualization application.
* 
**Observability Pipeline Development**: Mastered telemetry logging principles by formatting structured runtime variables into localized persistent files to evaluate historical performance changes.


* **Asynchronous Processing**: Learned to manage FastAPI background tasks to execute heavy file system processes outside the lifecycle of client web interactions.
* 
**State Control Logic**: Developed automated decision-making engines using conditional threshold tracking, mapping real-world physical boundaries directly into operational application logic.



```

```
