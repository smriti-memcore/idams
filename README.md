# IDAMS: The Interstellar Datacenter Management System

IDAMS (Interstellar Datacenter Management System) is a real-time management dashboard and simulation system built for the **Stanford x DeepMind Hackathon (July 2026)**. It models and automates the operation of off-grid, off-planet, and deep-sea data centers.

As Earth faces power grids and cooling limits, data centers are moving to orbit (infinite solar power) and the deep ocean (infinite hydrostatic cooling). **IDAMS** represents the intelligent software orchestration and self-healing plane managing this distributed compute fabric.

---

## 🚀 Key Features

*   **Orbital & Oceanic Telemetry Simulator**: Client-side physics engine rendering orbits (staggered 4-node LEO satellite constellation offset by 90°, Artemis Moon L1, Mars Gateway) and subsea nodes (Mariana Trench Hydro Alpha). Tracks dynamic latencies, wave/solar power, cooling efficiencies, and CPU load.
*   **Gemini 3.5 Flash Network Operator (AI-ANO)**: Natively integrated AI operator that receives structured node telemetry logs during environmental hazards, diagnoses routing conditions, and returns structured JSON instructions.
*   **Self-Healing 3D Refabrication & Robotics**: Each data center node possesses a local 3D printer (carbon/titanium powder sintering) and assembly robotic arm. When hardware is damaged, the AI operator triggers a remote fabrication and hot-swap cycle.
*   **Dynamic Datacenter Detail Modals (4x4 Blade Manager)**: Clicking any satellite or ocean node on the map launches an interactive overlay. Displays telemetry readouts, hosted workloads, and a 4x4 grid of 16 server blades. Operators can click individual blades to toggle power, capping max CPU processing limits.
*   **Orbit Debris Threat & Dodge (Collision Avoidance)**: Injectable space junk threat with intercept trajectory vector calculations and a ticking ETA timer. Operators can fire orbital correction thrusters to shift the satellite's orbital radius outward, dodging the debris in real-time.
*   **Kubernetes-Style Infrastructure Controls**: Real-time management buttons (Power ON/OFF, Decom, and Manual Workload Routing dropdowns) that trigger immediate workload evacuations and animated packet routing.
*   **Cybernetic HUD Interface (Zoom & Pan support)**: Built on custom Vanilla CSS using a glassmorphic dark-theme, radar breathing pulses, interactive node hovers, colored terminal console logs, and dynamic **interactive zooming** (via `+`/`-`/`Reset` button float panel or direct **mouse scroll-wheel / trackpad pinch gestures**).

---

## 📁 Repository Structure

```
StanfordDeepmindHackathon/
├── index.html          # Semantic HTML5 layout (3-column HUD dashboard)
├── package.json        # Node configuration and Vite dev scripts
├── README.md           # Project documentation (this file)
├── system_prompt.txt   # Prompt templates & JSON schemas cued for Google AI Studio
└── src/
    ├── main.js         # Core application loop, render ticks, animations, and event hooks
    ├── style.css       # Sleek neon HUD styles, animations, layouts, and print gauges
    ├── telemetry.js    # Simulation engine for physics, latencies, and 3D print states
    └── gemini.js       # Client fetching Gemini 3.5 Flash API with offline mock fallback
```

---

## 🔄 The Self-Healing Telemetry Flow

```mermaid
sequenceDiagram
    participant User as Chaos Monkey Panel
    participant Tel as Telemetry Model
    participant Gemini as Gemini 3.5 Flash (AI-ANO)
    participant UI as Dashboard HUD & Terminal
    
    User->>Tel: Trigger Hazard (e.g. Solar Flare on Lunar L1)
    Tel->>Tel: Degrade Regulator Health (100% -> 15%)
    Tel->>UI: Draw Warning Alert & Health Drops
    UI->>Gemini: Compile Node Telemetry Log & Send Prompt
    Gemini->>UI: Return Migration Path & 3D Print Command (JSON)
    UI->>UI: Animate Data Packets flying to Low-Latency Nodes
    UI->>Tel: startPrintingRepair(Lunar-L1, Solar-Regulator)
    Tel->>UI: Animate 3D Printer Progress (Orange Bar)
    Tel->>UI: Animate Robotic Arm Hot-Swap (Magenta Bar)
    Tel->>Tel: Component Health Restored (100%)
    Tel->>UI: Clear Alerts. Status NOMINAL.
```

---

## ⚡ Setup & Installation

### Prerequisite
Make sure you have Node.js installed on your machine.

1.  **Clone and navigate to the project directory**:
    ```bash
    cd StanfordDeepmindHackathon
    ```
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Run the local development server**:
    ```bash
    npm run dev
    ```
4.  **Open the application**:
    Go to `http://localhost:5173/` in your web browser.

---

## ⚙️ Configuring the AI Operator

IDAMS supports two running modes:
1.  **Local Mock Mode (Default)**: If no API key is supplied, the dashboard will run offline using built-in, deterministic rule-based operators. You can test all visual animation loops immediately.
2.  **Live Gemini 3.5 Flash Mode**:
    *   Click the **Configure AI Operator** button in the header.
    *   Paste your **Google AI Studio API Key**.
    *   Click **Save Settings**. The dashboard will connect to the live Gemini endpoint, dynamically prompting the model using your custom keys (stored safely in local storage).

---

## 🏆 Hackathon Submission Pack

To complete your submission by the **2:30 PM deadline**:

1.  **Host the Prototype**:
    Connect your GitHub repository to Vercel or Netlify for free, instant static site hosting.
2.  **Generate the Google AI Studio Prompt Sharing Link**:
    *   Open `system_prompt.txt` in this repository.
    *   Go to [aistudio.google.com](https://aistudio.google.com).
    *   Paste the System Instructions and JSON response schema.
    *   Click **Share** in the top-right corner to get your public sharing link (required deliverable).
3.  **Record the Screencasts**:
    *   Record a **1-minute prototype demo** (Playcast) triggering a solar flare or pressure leak, showing data packets migrating and the 3D printer self-healing in real-time.
    *   Record a **2-minute elevator pitch** describing the market bottleneck (Earth compute cooling limits) and your solution.
