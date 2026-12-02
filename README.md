# 🛡️ AegisQA — Autonomous AI QA Automation Engineering Suite

> AegisQA is an advanced multi-agent autonomous testing suite that ingests Product Requirements, Backend API Specifications, and Frontend User Journeys, conducts real-time security threat modeling, and outputs production-ready, fully contained test suites in both **Jest (JavaScript)** and **pytest (Python)** formats.

**Author:** Arushi Shetty

---

## 📸 Web Application Dashboard

AegisQA features a high-fidelity, interactive **Glassmorphism Cyberpunk Dashboard** running locally at `http://localhost:3000`.

*   **📝 Multi-Input Sidebar:** Configure Product Requirements, API Specs, and E2E Flow parameters simultaneously.
*   **💻 Cognitive Terminal Logs:** Real-time typewriter logger tracing the agent's step-by-step thinking, threat-modeling, and compilation actions.
*   **💾 Local Workspace Synchronization:** Directly syncs generated/refined test suites to your physical filesystem with one click—no manual copying required!
*   **🚀 Clean Tabbed Output Workspace:** Tabs separating unit, API integration, and frontend browser E2E test cases, with instant code copy and language toggling (JS/Python).
*   **⚙️ Secure API Configuration:** Secure modal configuration persisting custom API keys in client-side storage, with priority fallback settings.
*   **🔊 Cyberpunk Audio Synthesis & Backdrop:** Embedded synthwave BGM pad and digitized retro clicking/beeping SFX synthesized entirely in-browser using Web Audio API—complete with vertical starfield warp animations.

---

## ✨ Features Breakdown

### 1. 💾 True Local Workspace Synchronization
AegisQA connects directly to your codebase. When you click **"Sync to Workspace"**, the Express backend writes individual test modules (`unit.test.js`, `test_unit.py`, etc.) directly into your physical directories. Any subsequent chat refinements update these files instantly, offering a true autonomous loop.

### 2. 🎛️ Three-Dimensional Context Alignment
Unlike basic AI test generators that only read simple sentences, AegisQA aligns the **business requirement** with the **backend endpoint parameters** and the **visual browser steps** to write E2E test cases with zero code gaps.

### 3. 🚨 Autonomous Threat Modeling & Vulnerability Interception
Every compilation run acts as a penetration testing audit. The agent flags security vulnerabilities (e.g. SQL Injections, parameter hijacking, brute-force stuffing, race-condition double allocation) and adds targeted, hostile test assertions to block them before merge.

### 4. 🌐 Dual-Engine Testing Architecture
AegisQA writes complete test cases synchronously in:
*   **JavaScript (Jest + Playwright)** with complete import declarations, mock session caches, and page locators.
*   **Python (pytest + Playwright)** featuring robust fixtures, asynchronous loops, and assertion checks.

### 5. 🦾 Failsafe Heuristic Engine & Network Resilience
To survive hostile networks, slow firewalls, or internet outages during live evaluation:
*   **🚀 45s High-Timeout Gateway:** Upgraded server-side connection buffers from 10s to **45s** to allow Gemini's cognitive models complete breathing room to output massive full-stack test files.
*   **🧩 Dynamic Client Heuristic Compiler:** If the server is completely blocked by firewalls or offline, the frontend's **Client Heuristic Compiler** takes over, parses your custom sentences, classifies your domain (Auth/Stripe/Search/Cart), extracts custom features, and dynamically compiles tailored test code on the fly!

---

## 🎨 Cyberpunk Visual & Sound Design

To elevate the presentation and wow judges during review:
*   **🌟 Floating Canvas Starfield:** A native 60fps canvas particle system floats stars gently in the background. 
*   **☄️ Hyperspace Warp Transition:** Clicking **"Delegate"** or **"Sync"** triggers a hyperdrive animation where the stars stretch into warp lines and speed across the screen.
*   **🎵 Space Ambient Synthesizer:** Play low-key, synthesized synthwave pad music completely generated via browser oscillator synthesis (Web Audio API) without loading heavy external `.mp3` assets.
*   **🔊 Digitized UI Click Sound Design:** All button clicks trigger synthesized laser clicks, sweeps, downward buzzers (errors), or C-major upward arpeggio confirmation codes (success).

---

## 🗺️ Architectural Flow

```text
       [USER INPUT] Reqs + API Specs + UI Flow
                         │
                         ▼
        ┌───────────────────────────────────┐
        │        AegisQA Web Portal         │
        │  (Holographic Stars & Synthesizer)│
        └─────────────────┬─────────────────┘
                          │
          ┌───────────────┴───────────────┐
          │ Network Check                 │
          ▼                               ▼
  [LIVE CONNECTIVITY]            [BLOCKED/OFFLINE]
          │                               │
          ▼                               ▼
┌───────────────────┐           ┌───────────────────┐
│ Express Server    │           │ Dynamic Client    │
│ (Local Workspace  │           │ Heuristic Engine  │
│  Sync Endpoint)   │           └─────────┬─────────┘
└─────────┬─────────┘                     │
          │ (REST API)                    │
          ▼                               │
┌───────────────────┐                     │
│ Google Gemini 2.5 │                     │
│ Flash AI Agent    │                     │
└─────────┬─────────┘                     │
          │ (JSON Schema)                 │
          ▼                               ▼
  ┌───────────────────────────────────────────────┐
  │ AegisQA Output Workspace                      │
  │ • Total Metrics Grid & Terminals Traces       │
  │ • Unit, Integration, E2E, & Security Code     │
  │ • True Filesystem Direct Sync & Flash Alerts  │
  └───────────────────────────────────────────────┘
```

---

## 📂 Repository Structure

```bash
AegisQA-Autonomous-QA-Agent/
├── server.js                # Express Server (Gemini endpoints & local fs Sync APIs)
├── package.json             # Root npm dependencies and execution scripts
├── .env.example             # Clean environment variables setup template
├── .gitignore               # Block credentials, cache files, and logs from Git
│
├── public/                  # Elegant Frontend Web Portal
│   ├── index.html           # Holographic layout & stars canvas backdrop
│   ├── styles.css           # Custom neon cyberpunk glassmorphic stylesheet
│   ├── app.js               # Starfield loops, synthesized Audio, & Sync controllers
│   └── mock_data.js         # Expert-precompiled model suites
│
└── generated_test_suites/   # Precompiled & Structured Test Repositories
    ├── python_pytest/       # Asynchronous pytest suite
    │   ├── conftest.py      # Standard mock fixtures configuration
    │   ├── requirements.txt # Pytest and playwright dependencies
    │   └── tests/           # Tailored Python test files (auto-written by BGM sync)
    │
    └── javascript_jest/     # JavaScript Jest suite
        ├── package.json     # NPM devDependencies and test commands
        ├── jest.config.js   # Jest test match configurations
        ├── src/             # Logic helpers mapping unit classes
        └── tests/           # Structured JavaScript test suites (auto-written by BGM sync)
```

---

## ⚙️ Quick Start Installation & Execution

### **1. Launching the Web Portal locally:**
1. Clone the project and navigate to the folder:
   ```bash
   cd AegisQA-Autonomous-QA-Agent
   ```
2. Copy the environment template and edit `.env` to include your Google Gemini API key:
   ```bash
   cp .env.example .env
   ```
3. Install dependencies and start the local dev server:
   ```bash
   npm install
   npm run dev
   ```
4. Open your browser and navigate to: **`http://localhost:3000`**

---

## 🧪 Running the Compiled Test Suites

Once you click **"Sync to Workspace"** inside the dashboard, your test files are automatically populated and ready to run!

### **🐍 Running Python Pytest Suites:**
Navigate to the pytest directory:
```bash
cd generated_test_suites/python_pytest
pip install -r requirements.txt
pytest -v
```

### **📦 Running JavaScript Jest Suites:**
Navigate to the jest directory:
```bash
cd generated_test_suites/javascript_jest
npm install
npm test
```

---

## 🦾 Contribution & Collaboration Model

To satisfy evaluation guidelines regarding AI vs Human contributions:

*   **Human Software Architecture:**
    *   Designed the backend express environment, local filesystem synchronization stream endpoints, and Jest/pytest path structures.
    *   Created the cyberpunk glassmorphism layout, variables, responsive panels, and entrance card styling.
    *   Formulated the browser-native analog ambient pad oscillators synthesis loop and SFX controller.
    *   Designed the failsafe Client Heuristic Compiler fallback routing.
*   **Autonomous AI Contributions:**
    *   Google Gemini 2.5 Flash acts as the autonomous QA automation engineer, planning strategies, executing threat modeling audits, and compiling Jest/pytest blocks.
    *   Used agentic pair-programming to polish staggered rendering entries, transition timing, and sync flash states.

---

## 🛡️ License
Distributed under the MIT License. Developed by **Arushi Shetty** for State-Level AI Impact Hackathon, 2026.
