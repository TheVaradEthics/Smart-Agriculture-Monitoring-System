import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import './App.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

function App() {
  const [sensorData, setSensorData] = useState(null);
  const [history, setHistory] = useState({ labels: [], soil: [], temp: [], hum: [] });
  const [error, setError] = useState(false);
  const [eventLogs, setEventLogs] = useState([]);
  const logsEndRef = useRef(null);

  // Auto-scroll terminal to bottom
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [eventLogs]);

  const addLog = (msg, type = 'normal') => {
    const time = new Date().toLocaleTimeString([], { hour12: false });
    setEventLogs(prev => [...prev, { time, msg, type }].slice(-50)); // Keep last 50 logs
  };

  const fetchTelemetry = async () => {
    try {
      const response = await axios.get('http://127.0.0.1:8000/api/sensors');
      const data = response.data;
      const timeNow = new Date().toLocaleTimeString([], { hour12: false });

      // Check for state changes to trigger logs
      if (sensorData) {
        if (sensorData.actuators.pump_status === "OFF" && data.actuators.pump_status === "ON") {
          addLog(`[ACTION] Soil moisture critical (${data.sensors.soil_moisture}). Irrigation pump ENGAGED.`, 'critical');
        } else if (sensorData.actuators.pump_status === "ON" && data.actuators.pump_status === "OFF") {
          addLog(`[ACTION] Optimal moisture reached. Irrigation pump DISENGAGED.`, 'normal');
        }
        
        if (data.sensors.temperature_c > 35 && sensorData.sensors.temperature_c <= 35) {
          addLog(`[WARN] Temperature threshold exceeded: ${data.sensors.temperature_c}°C`, 'warning');
        }
      }

      setSensorData(data);
      if (error) {
        setError(false);
        addLog(`[SYS] Connection re-established with field nodes.`, 'normal');
      }

      setHistory(prev => {
        const labels = [...prev.labels, timeNow].slice(-30); // Store more points for wider screen
        const soil = [...prev.soil, data.sensors.soil_moisture].slice(-30);
        const temp = [...prev.temp, data.sensors.temperature_c].slice(-30);
        const hum = [...prev.hum, data.sensors.humidity_percent].slice(-30);
        return { labels, soil, temp, hum };
      });

    } catch (err) {
      if (!error) {
        setError(true);
        addLog(`[ERR] Telemetry sync failed. Node unreachable.`, 'critical');
      }
    }
  };

  // Initial load and polling
  useEffect(() => {
    addLog(`[SYS] Initializing Smart Agriculture System...`, 'normal');
    fetchTelemetry();
    const dataInterval = setInterval(fetchTelemetry, 3000);
    return () => clearInterval(dataInterval);
  }, []);

  // Shared Chart Settings for NOC Theme
  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: { 
        x: { grid: { color: '#1a1c29' }, ticks: { color: '#64748b', font: { family: "'Fira Code', monospace" }, maxRotation: 0 } }, 
        y: { grid: { color: '#1a1c29' }, ticks: { color: '#64748b', font: { family: "'Fira Code', monospace" } } } 
    },
    plugins: { 
        legend: { labels: { color: '#e2e8f0', font: { family: "'Inter', sans-serif", size: 12 } } },
        tooltip: { backgroundColor: '#0c0d14', titleFont: { family: "'Fira Code', monospace" }, bodyFont: { family: "'Fira Code', monospace" }, borderColor: '#00f0ff', borderWidth: 1 }
    },
    elements: { 
        point: { radius: 0, hitRadius: 10, hoverRadius: 6 }, // Hide points unless hovered for cleaner look
        line: { tension: 0.3 } 
    },
    animation: { duration: 0 } 
  };

  const soilChartData = {
    labels: history.labels,
    datasets: [{ 
        label: 'SOIL MOISTURE ADC', 
        data: history.soil, 
        borderColor: '#00f0ff', 
        backgroundColor: 'rgba(0, 240, 255, 0.1)', 
        borderWidth: 2,
        fill: true,
    }]
  };

  const envChartData = {
    labels: history.labels,
    datasets: [
      { label: 'TEMP (°C)', data: history.temp, borderColor: '#ff003c', borderWidth: 2, backgroundColor: 'transparent' },
      { label: 'HUMIDITY (%)', data: history.hum, borderColor: '#00ff41', borderWidth: 2, backgroundColor: 'transparent' }
    ]
  };

  return (
    <div className="noc-container">
      
      <header>
        <div className="header-title">
            <h1>Smart Agriculture Monitoring System</h1>
            <p>Field Telemetry & Automated Irrigation Control</p>
        </div>
        <div className="status-indicator">
          <span style={{ color: error ? 'var(--magenta)' : 'var(--text-main)' }}>
            {error ? 'NODE OFFLINE' : 'SYSTEM NOMINAL'}
          </span>
          <div className={`pulse ${error ? 'error' : ''}`}></div>
        </div>
      </header>

      <aside className="sidebar">
        <div className="panel-header">Terminal Event Log</div>
        <div className="terminal-log">
          {eventLogs.map((log, index) => (
            <div key={index} className="log-entry">
              <span className="log-time">[{log.time}]</span>
              <span className={`log-msg ${log.type}`}>{log.msg}</span>
            </div>
          ))}
          <div ref={logsEndRef} />
        </div>
      </aside>

      <main className="main-content">
        <div className="kpi-grid">
          <div className={`kpi-box ${sensorData?.sensors.soil_moisture >= 1500 ? 'good' : ''}`}>
            <div className="kpi-label">Soil Moisture</div>
            <div className="kpi-value">{sensorData ? sensorData.sensors.soil_moisture : "---"}</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-label">Temperature</div>
            <div className="kpi-value">{sensorData ? sensorData.sensors.temperature_c : "---"}<span className="kpi-unit">°C</span></div>
          </div>
          <div className="kpi-box">
            <div className="kpi-label">Humidity</div>
            <div className="kpi-value">{sensorData ? sensorData.sensors.humidity_percent : "---"}<span className="kpi-unit">%</span></div>
          </div>
          <div className="kpi-box">
            <div className="kpi-label">Light Intensity</div>
            <div className="kpi-value">{sensorData ? sensorData.sensors.light_intensity : "---"}<span className="kpi-unit">LUX</span></div>
          </div>
          <div className={`kpi-box ${sensorData?.actuators.pump_status === 'ON' ? 'active-pump' : ''}`}>
            <div className="kpi-label">Pump Status</div>
            <div className="kpi-value" style={{ color: sensorData?.actuators.pump_status === 'ON' ? 'var(--magenta)' : 'var(--text-main)' }}>
              {sensorData ? sensorData.actuators.pump_status : "---"}
            </div>
          </div>
        </div>

        <div className="charts-area">
          <div className="chart-box">
            <div className="panel-header" style={{ padding: '0 0 15px 0', border: 'none' }}>Moisture Trend Analysis</div>
            <div className="chart-wrapper">
                <Line data={soilChartData} options={commonOptions} />
            </div>
          </div>
          <div className="chart-box">
            <div className="panel-header" style={{ padding: '0 0 15px 0', border: 'none' }}>Environmental Matrix</div>
            <div className="chart-wrapper">
                <Line data={envChartData} options={commonOptions} />
            </div>
          </div>
        </div>
      </main>

    </div>
  );
}

export default App;