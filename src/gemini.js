// Gemini & Ollama Operator API connector for StellarNet

export class GeminiOperator {
  constructor() {
    this.apiKey = localStorage.getItem("stellarnet_gemini_key") || "";
    this.operatorType = localStorage.getItem("stellarnet_operator_type") || "mock";
    this.ollamaUrl = localStorage.getItem("stellarnet_ollama_url") || "http://localhost:11434";
    this.ollamaModel = localStorage.getItem("stellarnet_ollama_model") || "gemma2";
  }

  setSettings(settings) {
    this.operatorType = settings.operatorType || "mock";
    this.apiKey = settings.apiKey || "";
    this.ollamaUrl = settings.ollamaUrl || "http://localhost:11434";
    this.ollamaModel = settings.ollamaModel || "gemma2";

    localStorage.setItem("stellarnet_operator_type", this.operatorType);
    localStorage.setItem("stellarnet_gemini_key", this.apiKey);
    localStorage.setItem("stellarnet_ollama_url", this.ollamaUrl);
    localStorage.setItem("stellarnet_ollama_model", this.ollamaModel);
  }

  hasApiKey() {
    return this.apiKey && this.apiKey.trim().length > 0;
  }

  async generateMigrationPlan(telemetryState, anomalyEvent) {
    if (this.operatorType === "mock") {
      return this.getMockMigrationPlan(telemetryState, anomalyEvent);
    }

    if (this.operatorType === "ollama") {
      return this.generateOllamaPlan(telemetryState, anomalyEvent);
    }

    // Default to Gemini (if API Key is missing, fall back to mock)
    if (!this.hasApiKey()) {
      return this.getMockMigrationPlan(telemetryState, anomalyEvent);
    }

    const systemPrompt = `You are the StellarNet Autonomous Network Operator (AI-ANO), a specialized deep-tech routing and hardware repair AI.
Your job is to analyze the real-time status of data centers distributed across Earth's deep oceans and the solar system (LEO orbit, Lunar L1, Mars gateway).
You must analyze any active anomalies (which degrade node metrics and cause physical component damage) and recommend:
1. Workload Migrations: Temporary offloading of operations to guarantee stability.
2. Self-Healing Hardware Repairs: Initiate 3D printing and robotic arm installation of faulty components to fix the hardware locally.

Constraints:
1. "LEO-Orbit-Alpha" has 12ms latency, Solar power, high throughput. Components: Transceiver-Array, Charge-Controller, Laser-Diode.
2. "Artemis-Lunar-L1" has 1280ms latency, exposed to solar flares. Components: Mainframe-Bus, Solar-Regulator, Thermal-Radiator.
3. "Mariana-Hydro-Alpha" has 4ms latency, tidal power, infinite water cooling (very efficient). Components: Chamber-Seal, Coolant-Pump, Fiber-Coupler.
4. "Ares-Gateway-Mars" has 240,000ms latency. Subject to dust storms. Components: Optics-Deflector, Battery-Relay, Signal-Amplifier.

Available workloads:
${JSON.stringify(telemetryState.workloads, null, 2)}

Active Anomaly Event details:
${JSON.stringify(anomalyEvent, null, 2)}

Node Details (including component health states):
${JSON.stringify(telemetryState.nodes, null, 2)}

Determine:
1. Which workloads should be migrated.
2. Which faulty physical component (health < 50) must be refabricated by the local 3D printer.
Format your response exactly matching the requested JSON schema.`;

    const requestBody = {
      contents: [
        {
          parts: [
            { text: systemPrompt }
          ]
        }
      ],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            migrations: {
              type: "ARRAY",
              description: "List of recommended workload migrations",
              items: {
                type: "OBJECT",
                properties: {
                  workloadId: { type: "STRING", description: "ID of the workload to migrate" },
                  from: { type: "STRING", description: "Source node ID" },
                  to: { type: "STRING", description: "Target node ID" },
                  reason: { type: "STRING", description: "Technical explanation for this specific migration" }
                },
                required: ["workloadId", "from", "to", "reason"]
              }
            },
            repairs: {
              type: "ARRAY",
              description: "List of recommended hardware self-healing repairs to initiate via local 3D printer",
              items: {
                type: "OBJECT",
                properties: {
                  nodeId: { type: "STRING", description: "ID of the node requiring repair" },
                  component: { type: "STRING", description: "Name of the damaged component to print" },
                  action: { type: "STRING", description: "Detailed print/replace instruction for robotic arm" }
                },
                required: ["nodeId", "component", "action"]
              }
            },
            reasoning: { type: "STRING", description: "High-level diagnostic assessment of the solar system network status and routing decisions." }
          },
          required: ["migrations", "repairs", "reasoning"]
        }
      }
    };

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${this.apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(requestBody)
        }
      );

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Gemini API HTTP ${response.status}: ${errText}`);
      }

      const responseData = await response.json();
      const textResult = responseData.candidates[0].content.parts[0].text;
      return JSON.parse(textResult);

    } catch (error) {
      console.error("Gemini API call failed, using mock agent fallback:", error);
      return {
        ...this.getMockMigrationPlan(telemetryState, anomalyEvent),
        error: error.message
      };
    }
  }

  async generateOllamaPlan(telemetryState, anomalyEvent) {
    const systemPrompt = `You are the StellarNet Autonomous Network Operator (AI-ANO), a specialized deep-tech routing and hardware repair AI.
Analyze the current solar/oceanic network health and anomalies. Select workload migrations and print cued hardware repairs.
Respond strictly in raw, valid JSON matching the following schema. Do NOT wrap it in markdown code blocks or add explanatory text.

JSON Schema:
{
  "migrations": [
    { "workloadId": "WL-101", "from": "Artemis-Lunar-L1", "to": "Mariana-Hydro-Alpha", "reason": "Reason details" }
  ],
  "repairs": [
    { "nodeId": "Artemis-Lunar-L1", "component": "Solar-Regulator", "action": "3D printing details cued to local robotic arm swaps" }
  ],
  "reasoning": "Diagnostic description"
}

Available workloads:
${JSON.stringify(telemetryState.workloads)}

Active Anomaly details:
${JSON.stringify(anomalyEvent)}

Nodes health:
${JSON.stringify(
  Object.values(telemetryState.nodes).map(n => ({
    id: n.id,
    status: n.status,
    components: n.components
  }))
)}
`;

    try {
      const response = await fetch(`${this.ollamaUrl}/api/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: this.ollamaModel,
          prompt: systemPrompt,
          format: "json", // Forces Ollama to output valid JSON
          stream: false
        })
      });

      if (!response.ok) {
        throw new Error(`Ollama API HTTP ${response.status}`);
      }

      const responseData = await response.json();
      const rawText = responseData.response;
      return JSON.parse(rawText.trim());

    } catch (error) {
      console.error("Ollama API call failed, using mock agent fallback:", error);
      return {
        ...this.getMockMigrationPlan(telemetryState, anomalyEvent),
        error: error.message
      };
    }
  }

  getMockMigrationPlan(telemetryState, anomalyEvent) {
    const response = {
      migrations: [],
      repairs: [],
      reasoning: ""
    };

    if (!anomalyEvent) {
      response.reasoning = "System telemetry nominal. No active routing hazards detected across the network grid.";
      return response;
    }

    if (anomalyEvent.anomalyName === "Solar Storm") {
      const targets = telemetryState.workloads.filter(w => w.node === "Artemis-Lunar-L1");
      targets.forEach(w => {
        response.migrations.push({
          workloadId: w.id,
          from: "Artemis-Lunar-L1",
          to: "Mariana-Hydro-Alpha",
          reason: `Migrating heavy compute task ${w.name} to oceanic node Mariana Hydro Alpha. Deep water provides 98% cooling and zero solar radiation risk, shielding the memory arrays from cosmic ray bit-flips.`
        });
      });
      response.repairs.push({
        nodeId: "Artemis-Lunar-L1",
        component: "Solar-Regulator",
        action: "3D print a high-grade sintered carbon-graphene replacement Solar-Regulator to resolve overvoltage surge damage, and align secondary robotic assembly arm for module swap."
      });
      response.reasoning = "[MOCK OPERATOR] X-Class Solar Flare warning active at Lunar L1. Transiting all active workloads via laser relays to Deep Sea Pacific vaults. Initiated local 3D print queue for damaged Solar-Regulator.";
    } else if (anomalyEvent.anomalyName === "Hydrostatic Pressure Leak") {
      const targets = telemetryState.workloads.filter(w => w.node === "Mariana-Hydro-Alpha");
      targets.forEach(w => {
        response.migrations.push({
          workloadId: w.id,
          from: "Mariana-Hydro-Alpha",
          to: "LEO-Orbit-Alpha",
          reason: `Evacuating latency critical workload ${w.name} to low-latency orbital node LEO Orbit Alpha. High throughput laser connection maintains low overhead while ocean capsule undergoes automatic pressure equalization.`
        });
      });
      response.repairs.push({
        nodeId: "Mariana-Hydro-Alpha",
        component: "Chamber-Seal",
        action: "Deploy titanium-infused polymer resin print head to synthesize a replacement gasket ring for Capsule Chamber B, and cue subsea arm hydraulic sweep to insert seal."
      });
      response.reasoning = "[MOCK OPERATOR] Hydrostatic seal alert in Capsule Chamber B. Moving low-latency workloads to Low Earth Orbit. Initiated 3D resin printing for Chamber-Seal gasket.";
    } else if (anomalyEvent.anomalyName === "Martian Dust Storm") {
      const targets = telemetryState.workloads.filter(w => w.node === "Ares-Gateway-Mars");
      targets.forEach(w => {
        response.migrations.push({
          workloadId: w.id,
          from: "Ares-Gateway-Mars",
          to: "Mariana-Hydro-Alpha",
          reason: `Re-routing archival data ${w.name} to ocean terminal to reduce planetary battery discharge while Mars solar arrays are covered in dust.`
        });
      });
      response.repairs.push({
        nodeId: "Ares-Gateway-Mars",
        component: "Optics-Deflector",
        action: "Sinter new transparent quartz glass Optics-Deflector to restore solar absorption tracking capabilities, and activate orbit arm sweep to replace current dust-covered lens."
      });
      response.reasoning = "[MOCK OPERATOR] Dust storm active on Mars. Discharging Gateway batteries. Archiving long-term jobs back to Pacific nodes. Synthesizing replacement Optics-Deflector deflector on local Mars node printer.";
    }

    return response;
  }
}
