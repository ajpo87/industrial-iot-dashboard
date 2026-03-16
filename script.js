/**
 * INDUSTRIAL IOT DASHBOARD - DIGITAL TWIN SIMULATION
 * * Features:
 * - Real-time state machine (Heating -> Printing -> Completed)
 * - Dynamic 3D clipping (Layer-by-layer construction)
 * - Sensor jitter simulation (Electronic noise emulation)
 */

// --- CONFIGURATION ---
const PRINTER_CONFIG = {
    unitID: "UNIT-ALPHA-01",
    targetTemperature: 215.0,
    totalLayers: 350,
    printSpeed: 0.5,      // Progress increment per tick (%)
    refreshRate: 1000     // Update interval in milliseconds
};

// --- SYSTEM STATE ---
let machineState = {
    status: "STANDBY",
    currentTemp: 22.5,    // Starting at room temperature
    progress: 0.0,
    layer: 0,
    isHeating: true
};

/**
 * Main Simulation Loop
 * Manages transitions between different machine states
 */
function runSimulation() {
    if (machineState.isHeating) {
        processHeatingPhase();
    } else if (machineState.progress < 100) {
        processPrintingPhase();
    } else {
        processCompletionPhase();
    }

    // Refresh the web interface with new data
    updateDashboardUI(machineState);
}

/**
 * Handles the initial thermal ramp-up
 */
function processHeatingPhase() {
    machineState.status = "HEATING";
    
    // Simulate rapid temperature increase (5°C per second)
    machineState.currentTemp += 5.0;

    // Add electronic sensor noise (jitter) for realism
    const noise = (Math.random() * 0.6 - 0.3);
    machineState.currentTemp += noise;

    // Transition to printing when target temperature is reached
    if (machineState.currentTemp >= PRINTER_CONFIG.targetTemperature) {
        machineState.currentTemp = PRINTER_CONFIG.targetTemperature;
        machineState.isHeating = false;
        console.log("Thermal stability reached. Initiating print...");
    }
}

/**
 * Handles the actual additive manufacturing simulation
 */
function processPrintingPhase() {
    machineState.status = "PRINTING";

    // Increment progress and calculate current layer
    machineState.progress += PRINTER_CONFIG.printSpeed;
    if (machineState.progress > 100) machineState.progress = 100;

    machineState.layer = Math.floor((PRINTER_CONFIG.totalLayers * machineState.progress) / 100);

    // Simulate real-world thermal fluctuation (+/- 0.8°C)
    const thermalFluctuation = (Math.random() * 1.6 - 0.8);
    machineState.currentTemp = PRINTER_CONFIG.targetTemperature + thermalFluctuation;
}

/**
 * Handles system cooldown after job completion
 */
function processCompletionPhase() {
    machineState.status = "COMPLETED";
    machineState.layer = PRINTER_CONFIG.totalLayers;

    // Gradual cooldown simulation
    if (machineState.currentTemp > 35) {
        machineState.currentTemp -= 1.5;
    }
}

/**
 * Updates the DOM elements and 3D Viewport
 * @param {Object} state - The current machine state object
 */
function updateDashboardUI(state) {
    // Update Text Data
    document.getElementById('temp-display').innerText = `${state.currentTemp.toFixed(1)}°C`;
    document.getElementById('layer-display').innerText = `${state.layer} / ${PRINTER_CONFIG.totalLayers}`;
    
    const statusBadge = document.getElementById('status-text');
    statusBadge.innerText = state.status;

    // Update Progress Bar
    const progressBar = document.getElementById('progress-fill');
    if (progressBar) {
        progressBar.style.width = `${state.progress}%`;
        progressBar.innerText = `${Math.floor(state.progress)}%`;
    }

    // 3D CONSTRUCTION EFFECT (Digital Twin Logic)
    // Uses CSS clip-path to reveal the model from bottom to top
    const modelViewer = document.getElementById('printer-model');
    if (modelViewer) {
        const clipPercentage = 100 - state.progress;
        modelViewer.style.clipPath = `inset(${clipPercentage}% 0 0 0)`;
        modelViewer.style.transition = "clip-path 0.4s linear";
    }

    applyContextualStyles(state, statusBadge);
}

/**
 * Applies visual feedback based on machine state
 */
function applyContextualStyles(state, badge) {
    const tempText = document.getElementById('temp-display');

    // Temperature Alert Logic
    tempText.style.color = (state.isHeating || state.currentTemp > 222) ? "#ff4d4d" : "#00e5ff";

    // Status Badge Coloring
    const colors = {
        "HEATING": "#ff9800",
        "PRINTING": "#2e7d32",
        "COMPLETED": "#1976d2",
        "STANDBY": "#555"
    };
    badge.style.background = colors[state.status] || "#333";
}

// Start simulation on load
setInterval(runSimulation, PRINTER_CONFIG.refreshRate);
runSimulation();