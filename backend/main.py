from fastapi import FastAPI, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
import random
import time
import csv
import os
from datetime import datetime

# Initialize the FastAPI application
app = FastAPI(
    title="IoT Smart Agriculture Backend",
    description="Simulates sensor readings, controls pump logic, and logs data.",
    version="1.0.0"
)

# Enable CORS so the frontend dashboard can communicate with this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],  
    allow_headers=["*"],  
)

# --- Configuration & Thresholds ---
SOIL_MOISTURE_THRESHOLD = 1500  # Below this, soil is dry
TEMP_HIGH_THRESHOLD = 35.0      # High temperature warning
CSV_FILE_PATH = "sensor_logs.csv"

# Ensure the CSV file exists with headers for data logging
if not os.path.exists(CSV_FILE_PATH):
    with open(CSV_FILE_PATH, mode='w', newline='') as file:
        writer = csv.writer(file)
        writer.writerow(["Timestamp", "Temperature(C)", "Humidity(%)", "Soil_Moisture", "Light_Intensity", "Water_Level(%)", "Pump_Status", "Alert"])

def log_data_to_csv(data: dict):
    """Writes the current sensor readings and system status to a CSV file."""
    with open(CSV_FILE_PATH, mode='a', newline='') as file:
        writer = csv.writer(file)
        writer.writerow([
            datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            data["sensors"]["temperature_c"],
            data["sensors"]["humidity_percent"],
            data["sensors"]["soil_moisture"],
            data["sensors"]["light_intensity"],
            data["sensors"]["water_level_percent"],
            data["actuators"]["pump_status"],
            data["system_alert"]
        ])

def read_simulated_sensors():
    """Simulates hardware sensor data."""
    return {
        "temperature_c": round(random.uniform(22.0, 38.0), 1),
        "humidity_percent": round(random.uniform(40.0, 85.0), 1),
        "soil_moisture": random.randint(1000, 3500), 
        "light_intensity": random.randint(300, 1024),
        "water_level_percent": random.randint(20, 100)
    }

# --- NEW: Root Endpoint to fix the "Not Loading" blank page ---
@app.get("/")
async def read_root():
    """Displays a success message when you open localhost:8000"""
    return {
        "message": "✅ Smart Agriculture IoT Backend is Running!",
        "view_data": "Go to http://127.0.0.1:8000/api/sensors to see live sensor readings."
    }

@app.get("/api/sensors")
async def get_sensor_data(background_tasks: BackgroundTasks):
    """Primary API Endpoint for the frontend dashboard."""
    sensor_data = read_simulated_sensors()
    
    pump_status = "OFF"
    alert = "Normal"
    
    if sensor_data["soil_moisture"] < SOIL_MOISTURE_THRESHOLD:
        pump_status = "ON"
        alert = "Low soil moisture! Pump activated."
        
    elif sensor_data["temperature_c"] > TEMP_HIGH_THRESHOLD:
        alert = "Warning: High temperature detected in the field!"
        
    if sensor_data["water_level_percent"] < 25:
        alert = "Warning: Main water tank level is critically low."

    response_payload = {
        "timestamp": time.time(),
        "sensors": sensor_data,
        "actuators": {
            "pump_status": pump_status
        },
        "system_alert": alert
    }
    
    background_tasks.add_task(log_data_to_csv, response_payload)
    return response_payload

@app.get("/api/health")
async def health_check():
    return {"status": "online", "message": "API is running smoothly."}

if __name__ == "__main__":
    import uvicorn
    print("Starting IoT Backend Simulation Server...")
    # Changed 0.0.0.0 to 127.0.0.1 to prevent Windows browser blocks
    uvicorn.run(app, host="127.0.0.1", port=8000)