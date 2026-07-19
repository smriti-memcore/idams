// Telemetry simulation logic for StellarNet

export class TelemetrySystem {
  constructor() {
    this.nodes = {
      "LEO-Orbit-Alpha": {
        id: "LEO-Orbit-Alpha",
        name: "LEO Orbit Alpha",
        type: "space",
        orbit: { radius: 75, speed: 0.05, angle: 0 },
        x: 0,
        y: 0,
        latency: 12, // ms
        cpu: 45, // %
        temp: 15, // °C
        power: { source: "Solar Array", capacity: 100, status: "Normal" },
        cooling: { efficiency: 82, status: "Optimal" },
        status: "Normal",
        anomaly: null,
        description: "Low Earth Orbit satellite node Alpha. High throughput, low orbital latency. Relies entirely on solar storage cells.",
        components: { "Transceiver-Array": 100, "Charge-Controller": 100, "Laser-Diode": 100 },
        printer: { status: "Idle", progress: 0, target: null },
        roboticArm: { status: "Idle" }
      },
      "LEO-Orbit-Beta": {
        id: "LEO-Orbit-Beta",
        name: "LEO Orbit Beta",
        type: "space",
        orbit: { radius: 75, speed: 0.05, angle: Math.PI / 2 },
        x: 0,
        y: 0,
        latency: 12, // ms
        cpu: 32, // %
        temp: 14, // °C
        power: { source: "Solar Array", capacity: 100, status: "Normal" },
        cooling: { efficiency: 84, status: "Optimal" },
        status: "Normal",
        anomaly: null,
        description: "Low Earth Orbit satellite node Beta. Formulates constellation spacing at 90 degrees offset.",
        components: { "Transceiver-Array": 100, "Charge-Controller": 100, "Laser-Diode": 100 },
        printer: { status: "Idle", progress: 0, target: null },
        roboticArm: { status: "Idle" }
      },
      "LEO-Orbit-Gamma": {
        id: "LEO-Orbit-Gamma",
        name: "LEO Orbit Gamma",
        type: "space",
        orbit: { radius: 75, speed: 0.05, angle: Math.PI },
        x: 0,
        y: 0,
        latency: 12, // ms
        cpu: 28, // %
        temp: 12, // °C
        power: { source: "Solar Array", capacity: 100, status: "Normal" },
        cooling: { efficiency: 86, status: "Optimal" },
        status: "Normal",
        anomaly: null,
        description: "Low Earth Orbit satellite node Gamma. Spaced at 180 degrees offset for continuous planetary coverage.",
        components: { "Transceiver-Array": 100, "Charge-Controller": 100, "Laser-Diode": 100 },
        printer: { status: "Idle", progress: 0, target: null },
        roboticArm: { status: "Idle" }
      },
      "LEO-Orbit-Delta": {
        id: "LEO-Orbit-Delta",
        name: "LEO Orbit Delta",
        type: "space",
        orbit: { radius: 75, speed: 0.05, angle: 3 * Math.PI / 2 },
        x: 0,
        y: 0,
        latency: 12, // ms
        cpu: 22, // %
        temp: 13, // °C
        power: { source: "Solar Array", capacity: 100, status: "Normal" },
        cooling: { efficiency: 83, status: "Optimal" },
        status: "Normal",
        anomaly: null,
        description: "Low Earth Orbit satellite node Delta. Spaced at 270 degrees offset to complete the mesh orbit.",
        components: { "Transceiver-Array": 100, "Charge-Controller": 100, "Laser-Diode": 100 },
        printer: { status: "Idle", progress: 0, target: null },
        roboticArm: { status: "Idle" }
      },
      "Artemis-Lunar-L1": {
        id: "Artemis-Lunar-L1",
        name: "Artemis Lunar L1",
        type: "space",
        orbit: { radius: 125, speed: 0.005, angle: Math.PI / 4 },
        x: 0,
        y: 0,
        latency: 1280, // ms (speed of light delay to Moon)
        cpu: 28,
        temp: 45,
        power: { source: "Continuous Solar", capacity: 100, status: "Normal" },
        cooling: { efficiency: 65, status: "Nominal" },
        status: "Normal",
        anomaly: null,
        description: "Moon-Earth Lagrange L1 relay datacenter. Constant solar energy but exposed to cosmic rays and solar flares.",
        components: { "Mainframe-Bus": 100, "Solar-Regulator": 100, "Thermal-Radiator": 100 },
        printer: { status: "Idle", progress: 0, target: null },
        roboticArm: { status: "Idle" }
      },
      "Mariana-Hydro-Alpha": {
        id: "Mariana-Hydro-Alpha",
        name: "Mariana Hydro Alpha",
        type: "ocean",
        x: 300,
        y: 415,
        latency: 4, // ms
        cpu: 18,
        temp: 3.5, // °C (deep sea cooling)
        power: { source: "Tidal Generator", capacity: 100, status: "Grid Tied" },
        cooling: { efficiency: 98, status: "Excellent" },
        status: "Normal",
        anomaly: null,
        description: "Subsea data center capsule anchored at 8,000m depth in the Pacific. Free infinite cooling, low latency, but hard to service.",
        components: { "Chamber-Seal": 100, "Coolant-Pump": 100, "Fiber-Coupler": 100 },
        printer: { status: "Idle", progress: 0, target: null },
        roboticArm: { status: "Idle" }
      },
      "Ares-Gateway-Mars": {
        id: "Ares-Gateway-Mars",
        name: "Ares Gateway Mars",
        type: "space",
        orbit: { radius: 175, speed: 0.002, angle: Math.PI },
        x: 0,
        y: 0,
        latency: 240000, // ms
        cpu: 12,
        temp: -25,
        power: { source: "Dual Solar Arrays", capacity: 85, status: "Normal" },
        cooling: { efficiency: 90, status: "Optimal" },
        status: "Normal",
        anomaly: null,
        description: "Orchestration node orbiting Mars. Subject to high solar latency and solar wind storms.",
        components: { "Optics-Deflector": 100, "Battery-Relay": 100, "Signal-Amplifier": 100 },
        printer: { status: "Idle", progress: 0, target: null },
        roboticArm: { status: "Idle" }
      }
    };
    this.timeScale = 1.0;
    this.debris = {
      x: -100,
      y: -100,
      vx: 0,
      vy: 0,
      status: "Inactive", // "Inactive", "Approaching", "Passing", "Cleared"
      targetNodeId: null,
      eta: 0
    };

    // Generate 4x4 servers grid (16 blades) for each node dynamically
    for (const key in this.nodes) {
      const node = this.nodes[key];
      node.servers = [];
      for (let r = 1; r <= 4; r++) {
        for (let s = 1; s <= 4; s++) {
          node.servers.push({
            id: `R${r}-S${s}`,
            rack: r,
            slot: s,
            status: Math.random() < 0.05 ? "Offline" : "Online" // Small chance of starting offline
          });
        }
      }
    }
    this.anomalies = {
      solar_flare: {
        target: "Artemis-Lunar-L1",
        name: "Solar Storm",
        description: "Class X Solar Flare heading towards Lunar L1. Radiation index: 9.8/10. High risk of bit flips.",
        effect: (node) => {
          node.status = "Warning";
          node.anomaly = "Solar Flare Alert (Radiation 9.8/10)";
          node.cooling.efficiency = 52;
          node.temp = 68;
          node.power.capacity = 120;
          node.components["Solar-Regulator"] = 15; // Damaged regulator
        }
      },
      hydro_leak: {
        target: "Mariana-Hydro-Alpha",
        name: "Hydrostatic Pressure Leak",
        description: "Minor seal leak detected in Capsule Chamber B. Internal pressure rising: 1.2 atm. Cooling performance compromised.",
        effect: (node) => {
          node.status = "Warning";
          node.anomaly = "Hydrostatic Chamber B Leak (1.2 atm)";
          node.cooling.efficiency = 38;
          node.temp = 28.5;
          node.components["Chamber-Seal"] = 8; // Damaged seal
        }
      },
      solar_storm: {
        target: "Ares-Gateway-Mars",
        name: "Martian Dust Storm",
        description: "Global dust storm on Mars surface obscuring orbits. Solar panel input reduced to 15%. Batteries draining.",
        effect: (node) => {
          node.status = "Warning";
          node.anomaly = "Global Dust Storm (Solar Input 15%)";
          node.power.capacity = 15;
          node.power.status = "Battery Reserve (85 mins left)";
          node.components["Optics-Deflector"] = 22; // Blocked/damaged optics deflector
        }
      },
      space_debris: {
        target: "LEO-Orbit-Alpha",
        name: "Debris Collision Threat",
        description: "Defunct rocket shell detected on intercept path with LEO Orbit Alpha. High risk of structure puncture.",
        effect: (node) => {
          node.status = "Warning";
          node.anomaly = "Debris Intercept Warning (ETA 10s)";
          node.thrusterCooldown = 0;
          
          this.debris.status = "Approaching";
          this.debris.targetNodeId = node.id;
          this.debris.eta = 10.0;
          this.debris.x = 550;
          this.debris.y = 50;
        }
      }
    };
    
    // Default active workloads to migrate
    this.workloads = [
      { id: "WL-101", name: "DeepMind AlphaFold V3 Run", node: "Artemis-Lunar-L1", cpuReq: 35, sizeGB: 850, type: "Heavy Compute" },
      { id: "WL-102", name: "High-Frequency Trade Ledger", node: "Mariana-Hydro-Alpha", cpuReq: 8, sizeGB: 50, type: "Ultra-Low Latency" },
      { id: "WL-103", name: "Venture Fund Sentiment Aggregator", node: "LEO-Orbit-Alpha", cpuReq: 15, sizeGB: 200, type: "General Database" },
      { id: "WL-104", name: "Mars Colonist Biotech Vault Backup", node: "Ares-Gateway-Mars", cpuReq: 5, sizeGB: 4000, type: "Cold Archival Storage" }
    ];
  }

  update(timeDelta) {
    const center = { x: 300, y: 190 };

    for (const key in this.nodes) {
      const node = this.nodes[key];
      
      // Orbit updates (with dynamic thruster radial shifts)
      if (node.type === "space") {
        if (node.thrusterCooldown === undefined) node.thrusterCooldown = 0;
        
        if (node.thrusterCooldown > 0) {
          node.thrusterCooldown -= timeDelta * this.timeScale;
        }

        const targetRadius = node.thrusterCooldown > 0 ? node.orbit.radius + 35 : node.orbit.radius;
        node.orbit.currentRadius = (node.orbit.currentRadius || node.orbit.radius) + (targetRadius - (node.orbit.currentRadius || node.orbit.radius)) * 0.1;

        node.orbit.angle += node.orbit.speed * timeDelta * this.timeScale;
        node.x = center.x + node.orbit.currentRadius * Math.cos(node.orbit.angle);
        node.y = center.y + node.orbit.currentRadius * Math.sin(node.orbit.angle);
        
        if (node.status === "Normal") {
          node.cpu = Math.max(5, Math.min(95, node.cpu + (Math.random() - 0.5) * 4));
        } else {
          node.cpu = Math.max(5, Math.min(99, node.cpu + (Math.random() - 0.3) * 6));
        }
      } else if (node.type === "ocean") {
        node.cpu = Math.max(5, Math.min(95, node.cpu + (Math.random() - 0.5) * 2));
      }

      // Space Debris Interceptor Physics Updates
      if (this.debris && this.debris.status !== "Inactive") {
        if (this.debris.status === "Approaching") {
          const target = this.nodes[this.debris.targetNodeId];
          if (target) {
            this.debris.eta -= timeDelta * this.timeScale;
            if (this.debris.eta > 0) {
              // Interpolate directly to meet target node at exactly eta=0
              const dx = target.x - this.debris.x;
              const dy = target.y - this.debris.y;
              this.debris.x += (dx / (this.debris.eta > 0.05 ? this.debris.eta : 0.05)) * timeDelta * this.timeScale;
              this.debris.y += (dy / (this.debris.eta > 0.05 ? this.debris.eta : 0.05)) * timeDelta * this.timeScale;
              
              target.anomaly = `Debris Threat (Collision ETA: ${Math.max(0, Math.ceil(this.debris.eta))}s)`;
            } else {
              // Collision Threshold check: check if thrusters are fired (cooldown is active)
              if (target.thrusterCooldown > 0) {
                // Success: Dodged! Debris flies past
                this.debris.status = "Passing";
                this.debris.vx = -220; // fly off-screen left
                this.debris.vy = 80;
                target.status = "Normal";
                target.anomaly = null;
              } else {
                // Failure: direct hit collision strike!
                this.debris.status = "Inactive";
                this.debris.x = -100;
                this.debris.y = -100;
                
                target.status = "Danger";
                target.anomaly = "CRITICAL: Space Debris Impact! Puncture Alert!";
                target.components["Transceiver-Array"] = 10;
                target.components["Laser-Diode"] = 8;
                
                // Immediately cue the 3D printer self-healing loop
                this.startPrintingRepair(target.id, "Laser-Diode");
              }
            }
          }
        } else if (this.debris.status === "Passing") {
          this.debris.x += this.debris.vx * timeDelta * this.timeScale;
          this.debris.y += this.debris.vy * timeDelta * this.timeScale;
          if (this.debris.x < -50 || this.debris.y > 500) {
            this.debris.status = "Inactive";
            this.debris.x = -100;
            this.debris.y = -100;
          }
        }
      }

      // 3D printing auto repair simulator tick
      if (node.printer.status === "Printing") {
        node.printer.progress += 8 * timeDelta * this.timeScale; // Ticks up repair speed
        if (node.printer.progress >= 100) {
          node.printer.status = "Complete";
          node.printer.progress = 100;
          node.roboticArm.status = "Installing";
        }
      } else if (node.roboticArm.status === "Installing") {
        // Robotic arm install cycle (takes a few seconds)
        node.roboticArm.progress = (node.roboticArm.progress || 0) + 12 * timeDelta * this.timeScale;
        if (node.roboticArm.progress >= 100) {
          node.components[node.printer.target] = 100; // Refabricated component restored!
          node.roboticArm.status = "Idle";
          node.roboticArm.progress = 0;
          node.printer.status = "Idle";
          node.printer.progress = 0;
          node.printer.target = null;
        }
      }
    }
  }

  triggerAnomaly(anomalyId) {
    const anomaly = this.anomalies[anomalyId];
    if (!anomaly) return null;
    
    const node = this.nodes[anomaly.target];
    if (node) {
      anomaly.effect(node);
      return {
        nodeId: node.id,
        nodeName: node.name,
        anomalyName: anomaly.name,
        description: anomaly.description
      };
    }
    return null;
  }

  clearAnomaly(nodeId) {
    const node = this.nodes[nodeId];
    if (!node) return;
    
    node.status = "Normal";
    node.anomaly = null;
    
    if (nodeId === "Artemis-Lunar-L1") {
      node.cooling.efficiency = 65;
      node.temp = 45;
      node.power.capacity = 100;
    } else if (nodeId === "Mariana-Hydro-Alpha") {
      node.cooling.efficiency = 98;
      node.temp = 3.5;
    } else if (nodeId === "Ares-Gateway-Mars") {
      node.power.capacity = 85;
      node.power.status = "Normal";
    }
  }

  fireNodeThrusters(nodeId) {
    const node = this.nodes[nodeId];
    if (node && node.type === "space") {
      node.thrusterCooldown = 4.5; // Fire thrusters (4.5s radius shift)
      return true;
    }
    return false;
  }

  startPrintingRepair(nodeId, componentName) {
    const node = this.nodes[nodeId];
    if (node && node.components[componentName] !== undefined) {
      node.printer.status = "Printing";
      node.printer.progress = 0;
      node.printer.target = componentName;
      node.roboticArm.status = "Idle";
      node.roboticArm.progress = 0;
      return true;
    }
    return false;
  }

  migrateWorkload(workloadId, targetNodeId) {
    const workload = this.workloads.find(w => w.id === workloadId);
    const targetNode = this.nodes[targetNodeId];
    
    if (workload && targetNode) {
      const oldNodeId = workload.node;
      workload.node = targetNodeId;
      return {
        workloadId,
        oldNodeId,
        newNodeId: targetNodeId,
        workloadName: workload.name
      };
    }
    return null;
  }

  toggleNodePower(nodeId) {
    const node = this.nodes[nodeId];
    if (!node || node.status === "Decommissioned") return null;

    if (node.status === "Offline") {
      node.status = "Normal";
      if (nodeId === "Artemis-Lunar-L1") {
        node.cooling.efficiency = 65;
        node.temp = 45;
        node.power.capacity = 100;
      } else if (nodeId === "Mariana-Hydro-Alpha") {
        node.cooling.efficiency = 98;
        node.temp = 3.5;
        node.power.capacity = 100;
      } else if (nodeId === "Ares-Gateway-Mars") {
        node.power.capacity = 85;
        node.temp = -25;
      } else {
        node.power.capacity = 100;
        node.temp = 14;
      }
      return { nodeId, action: "powered_on", migrations: [] };
    } else {
      node.status = "Offline";
      node.cpu = 0;
      node.power.capacity = 0;
      node.anomaly = null;
      
      // Evacuate workloads
      const activeWorkloads = this.workloads.filter(w => w.node === nodeId);
      const activeNodes = Object.values(this.nodes).filter(n => n.id !== nodeId && n.status !== "Offline" && n.status !== "Decommissioned");
      const migrations = [];

      if (activeNodes.length > 0) {
        activeWorkloads.forEach(wl => {
          const target = activeNodes[Math.floor(Math.random() * activeNodes.length)];
          this.migrateWorkload(wl.id, target.id);
          migrations.push({ workloadId: wl.id, from: nodeId, to: target.id, workloadName: wl.name });
        });
      }
      return { nodeId, action: "powered_off", migrations };
    }
  }

  decommissionNode(nodeId) {
    const node = this.nodes[nodeId];
    if (!node || node.status === "Decommissioned") return null;

    node.status = "Decommissioned";
    node.cpu = 0;
    node.power.capacity = 0;
    node.anomaly = null;
    
    // Evacuate workloads
    const activeWorkloads = this.workloads.filter(w => w.node === nodeId);
    const activeNodes = Object.values(this.nodes).filter(n => n.id !== nodeId && n.status !== "Offline" && n.status !== "Decommissioned");
    const migrations = [];

    if (activeNodes.length > 0) {
      activeWorkloads.forEach(wl => {
        const target = activeNodes[Math.floor(Math.random() * activeNodes.length)];
        this.migrateWorkload(wl.id, target.id);
        migrations.push({ workloadId: wl.id, from: nodeId, to: target.id, workloadName: wl.name });
      });
    }
    return { nodeId, action: "decommissioned", migrations };
  }

  toggleServerBlade(nodeId, serverId) {
    const node = this.nodes[nodeId];
    if (!node) return null;

    const server = node.servers.find(s => s.id === serverId);
    if (!server) return null;

    if (server.status === "Online") {
      server.status = "Offline";
    } else {
      server.status = "Online";
    }

    // Recalculate Node CPU capacity ceiling based on online server count
    const totalServers = node.servers.length;
    const onlineServers = node.servers.filter(s => s.status === "Online").length;
    const ratio = onlineServers / totalServers;
    
    // Scale CPU dynamically relative to ratio
    node.cpu = Math.min(ratio * 100, node.cpu);

    return { serverId, newStatus: server.status, onlineRatio: `${onlineServers}/${totalServers}` };
  }

  getSystemOverview() {
    return {
      nodes: Object.values(this.nodes),
      workloads: this.workloads
    };
  }
}
