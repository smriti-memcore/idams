import { TelemetrySystem } from './telemetry.js';
import { GeminiOperator } from './gemini.js';

// Instantiate engines
const telemetry = new TelemetrySystem();
const operator = new GeminiOperator();

// State tracking
let lastTime = performance.now();
let lastUIUpdateTime = 0;
let isModalOpen = false;
let activeAnimations = [];

// DOM Elements
const nodesContainer = document.getElementById("nodes-container");
const workloadsContainer = document.getElementById("workloads-container");
const terminalOutput = document.getElementById("terminal-output");
const operatorModeBadge = document.getElementById("operator-mode");
const globalHealthText = document.getElementById("global-health");
const globalWorkloadsText = document.getElementById("global-workloads");
const globalLatencyText = document.getElementById("global-latency");

// SVG Map Elements
const svgNodesLayer = document.getElementById("svg-nodes-layer");
const pathLeoArtemis = document.getElementById("path-LEO-Artemis");
const pathLeoMariana = document.getElementById("path-LEO-Mariana");
const pathArtemisMariana = document.getElementById("path-Artemis-Mariana");
const pathMarsLeo = document.getElementById("path-Mars-LEO");
const pathLeoAlphaBeta = document.getElementById("path-LEO-Alpha-Beta");
const pathLeoBetaGamma = document.getElementById("path-LEO-Beta-Gamma");
const pathLeoGammaDelta = document.getElementById("path-LEO-Gamma-Delta");
const pathLeoDeltaAlpha = document.getElementById("path-LEO-Delta-Alpha");

// Pulse Elements
const pulseLeoArtemis = document.getElementById("pulse-LEO-Artemis");
const pulseLeoMariana = document.getElementById("pulse-LEO-Mariana");
const pulseArtemisMariana = document.getElementById("pulse-Artemis-Mariana");
const pulseMarsLeo = document.getElementById("pulse-Mars-LEO");
const svgDebris = document.getElementById("svg-debris");
const svgDebrisText = document.getElementById("svg-debris-text");

// Anomaly buttons
const solarFlareBtn = document.getElementById("trigger-solar-flare-btn");
const hydroLeakBtn = document.getElementById("trigger-hydro-leak-btn");
const solarStormBtn = document.getElementById("trigger-solar-storm-btn");
const debrisThreatBtn = document.getElementById("trigger-debris-threat-btn");

// Modal Elements
const settingsModal = document.getElementById("settings-modal");
const openSettingsBtn = document.getElementById("open-settings-btn");
const closeSettingsBtn = document.getElementById("close-settings-btn");
const modalCancelBtn = document.getElementById("modal-cancel-btn");

// About Modal Elements
const aboutModal = document.getElementById("about-modal");
const openAboutBtn = document.getElementById("open-about-btn");
const closeAboutBtn = document.getElementById("close-about-btn");
const modalSaveBtn = document.getElementById("modal-save-btn");
const geminiKeyInput = document.getElementById("gemini-key-input");
const operatorTypeSelect = document.getElementById("operator-type-select");
const geminiConfigGroup = document.getElementById("gemini-config-group");
const ollamaConfigGroup = document.getElementById("ollama-config-group");
const ollamaUrlInput = document.getElementById("ollama-url-input");
const ollamaModelInput = document.getElementById("ollama-model-input");

// Node Detail Modal Elements
let activeDetailNodeId = null;
const nodeDetailModal = document.getElementById("node-detail-modal");
const closeDetailBtn = document.getElementById("close-detail-btn");
const nodeDetailTitle = document.getElementById("node-detail-title");
const nodeDetailSubtitle = document.getElementById("node-detail-subtitle");
const nodeDetailTelemetry = document.getElementById("node-detail-telemetry");
const nodeDetailWorkloads = document.getElementById("node-detail-workloads");
const nodeRackStatus = document.getElementById("node-rack-status");
const nodeRackGrid = document.getElementById("node-rack-grid");

// Write Grid background lines to SVG
function initSvgBackground() {
  const bgLinesGroup = document.getElementById("svg-bg-lines");
  bgLinesGroup.innerHTML = "";
  // Draw grid lines
  for (let i = 50; i < 600; i += 50) {
    const lineX = document.createElementNS("http://www.w3.org/2000/svg", "line");
    lineX.setAttribute("x1", i);
    lineX.setAttribute("y1", 0);
    lineX.setAttribute("x2", i);
    lineX.setAttribute("y2", 450);
    lineX.setAttribute("class", "map-bg-grid");
    bgLinesGroup.appendChild(lineX);
  }
  for (let j = 50; j < 450; j += 50) {
    const lineY = document.createElementNS("http://www.w3.org/2000/svg", "line");
    lineY.setAttribute("x1", 0);
    lineY.setAttribute("y1", j);
    lineY.setAttribute("x2", 600);
    lineY.setAttribute("y2", j);
    lineY.setAttribute("class", "map-bg-grid");
    bgLinesGroup.appendChild(lineY);
  }
}

// Write dynamic nodes to SVG
function createSvgNodes() {
  svgNodesLayer.innerHTML = "";
  Object.values(telemetry.nodes).forEach(node => {
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    group.setAttribute("id", `svg-node-${node.id}`);
    group.setAttribute("class", "map-node");
    
    // Glowing base circle
    const outerCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    outerCircle.setAttribute("r", node.type === "ocean" ? 14 : 10);
    outerCircle.setAttribute("fill", "transparent");
    outerCircle.setAttribute("stroke", node.type === "ocean" ? "var(--magenta)" : "var(--cyan)");
    outerCircle.setAttribute("stroke-width", "2");
    outerCircle.setAttribute("filter", node.type === "ocean" ? "url(#glow-magenta)" : "url(#glow-cyan)");
    outerCircle.setAttribute("class", "node-circle-glow");
    group.appendChild(outerCircle);

    // Inner core dot
    const innerCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    innerCircle.setAttribute("r", node.type === "ocean" ? 8 : 5);
    innerCircle.setAttribute("fill", node.type === "ocean" ? "var(--magenta)" : "var(--cyan)");
    innerCircle.setAttribute("class", "node-circle-core");
    group.appendChild(innerCircle);

    // Text Label
    const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
    label.setAttribute("y", node.type === "ocean" ? -22 : -16);
    label.setAttribute("class", "node-label");
    label.textContent = node.name;
    group.appendChild(label);

    // Click handler to focus card & log specs & open control console
    group.addEventListener("click", (e) => {
      e.stopPropagation();
      
      const htmlCard = document.getElementById(`node-card-${node.id}`);
      if (htmlCard) {
        htmlCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
        htmlCard.classList.add("highlight-glow");
        setTimeout(() => htmlCard.classList.remove("highlight-glow"), 1500);
      }

      printTerminalLog(`Queried Telemetry Node: ${node.name}`, true);
      printTerminalLog(`[SYSTEM LOG]: Specs - Type: ${node.type.toUpperCase()} | Base Latency: ${node.latency >= 1000 ? (node.latency/1000).toFixed(2) + 's' : node.latency + 'ms'} | Power Source: ${node.power.source}. Description: ${node.description}`);
      
      // Open detailed control console modal
      toggleNodeDetailModal(node.id, true);
    });

    svgNodesLayer.appendChild(group);
  });
}

// Log message typing animation
function printTerminalLog(text, isInput = false) {
  const line = document.createElement("span");
  line.className = isInput ? "console-input-line" : "console-output";
  
  // Style console output lines dynamically based on prefix keywords
  if (!isInput) {
    if (text.startsWith("HAZARD DETECTED") || text.includes("Pressure Leak") || text.includes("Solar Storm")) {
      line.style.color = "var(--magenta)";
      line.style.fontWeight = "bold";
      line.style.textShadow = "0 0 4px rgba(255, 0, 85, 0.3)";
    } else if (text.startsWith("[Gemini Reasoner]")) {
      line.style.color = "var(--cyan)";
    } else if (text.startsWith("[Console Operator]") || text.includes("Route Complete") || text.includes("established")) {
      line.style.color = "var(--green)";
    } else if (text.startsWith("[AI-ANO") || text.includes("Self-Healing Alert") || text.includes("Refabricated")) {
      line.style.color = "var(--orange)";
    } else if (text.startsWith("[SYSTEM LOG]") || text.startsWith("[Evac Complete]")) {
      line.style.color = "var(--text-secondary)";
    }
  }
  
  if (isInput) {
    line.innerHTML = `> ${text}`;
    terminalOutput.appendChild(line);
    terminalOutput.appendChild(document.createElement("br"));
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  } else {
    // Word-by-word typing effect
    terminalOutput.appendChild(line);
    const words = text.split(" ");
    let i = 0;
    
    function typeWord() {
      if (i < words.length) {
        line.innerHTML += words[i] + " ";
        i++;
        terminalOutput.scrollTop = terminalOutput.scrollHeight;
        setTimeout(typeWord, 35);
      } else {
        terminalOutput.appendChild(document.createElement("br"));
        terminalOutput.scrollTop = terminalOutput.scrollHeight;
      }
    }
    typeWord();
  }
}

// Update UI panel details
function updateDashboardUI() {
  // Update node list panel
  nodesContainer.innerHTML = "";
  
  let totalHealth = 0;
  let warnCount = 0;
  let activeLatencySum = 0;
  let activeNodesCount = 0;

  Object.values(telemetry.nodes).forEach(node => {
    totalHealth += node.status === "Normal" ? 100 : 50;
    if (node.status !== "Normal") warnCount++;
    
    activeLatencySum += node.latency;
    activeNodesCount++;

    const card = document.createElement("div");
    card.className = `node-card ${node.status.toLowerCase()}`;
    card.setAttribute("id", `node-card-${node.id}`);
    
    const isCpuHigh = node.cpu > 80;

    card.innerHTML = `
      <div class="node-card-header">
        <span class="node-name">${node.name}</span>
        <span class="node-status-badge ${node.status === "Normal" ? "status-normal" : "status-warning"}">
          ${node.status}
        </span>
      </div>
      <div class="node-metrics">
        <div class="metric-row">
          <span class="metric-lbl">Latency:</span>
          <span class="metric-val">${node.latency >= 1000 ? (node.latency/1000).toFixed(2) + 's' : node.latency + 'ms'}</span>
        </div>
        <div class="metric-row">
          <span class="metric-lbl">Power:</span>
          <span class="metric-val" title="${node.power.source}">${node.power.capacity}%</span>
        </div>
        <div class="metric-row">
          <span class="metric-lbl">Temp:</span>
          <span class="metric-val">${node.temp.toFixed(1)}°C</span>
        </div>
        <div class="metric-row">
          <span class="metric-lbl">Cooling:</span>
          <span class="metric-val">${node.cooling.efficiency}%</span>
        </div>
      </div>
      <div class="node-bar-container">
        <div class="bar-lbl">
          <span>CPU Compute Load</span>
          <span>${Math.round(node.cpu)}%</span>
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill ${isCpuHigh ? 'high' : ''}" style="width: ${node.cpu}%"></div>
        </div>
      </div>
      <div class="node-components-status">
        <div class="components-header">Hardware Modules (Self-Healing)</div>
        <div class="components-grid">
          ${Object.entries(node.components).map(([compName, health]) => `
            <div class="component-line">
              <span class="comp-name">${compName}</span>
              <span class="comp-health ${health < 50 ? 'damaged' : ''}">${Math.round(health)}%</span>
            </div>
          `).join('')}
        </div>
      </div>
      ${node.printer.status !== "Idle" ? `
        <div class="printer-alert">
          <span class="printer-lbl printer-progress-text">3D Printer: ${node.printer.status} (${node.printer.target}) - ${Math.round(node.printer.progress)}%</span>
          <div class="progress-bar-bg" style="margin-top: 4px;">
            <div class="progress-bar-fill printer-progress-fill" style="width: ${node.printer.progress}%; background: var(--orange);"></div>
          </div>
        </div>
      ` : ''}
      ${node.roboticArm.status !== "Idle" ? `
        <div class="robotic-alert">
          <span class="robotic-lbl robotic-progress-text">Robotic Arm: ${node.roboticArm.status}... - ${Math.round(node.roboticArm.progress || 0)}%</span>
          <div class="progress-bar-bg" style="margin-top: 4px;">
            <div class="progress-bar-fill robotic-progress-fill" style="width: ${node.roboticArm.progress || 0}%; background: var(--magenta);"></div>
          </div>
        </div>
      ` : ''}
      ${node.anomaly ? `
        <div class="anomaly-alert">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          </svg>
          ${node.anomaly}
        </div>
      ` : ''}
      <div class="node-controls" style="margin-top: 10px; display: flex; gap: 8px;">
        <button class="btn-control toggle-power-btn" data-id="${node.id}" style="flex-grow: 1; padding: 3px 6px; font-size: 9px; cursor: pointer; border-radius: 4px; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); color: var(--text-primary);">
          ${node.status === "Offline" ? "🔌 Power ON" : "🔋 Power OFF"}
        </button>
        <button class="btn-control decom-btn" data-id="${node.id}" style="flex-grow: 1; padding: 3px 6px; font-size: 9px; cursor: pointer; border-radius: 4px; border: 1px solid rgba(255, 0, 85, 0.2); background: rgba(255, 0, 85, 0.05); color: var(--magenta);" ${node.status === "Decommissioned" ? "disabled" : ""}>
          🚫 Decom
        </button>
      </div>
      ${node.type === "space" ? `
        <button class="btn-control fire-thrusters-btn ${node.thrusterCooldown > 0 ? 'active' : ''} ${node.anomaly && node.anomaly.includes('Debris') ? 'hazard-pulse' : ''}" data-id="${node.id}" style="width: 100%; margin-top: 8px; padding: 4px 6px; font-size: 9px; cursor: pointer; border-radius: 4px; border: 1px solid ${node.anomaly && node.anomaly.includes('Debris') ? 'var(--orange)' : 'rgba(255, 162, 0, 0.2)'}; background: ${node.anomaly && node.anomaly.includes('Debris') ? 'rgba(255, 162, 0, 0.15)' : 'rgba(255, 162, 0, 0.02)'}; color: var(--orange);" ${node.status === "Offline" || node.status === "Decommissioned" ? "disabled" : ""}>
          ${node.thrusterCooldown > 0 ? `🚀 Thrusters Active (${Math.ceil(node.thrusterCooldown)}s)` : "🚀 Dodge: Fire Thrusters"}
        </button>
      ` : ''}
    `;
    nodesContainer.appendChild(card);
  });

  // Global aggregate stats
  const aggregateHealth = totalHealth / activeNodesCount;
  globalHealthText.textContent = `${aggregateHealth.toFixed(1)}%`;
  globalHealthText.style.color = aggregateHealth < 80 ? "var(--orange)" : "var(--green)";
  
  globalWorkloadsText.textContent = `${telemetry.workloads.length} / 4`;
  globalLatencyText.textContent = `${Math.round(activeLatencySum / activeNodesCount)} ms`;

  // Update Workload allocation list
  workloadsContainer.innerHTML = "";
  telemetry.workloads.forEach(workload => {
    // Generate active non-offline target nodes list for selector options
    const targetOptions = Object.values(telemetry.nodes)
      .filter(n => n.id !== workload.node && n.status !== "Offline" && n.status !== "Decommissioned")
      .map(n => `<option value="${n.id}">${n.name}</option>`)
      .join('');

    const card = document.createElement("div");
    card.className = "workload-card";
    card.style.display = "flex";
    card.style.flexDirection = "column";
    card.style.gap = "6px";
    
    card.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
        <div class="workload-meta">
          <span class="workload-name">${workload.name}</span>
          <span class="workload-type-size">${workload.type} • ${workload.sizeGB} GB</span>
        </div>
        <span class="workload-node-badge">${telemetry.nodes[workload.node]?.name || workload.node}</span>
      </div>
      <div style="display: flex; gap: 6px; width: 100%; align-items: center; justify-content: flex-end; border-top: 1px solid rgba(255,255,255,0.03); padding-top: 6px;">
        <span style="font-size: 8px; color: var(--text-muted); text-transform: uppercase;">Manual Route:</span>
        <select class="migrate-select" data-wl-id="${workload.id}" style="background: #141526; color: var(--text-secondary); font-size: 9px; padding: 2px 4px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.1); outline: none;">
          ${targetOptions}
        </select>
        <button class="migrate-submit-btn btn" data-wl-id="${workload.id}" style="padding: 2px 6px; font-size: 9px; border-radius: 4px; border: 1px solid var(--cyan); background: rgba(0, 229, 255, 0.05); color: var(--cyan); cursor: pointer;">➜</button>
      </div>
    `;
    workloadsContainer.appendChild(card);
  });

  // Operator Mode Indicator
  if (operator.operatorType === "gemini") {
    const active = operator.hasApiKey();
    operatorModeBadge.textContent = active ? "Gemini 3.5 Active" : "Gemini Key Req.";
    operatorModeBadge.className = `node-status-badge ${active ? 'status-normal' : 'status-warning'}`;
  } else if (operator.operatorType === "ollama") {
    operatorModeBadge.textContent = `Ollama: ${operator.ollamaModel}`;
    operatorModeBadge.className = "node-status-badge status-normal";
  } else {
    operatorModeBadge.textContent = "Mock Active";
    operatorModeBadge.className = "node-status-badge status-warning";
  }
}

// Animate data packet along dynamic path
function triggerPacketAnimation(srcNode, destNode, callback) {
  const pulseEl = getPulseEl(srcNode.id, destNode.id);
  if (!pulseEl) {
    if (callback) callback();
    return;
  }

  pulseEl.style.display = "block";
  
  const animation = {
    src: srcNode,
    dest: destNode,
    pulse: pulseEl,
    progress: 0,
    speed: 0.015, // speed of movement (higher = faster)
    onComplete: callback
  };
  
  activeAnimations.push(animation);
}

// Map node pairings to pulse elements
function getPulseEl(srcId, destId) {
  const pair = [srcId, destId].sort().join("-");
  if (pair === "Artemis-Lunar-L1-LEO-Orbit-Alpha") return pulseLeoArtemis;
  if (pair === "LEO-Orbit-Alpha-Mariana-Hydro-Alpha") return pulseLeoMariana;
  if (pair === "Artemis-Lunar-L1-Mariana-Hydro-Alpha") return pulseArtemisMariana;
  if (pair === "Ares-Gateway-Mars-LEO-Orbit-Alpha") return pulseMarsLeo;
  return null;
}

// Render dynamic loop
function renderLoop(now) {
  const timeDelta = (now - lastTime) / 1000;
  lastTime = now;

  // Ticks physical orbits
  telemetry.update(timeDelta);

  // Update SVG node positions
  Object.values(telemetry.nodes).forEach(node => {
    const svgGroup = document.getElementById(`svg-node-${node.id}`);
    if (svgGroup) {
      svgGroup.setAttribute("transform", `translate(${node.x}, ${node.y})`);
      
      // Update core colors based on health/anomaly
      const innerCore = svgGroup.querySelector(".node-circle-core");
      const outerGlow = svgGroup.querySelector(".node-circle-glow");
      
      if (node.status === "Warning") {
        svgGroup.setAttribute("opacity", "1");
        innerCore.setAttribute("fill", "var(--orange)");
        outerGlow.setAttribute("stroke", "var(--orange)");
        outerGlow.setAttribute("filter", "url(#glow-cyan)"); // warning shadow
      } else if (node.status === "Danger") {
        svgGroup.setAttribute("opacity", "1");
        innerCore.setAttribute("fill", "var(--magenta)");
        outerGlow.setAttribute("stroke", "var(--magenta)");
        outerGlow.setAttribute("filter", "url(#glow-magenta)");
      } else if (node.status === "Offline") {
        svgGroup.setAttribute("opacity", "0.5");
        innerCore.setAttribute("fill", "#4b5563");
        outerGlow.setAttribute("stroke", "#4b5563");
        outerGlow.setAttribute("filter", "none");
      } else if (node.status === "Decommissioned") {
        svgGroup.setAttribute("opacity", "0.25");
        innerCore.setAttribute("fill", "#1f2937");
        outerGlow.setAttribute("stroke", "#1f2937");
        outerGlow.setAttribute("filter", "none");
      } else {
        svgGroup.setAttribute("opacity", "1");
        innerCore.setAttribute("fill", node.type === "ocean" ? "var(--magenta)" : "var(--cyan)");
        outerGlow.setAttribute("stroke", node.type === "ocean" ? "var(--magenta)" : "var(--cyan)");
        outerGlow.setAttribute("filter", node.type === "ocean" ? "url(#glow-magenta)" : "url(#glow-cyan)");
      }

      // Update map label text dynamically for self-healing operations
      const label = svgGroup.querySelector(".node-label");
      if (label) {
        if (node.printer.status === "Printing") {
          label.textContent = `${node.name} 🔧 ${Math.round(node.printer.progress)}%`;
          label.style.fill = "var(--orange)";
        } else if (node.roboticArm.status === "Installing") {
          label.textContent = `${node.name} ⚙️ ${Math.round(node.roboticArm.progress || 0)}%`;
          label.style.fill = "var(--magenta)";
        } else {
          label.textContent = node.name;
          label.style.fill = "";
        }
      }
    }
  });

  // Update space debris positioning on map
  if (svgDebris && telemetry.debris) {
    if (telemetry.debris.status !== "Inactive") {
      svgDebris.style.display = "block";
      svgDebris.setAttribute("transform", `translate(${telemetry.debris.x}, ${telemetry.debris.y})`);
      if (svgDebrisText) {
        if (telemetry.debris.status === "Approaching") {
          svgDebrisText.textContent = `⚠️ DEBRIS INTERCEPT (ETA: ${Math.max(0, Math.ceil(telemetry.debris.eta))}s)`;
        } else {
          svgDebrisText.textContent = `🚀 DEBRIS DODGED (PASSING)`;
        }
      }
    } else {
      svgDebris.style.display = "none";
    }
  }

  // Draw network lines dynamically (LEO to Moon L1, LEO to Ocean, Moon L1 to Ocean, Mars to LEO)
  const leoAlpha = telemetry.nodes["LEO-Orbit-Alpha"];
  const leoBeta = telemetry.nodes["LEO-Orbit-Beta"];
  const leoGamma = telemetry.nodes["LEO-Orbit-Gamma"];
  const leoDelta = telemetry.nodes["LEO-Orbit-Delta"];
  
  const moon = telemetry.nodes["Artemis-Lunar-L1"];
  const ocean = telemetry.nodes["Mariana-Hydro-Alpha"];
  const mars = telemetry.nodes["Ares-Gateway-Mars"];

  // LEO-Alpha to Lunar L1 link
  if (leoAlpha && moon) {
    pathLeoArtemis.setAttribute("d", `M ${leoAlpha.x} ${leoAlpha.y} L ${moon.x} ${moon.y}`);
    updatePathStatus(pathLeoArtemis, leoAlpha, moon);
  }
  // LEO-Delta (bottom LEO pod) to Subsea link
  if (leoDelta && ocean) {
    pathLeoMariana.setAttribute("d", `M ${leoDelta.x} ${leoDelta.y} L ${ocean.x} ${ocean.y}`);
    updatePathStatus(pathLeoMariana, leoDelta, ocean);
  }
  // Moon to Ocean link
  if (moon && ocean) {
    pathArtemisMariana.setAttribute("d", `M ${moon.x} ${moon.y} L ${ocean.x} ${ocean.y}`);
    updatePathStatus(pathArtemisMariana, moon, ocean);
  }
  // Mars to LEO-Gamma (outer LEO pod) link
  if (mars && leoGamma) {
    pathMarsLeo.setAttribute("d", `M ${mars.x} ${mars.y} L ${leoGamma.x} ${leoGamma.y}`);
    updatePathStatus(pathMarsLeo, mars, leoGamma);
  }

  // Draw LEO Constellation Ring links (Alpha -> Beta -> Gamma -> Delta -> Alpha)
  if (leoAlpha && leoBeta) {
    pathLeoAlphaBeta.setAttribute("d", `M ${leoAlpha.x} ${leoAlpha.y} L ${leoBeta.x} ${leoBeta.y}`);
    updatePathStatus(pathLeoAlphaBeta, leoAlpha, leoBeta);
  }
  if (leoBeta && leoGamma) {
    pathLeoBetaGamma.setAttribute("d", `M ${leoBeta.x} ${leoBeta.y} L ${leoGamma.x} ${leoGamma.y}`);
    updatePathStatus(pathLeoBetaGamma, leoBeta, leoGamma);
  }
  if (leoGamma && leoDelta) {
    pathLeoGammaDelta.setAttribute("d", `M ${leoGamma.x} ${leoGamma.y} L ${leoDelta.x} ${leoDelta.y}`);
    updatePathStatus(pathLeoGammaDelta, leoGamma, leoDelta);
  }
  if (leoDelta && leoAlpha) {
    pathLeoDeltaAlpha.setAttribute("d", `M ${leoDelta.x} ${leoDelta.y} L ${leoAlpha.x} ${leoAlpha.y}`);
    updatePathStatus(pathLeoDeltaAlpha, leoDelta, leoAlpha);
  }

  // Handle active data packet animations
  activeAnimations = activeAnimations.filter(anim => {
    anim.progress += anim.speed;
    
    if (anim.progress >= 1.0) {
      anim.pulse.style.display = "none";
      if (anim.onComplete) anim.onComplete();
      return false; // Remove completed animation
    }
    
    // Interpolate coordinates
    const currentX = (1 - anim.progress) * anim.src.x + anim.progress * anim.dest.x;
    const currentY = (1 - anim.progress) * anim.src.y + anim.progress * anim.dest.y;
    
    anim.pulse.setAttribute("cx", currentX);
    anim.pulse.setAttribute("cy", currentY);
    return true;
  });

  // Direct DOM updates for active progress bars at 60fps (smooth animations)
  Object.values(telemetry.nodes).forEach(node => {
    const cardEl = document.getElementById(`node-card-${node.id}`);
    if (cardEl) {
      // 1. Smooth 3D Printer updates
      const printerFill = cardEl.querySelector(".printer-progress-fill");
      const printerText = cardEl.querySelector(".printer-progress-text");
      if (printerFill && node.printer.status !== "Idle") {
        printerFill.style.width = `${node.printer.progress}%`;
      }
      if (printerText && node.printer.status !== "Idle") {
        printerText.textContent = `3D Printer: ${node.printer.status} (${node.printer.target}) - ${Math.round(node.printer.progress)}%`;
      }

      // 2. Smooth Robotic Arm updates
      const roboticFill = cardEl.querySelector(".robotic-progress-fill");
      const roboticText = cardEl.querySelector(".robotic-progress-text");
      if (roboticFill && node.roboticArm.status !== "Idle") {
        roboticFill.style.width = `${node.roboticArm.progress}%`;
      }
      if (roboticText && node.roboticArm.status !== "Idle") {
        roboticText.textContent = `Robotic Arm: ${node.roboticArm.status}... - ${Math.round(node.roboticArm.progress || 0)}%`;
      }
    }
  });

  // Ticks panel updates (throttled to 1000ms to allow clicks and stable selects in the DOM)
  if (now - lastUIUpdateTime > 1000) {
    const activeEl = document.activeElement;
    const isInteracting = activeEl && (activeEl.tagName === "SELECT" || activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA");
    
    if (!isInteracting) {
      updateDashboardUI();
      if (activeDetailNodeId) {
        renderNodeDetailModal();
      }
    }
    lastUIUpdateTime = now;
  }

  requestAnimationFrame(renderLoop);
}

function updatePathStatus(pathEl, nodeA, nodeB) {
  if (nodeA.status === "Offline" || nodeB.status === "Offline" || nodeA.status === "Decommissioned" || nodeB.status === "Decommissioned") {
    pathEl.setAttribute("class", "connection-line offline");
  } else if (nodeA.status !== "Normal" || nodeB.status !== "Normal") {
    pathEl.setAttribute("class", "connection-line warning");
  } else {
    pathEl.setAttribute("class", "connection-line active");
  }
}

// Trigger Anomaly workflow & invoke Gemini Operator
async function triggerAnomalyWorkflow(btn, anomalyId) {
  if (btn.classList.contains("active")) {
    // Resolve action clicked
    const anomaly = telemetry.anomalies[anomalyId];
    telemetry.clearAnomaly(anomaly.target);
    btn.classList.remove("active");
    btn.textContent = "Trigger";
    
    printTerminalLog(`Anomaly resolved on ${telemetry.nodes[anomaly.target].name}. Telemetry state reset to normal.`, true);
    updateDashboardUI();
    return;
  }

  // Triggering action
  const alertData = telemetry.triggerAnomaly(anomalyId);
  if (!alertData) return;

  btn.classList.add("active");
  btn.textContent = "Resolve";

  printTerminalLog(`HAZARD DETECTED: ${alertData.anomalyName} active at node ${alertData.nodeName}!`, true);
  printTerminalLog(alertData.description);
  printTerminalLog("Querying Gemini 3.5 Autonomous Operator for emergency routing plan...");

  updateDashboardUI();

  // Scroll target node card into view in the left sidebar and highlight it
  const targetCard = document.getElementById(`node-card-${alertData.nodeId}`);
  if (targetCard) {
    targetCard.classList.add("highlight-glow");
    targetCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
    setTimeout(() => targetCard.classList.remove("highlight-glow"), 1500);
  }

  // Call Gemini (with localStorage key or mock fallback)
  const result = await operator.generateMigrationPlan(telemetry, alertData);

  printTerminalLog(`[Gemini Reasoner]: ${result.reasoning}`);

  if (result.migrations && result.migrations.length > 0) {
    printTerminalLog(`Executing ${result.migrations.length} workload evacuations...`);

    result.migrations.forEach(migration => {
      const srcNode = telemetry.nodes[migration.from];
      const destNode = telemetry.nodes[migration.to];
      
      if (srcNode && destNode) {
        printTerminalLog(`Evacuating ${migration.workloadId} from ${srcNode.name} to ${destNode.name}... Reason: ${migration.reason}`);
        
        // Animate packets flying on map
        triggerPacketAnimation(srcNode, destNode, () => {
          // Perform actual data migration in model state
          telemetry.migrateWorkload(migration.workloadId, migration.to);
          updateDashboardUI();
          printTerminalLog(`Migration of ${migration.workloadId} completed. Link status nominal.`);
        });
      }
    });
  } else {
    printTerminalLog("No migrations recommended by Gemini Operator. Current nodes have sufficient safety boundaries.");
  }

  // Handle hardware self-healing repair suggestions from Gemini
  if (result.repairs && result.repairs.length > 0) {
    result.repairs.forEach(repair => {
      const node = telemetry.nodes[repair.nodeId];
      if (node) {
        printTerminalLog(`[ANO Action Cued]: ${repair.action}`);
        telemetry.startPrintingRepair(repair.nodeId, repair.component);
        
        // Listen for printing completion
        const checkRepairInterval = setInterval(() => {
          if (node.printer.status === "Idle" && node.roboticArm.status === "Idle") {
            clearInterval(checkRepairInterval);
            printTerminalLog(`[AI-ANO Self-Healing Alert]: Refabricated ${repair.component} successfully installed on ${node.name}. Status: NOMINAL.`);
            updateDashboardUI();
          }
        }, 1000);
      }
    });
  }
}

// Settings Modal interactions
function toggleModal(open) {
  isModalOpen = open;
  settingsModal.style.display = open ? "flex" : "none";
  if (open) {
    operatorTypeSelect.value = operator.operatorType;
    geminiKeyInput.value = operator.apiKey;
    ollamaUrlInput.value = operator.ollamaUrl;
    ollamaModelInput.value = operator.ollamaModel;
    toggleFormGroups(operator.operatorType);
  }
}

// Datacenter Detail Modal Interactions
function toggleNodeDetailModal(nodeId, open) {
  activeDetailNodeId = open ? nodeId : null;
  nodeDetailModal.style.display = open ? "flex" : "none";
  if (open) {
    renderNodeDetailModal();
  }
}

function renderNodeDetailModal() {
  if (!activeDetailNodeId) return;
  const node = telemetry.nodes[activeDetailNodeId];
  if (!node) return;

  // Title & Subtitle
  nodeDetailTitle.textContent = node.name;
  nodeDetailSubtitle.innerHTML = `
    <span class="node-status-badge ${node.status === 'Normal' ? 'status-normal' : 'status-warning'}">${node.status}</span>
    <span style="margin-left: 8px;">• TYPE: ${node.type.toUpperCase()}</span>
    <span style="margin-left: 8px;">• ORBIT: ${node.orbit ? `${node.orbit.radius}km` : 'SUBSEA ABYSS'}</span>
  `;

  // Telemetry details text
  nodeDetailTelemetry.innerHTML = `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
      <div><strong>Status:</strong> <span style="color: ${node.status === 'Normal' ? 'var(--green)' : 'var(--orange)'};">${node.status}</span></div>
      <div><strong>Base Latency:</strong> ${node.latency >= 1000 ? (node.latency/1000).toFixed(2) + 's' : node.latency + 'ms'}</div>
      <div><strong>CPU Processing:</strong> ${Math.round(node.cpu)}%</div>
      <div><strong>Core Temperature:</strong> ${node.temp.toFixed(1)}°C</div>
      <div><strong>Cooling Efficiency:</strong> ${node.cooling.efficiency}% (${node.cooling.status})</div>
      <div><strong>Power Feed:</strong> ${node.power.capacity}% (${node.power.source})</div>
    </div>
    <div style="margin-top: 8px; font-style: italic; color: var(--text-muted); font-size: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 8px; margin-bottom: 8px;">${node.description}</div>
    ${node.type === "space" ? `
      <div style="margin-top: 8px;">
        <button class="btn-control fire-thrusters-btn ${node.thrusterCooldown > 0 ? 'active' : ''} ${node.anomaly && node.anomaly.includes('Debris') ? 'hazard-pulse' : ''}" data-id="${node.id}" style="width: 100%; padding: 5px 8px; font-size: 10px; cursor: pointer; border-radius: 4px; border: 1px solid ${node.anomaly && node.anomaly.includes('Debris') ? 'var(--orange)' : 'rgba(255, 162, 0, 0.2)'}; background: ${node.anomaly && node.anomaly.includes('Debris') ? 'rgba(255, 162, 0, 0.15)' : 'rgba(255, 162, 0, 0.02)'}; color: var(--orange);" ${node.status === "Offline" || node.status === "Decommissioned" ? "disabled" : ""}>
          ${node.thrusterCooldown > 0 ? `🚀 Thrusters Fired (${Math.ceil(node.thrusterCooldown)}s)` : "🚀 Dodge: Enable Orbital Thrusters"}
        </button>
      </div>
    ` : ''}
  `;

  // Hosted Workloads
  const hosted = telemetry.workloads.filter(w => w.node === activeDetailNodeId);
  if (hosted.length === 0) {
    nodeDetailWorkloads.innerHTML = `<div style="color: var(--text-muted); font-size: 10px; font-style: italic; margin-top: 5px;">No active workloads mapped to this node.</div>`;
  } else {
    nodeDetailWorkloads.innerHTML = hosted.map(w => `
      <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 4px; padding: 6px 8px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <span style="color: var(--text-primary); font-weight: bold; font-size: 10px;">${w.name}</span>
          <div style="color: var(--text-muted); font-size: 8px;">${w.type} • ${w.sizeGB} GB</div>
        </div>
        <span style="font-family: var(--font-mono); font-size: 8px; background: rgba(0, 229, 255, 0.08); border: 1px solid rgba(0, 229, 255, 0.15); color: var(--cyan); padding: 1px 4px; border-radius: 2px;">ACTIVE</span>
      </div>
    `).join('');
  }

  // Server Racks Blade Grid
  const totalServers = node.servers.length;
  const onlineServers = node.servers.filter(s => s.status === 'Online').length;
  nodeRackStatus.textContent = `${onlineServers}/${totalServers} BLADES ONLINE`;
  nodeRackStatus.style.color = onlineServers === totalServers ? 'var(--green)' : 'var(--orange)';

  nodeRackGrid.innerHTML = node.servers.map(server => `
    <div class="server-blade ${server.status.toLowerCase()}" data-server-id="${server.id}" title="Rack ${server.rack} Slot ${server.slot}: ${server.status}">
      <span class="server-blade-lbl">${server.id}</span>
      <div class="server-blade-indicator"></div>
    </div>
  `).join('');
}

function toggleFormGroups(type) {
  if (type === "gemini") {
    geminiConfigGroup.style.display = "block";
    ollamaConfigGroup.style.display = "none";
  } else if (type === "ollama") {
    geminiConfigGroup.style.display = "none";
    ollamaConfigGroup.style.display = "block";
  } else {
    geminiConfigGroup.style.display = "none";
    ollamaConfigGroup.style.display = "none";
  }
}

// Init Event Listeners
function initEventListeners() {
  // Anomaly Buttons
  solarFlareBtn.addEventListener("click", () => triggerAnomalyWorkflow(solarFlareBtn, "solar_flare"));
  hydroLeakBtn.addEventListener("click", () => triggerAnomalyWorkflow(hydroLeakBtn, "hydro_leak"));
  solarStormBtn.addEventListener("click", () => triggerAnomalyWorkflow(solarStormBtn, "solar_storm"));
  if (debrisThreatBtn) {
    debrisThreatBtn.addEventListener("click", () => triggerAnomalyWorkflow(debrisThreatBtn, "space_debris"));
  }

  // Thrusters Fire Button Delegation (Both Sidebar Card and Modal Card)
  document.addEventListener("click", (e) => {
    const thrusterBtn = e.target.closest(".fire-thrusters-btn");
    if (thrusterBtn) {
      e.stopPropagation();
      const nodeId = thrusterBtn.getAttribute("data-id");
      const result = telemetry.fireNodeThrusters(nodeId);
      if (result) {
        printTerminalLog(`[Console Operator]: Fired orbital correction thrusters on ${telemetry.nodes[nodeId].name}. Shifting orbit path...`, true);
        updateDashboardUI();
        if (activeDetailNodeId) {
          renderNodeDetailModal();
        }
      }
    }
  });

  // Settings Modal Buttons
  openSettingsBtn.addEventListener("click", () => toggleModal(true));
  closeSettingsBtn.addEventListener("click", () => toggleModal(false));
  modalCancelBtn.addEventListener("click", () => toggleModal(false));

  // About Modal Buttons
  if (openAboutBtn && closeAboutBtn && aboutModal) {
    openAboutBtn.addEventListener("click", () => {
      aboutModal.style.display = "flex";
    });
    closeAboutBtn.addEventListener("click", () => {
      aboutModal.style.display = "none";
    });
    aboutModal.addEventListener("click", (e) => {
      if (e.target === aboutModal) {
        aboutModal.style.display = "none";
      }
    });
  }
  
  // Select Type change listener
  operatorTypeSelect.addEventListener("change", (e) => {
    toggleFormGroups(e.target.value);
  });
  
  modalSaveBtn.addEventListener("click", () => {
    operator.setSettings({
      operatorType: operatorTypeSelect.value,
      apiKey: geminiKeyInput.value,
      ollamaUrl: ollamaUrlInput.value,
      ollamaModel: ollamaModelInput.value
    });
    toggleModal(false);
    updateDashboardUI();
    
    let activeDesc = "Mock Simulation Engine";
    if (operator.operatorType === "gemini") {
      activeDesc = operator.hasApiKey() ? "Google Gemini 3.5 Flash (Cloud)" : "Gemini (Requires Key)";
    } else if (operator.operatorType === "ollama") {
      activeDesc = `Local Ollama Server (${operator.ollamaModel})`;
    }
    
    printTerminalLog(`AI Operator config updated. Active Engine: ${activeDesc}`);
  });

  // Data Center Node Controls (Power & Decommission)
  nodesContainer.addEventListener("click", (e) => {
    const powerBtn = e.target.closest(".toggle-power-btn");
    const decomBtn = e.target.closest(".decom-btn");
    
    if (powerBtn) {
      e.stopPropagation();
      const nodeId = powerBtn.getAttribute("data-id");
      const result = telemetry.toggleNodePower(nodeId);
      if (result) {
        printTerminalLog(`[Console Operator]: Toggled power state for ${telemetry.nodes[nodeId].name} to ${result.action === "powered_off" ? "OFFLINE" : "ONLINE"}.`, true);
        if (result.migrations.length > 0) {
          printTerminalLog(`Node shutdown initiated: Evacuating ${result.migrations.length} workloads...`);
          result.migrations.forEach(m => {
            const src = telemetry.nodes[m.from];
            const dest = telemetry.nodes[m.to];
            if (src && dest) {
              triggerPacketAnimation(src, dest, () => {
                printTerminalLog(`[Evac Complete]: Workload ${m.workloadName} successfully transited to ${dest.name}.`);
                updateDashboardUI();
              });
            }
          });
        }
        updateDashboardUI();
      }
    }
    
    if (decomBtn) {
      e.stopPropagation();
      const nodeId = decomBtn.getAttribute("data-id");
      if (confirm(`Permanently decommission data center ${telemetry.nodes[nodeId].name}? All workloads will be evacuated and the node will be deactivated.`)) {
        const result = telemetry.decommissionNode(nodeId);
        if (result) {
          printTerminalLog(`[Console Operator]: Decommissioning node ${telemetry.nodes[nodeId].name}...`, true);
          if (result.migrations.length > 0) {
            printTerminalLog(`Evacuating ${result.migrations.length} workloads...`);
            result.migrations.forEach(m => {
              const src = telemetry.nodes[m.from];
              const dest = telemetry.nodes[m.to];
              if (src && dest) {
                triggerPacketAnimation(src, dest, () => {
                  printTerminalLog(`[Evac Complete]: Workload ${m.workloadName} successfully transited to ${dest.name}.`);
                  updateDashboardUI();
                });
              }
            });
          }
          updateDashboardUI();
        }
      }
    }
  });

  // Manual Workload Migration Action
  workloadsContainer.addEventListener("click", (e) => {
    const migrateBtn = e.target.closest(".migrate-submit-btn");
    if (migrateBtn) {
      const wlId = migrateBtn.getAttribute("data-wl-id");
      const select = workloadsContainer.querySelector(`.migrate-select[data-wl-id="${wlId}"]`);
      if (select) {
        const targetNodeId = select.value;
        const workload = telemetry.workloads.find(w => w.id === wlId);
        const srcNode = telemetry.nodes[workload.node];
        const destNode = telemetry.nodes[targetNodeId];
        
        if (srcNode && destNode) {
          printTerminalLog(`[Console Operator]: Initiating manual routing of ${workload.name} from ${srcNode.name} to ${destNode.name}...`, true);
          triggerPacketAnimation(srcNode, destNode, () => {
            telemetry.migrateWorkload(wlId, targetNodeId);
            updateDashboardUI();
            printTerminalLog(`[Route Complete]: Workload ${wlId} established on ${destNode.name}.`);
          });
        }
      }
    }
  });

  // Datacenter Detail Modal Close
  closeDetailBtn.addEventListener("click", () => toggleNodeDetailModal(null, false));

  // Server Rack Blade Toggle Event Listener
  nodeRackGrid.addEventListener("click", (e) => {
    const blade = e.target.closest(".server-blade");
    if (blade && activeDetailNodeId) {
      const serverId = blade.getAttribute("data-server-id");
      const result = telemetry.toggleServerBlade(activeDetailNodeId, serverId);
      if (result) {
        printTerminalLog(`[Console Operator]: Toggled server blade ${serverId} on ${telemetry.nodes[activeDetailNodeId].name} to ${result.newStatus.toUpperCase()} (Online capacity: ${result.onlineRatio}).`, true);
        renderNodeDetailModal();
        updateDashboardUI();
      }
    }
  });

  // Map zoom variables and handlers
  let zoomLevel = 1.0;
  const mapZoomGroup = document.getElementById("map-zoom-group");
  const zoomInBtn = document.getElementById("zoom-in-btn");
  const zoomOutBtn = document.getElementById("zoom-out-btn");
  const zoomResetBtn = document.getElementById("zoom-reset-btn");
  const mapSvg = document.getElementById("map-svg");

  if (zoomInBtn && zoomOutBtn && zoomResetBtn && mapZoomGroup) {
    zoomInBtn.addEventListener("click", () => {
      zoomLevel = Math.min(3.0, zoomLevel + 0.25);
      mapZoomGroup.style.transform = `scale(${zoomLevel})`;
      printTerminalLog(`[Console Operator]: Map zoom adjusted to ${Math.round(zoomLevel * 100)}%`);
    });
    
    zoomOutBtn.addEventListener("click", () => {
      zoomLevel = Math.max(0.5, zoomLevel - 0.25);
      mapZoomGroup.style.transform = `scale(${zoomLevel})`;
      printTerminalLog(`[Console Operator]: Map zoom adjusted to ${Math.round(zoomLevel * 100)}%`);
    });
    
    zoomResetBtn.addEventListener("click", () => {
      zoomLevel = 1.0;
      mapZoomGroup.style.transform = `scale(1.0)`;
      printTerminalLog(`[Console Operator]: Map zoom reset to default (100%)`);
    });
  }

  // Mouse wheel scroll zoom
  if (mapSvg && mapZoomGroup) {
    mapSvg.addEventListener("wheel", (e) => {
      e.preventDefault();
      const zoomFactor = 0.08;
      if (e.deltaY < 0) {
        zoomLevel = Math.min(3.0, zoomLevel + zoomFactor);
      } else {
        zoomLevel = Math.max(0.5, zoomLevel - zoomFactor);
      }
      mapZoomGroup.style.transform = `scale(${zoomLevel})`;
    }, { passive: false });
  }
}

// Application startup
document.addEventListener("DOMContentLoaded", () => {
  initSvgBackground();
  createSvgNodes();
  initEventListeners();
  updateDashboardUI();
  
  printTerminalLog("Operator authorization: SUCCESS.");
  printTerminalLog("Laser communication lines online. Speed of light parameters synchronized.");
  
  // Start orbit render loop
  requestAnimationFrame(renderLoop);
});
