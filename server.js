const express = require('express');
const fs = require('fs');
const path = require('path');

// Self-contained dotenv loading
try {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const envConfig = fs.readFileSync(envPath, 'utf8');
    envConfig.split('\n').forEach(line => {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let value = match[2] || '';
        if (value.startsWith('"') && value.endsWith('"')) {
          value = value.substring(1, value.length - 1);
        }
        process.env[key] = value.trim();
      }
    });
  }
} catch (err) {
  console.warn('Could not load .env file, relying on system environment:', err.message);
}

const app = express();
const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.warn('WARNING: GEMINI_API_KEY is not defined in .env or environment. Ensure to supply custom keys in the frontend UI settings.');
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Response Schema for Gemini to ensure reliable structured output
const responseSchema = {
  type: "OBJECT",
  properties: {
    thinking_steps: {
      type: "ARRAY",
      items: { type: "STRING" },
      description: "5-7 detailed step-by-step thinking logs explaining your QA planning: domain detection, edge-case threat modeling, and boundary validation strategy. Example: 'Domain Classified: User Authentication System...', 'Threat Modeling: Checked password bypass vulnerabilities...'"
    },
    domain: { 
      type: "STRING", 
      description: "Classified business domain (e-commerce, payment processing, auth, scheduling, etc.)" 
    },
    security_threats: {
      type: "ARRAY",
      items: { type: "STRING" },
      description: "Core technical risks and security threats identified (e.g. SQL Injection, Race Conditions, Integer Overflows, Parameter Tampering)"
    },
    critical_features: {
      type: "ARRAY",
      items: { type: "STRING" },
      description: "Functional capabilities extracted from requirements that require verification"
    },
    strategy: {
      type: "OBJECT",
      properties: {
        unit_count: { type: "INTEGER" },
        integration_count: { type: "INTEGER" },
        security_count: { type: "INTEGER" }
      },
      required: ["unit_count", "integration_count", "security_count"]
    },
    unit_tests: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          title: { type: "STRING" },
          rationale: { type: "STRING", description: "Why this test is critical and what bug it intercepts" },
          jest: { type: "STRING", description: "Complete, valid Jest/JS test case" },
          python: { type: "STRING", description: "Complete, valid pytest/Python test case" }
        },
        required: ["title", "rationale", "jest", "python"]
      }
    },
    integration_tests: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          title: { type: "STRING" },
          rationale: { type: "STRING", description: "Integration check rationale" },
          jest: { type: "STRING" },
          python: { type: "STRING" }
        },
        required: ["title", "rationale", "jest", "python"]
      }
    },
    e2e_tests: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          title: { type: "STRING" },
          rationale: { type: "STRING", description: "Frontend E2E user flow verification rationale" },
          jest: { type: "STRING", description: "Complete Playwright or Cypress E2E test in JS" },
          python: { type: "STRING", description: "Complete Playwright E2E test in Python" }
        },
        required: ["title", "rationale", "jest", "python"]
      }
    },
    security_tests: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          title: { type: "STRING" },
          rationale: { type: "STRING", description: "Security / edge case verification rationale" },
          jest: { type: "STRING" },
          python: { type: "STRING" }
        },
        required: ["title", "rationale", "jest", "python"]
      }
    }
  },
  required: ["thinking_steps", "domain", "security_threats", "critical_features", "strategy", "unit_tests", "integration_tests", "e2e_tests", "security_tests"]
};

// Robust Gemini Caller with Automatic Model Fallback
async function callGeminiWithFallback(apiKey, requestBody) {
  const candidateModels = [
    'gemini-2.5-flash',
    'gemini-2.0-flash',
    'gemini-1.5-flash'
  ];

  let lastError = null;

  for (const model of candidateModels) {
    try {
      console.log(`[GEMINI] Attempting generation with model: ${model}...`);
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 90000);

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (generatedText) {
          console.log(`[GEMINI] Successfully generated response using model: ${model}`);
          return JSON.parse(generatedText);
        }
      }

      const errorText = await response.text();
      console.warn(`[GEMINI] Model ${model} returned ${response.status}: ${errorText.substring(0, 150)}`);
      lastError = new Error(`Gemini API error: ${response.status} - ${errorText}`);

      // If the API key is completely invalid, don't waste time on other models
      if (response.status === 400 && errorText.includes('API_KEY_INVALID')) {
        break;
      }
    } catch (err) {
      console.warn(`[GEMINI] Error with model ${model}:`, err.message);
      lastError = err;
    }
  }

  throw lastError || new Error("All Gemini candidate models failed to return content.");
}

// Main generator route
app.post('/api/generate', async (req, res) => {
  const { requirement, apiSpec, uiFlow } = req.body;
  if (!requirement || requirement.trim() === '') {
    return res.status(400).json({ error: 'Requirement text is required.' });
  }

  const apiKey = req.headers['x-gemini-key'] || GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    return res.status(400).json({ error: 'No Gemini API Key configured. Please click "Configure API Key" in the top-right of the dashboard to supply your Google Gemini API key.' });
  }

  // Safe diagnostic log to verify which key is active
  console.log(`[ROUTE /api/generate] Executing request with API key: ${apiKey.substring(0, 6)}...${apiKey.substring(apiKey.length - 4)}`);

  const prompt = `You are AegisQA, a senior autonomous Agentic QA Automation Engineer. 
Deeply analyze the following inputs:
- Product Requirements: "${requirement}"
${apiSpec ? `- Backend API Specs: "${apiSpec}"` : ''}
${uiFlow ? `- Frontend UI Interaction Flows: "${uiFlow}"` : ''}

Perform security threat modeling and boundary edge case detection, decide on a multi-layered testing strategy (at least 3-4 tests per category: Unit, API & Integration, Frontend E2E, and Security/Edge Cases), write production-ready test code for both Jest (JavaScript) and pytest (Python), and provide clear architectural explanations for your decisions.

Output the entire response strictly adhering to the JSON schema.`;

  try {
    const requestBody = {
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }]
        }
      ],
      systemInstruction: {
        parts: [{ 
          text: "You are AegisQA, a brilliant autonomous AI QA engineer. You think step-by-step, identify hidden edge cases, and output syntactically complete, robust test cases in Jest and pytest formats." 
        }]
      },
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: responseSchema
      }
    };

    const parsedJson = await callGeminiWithFallback(apiKey, requestBody);
    res.json(parsedJson);

  } catch (error) {
    console.error("Test generation failed:", error);
    res.status(500).json({ error: "Failed to generate tests: " + error.message });
  }
});

// Refine route for chat adjustments
app.post('/api/refine', async (req, res) => {
  const { requirement, apiSpec, uiFlow, previousSuite, refinementInstruction } = req.body;
  if (!refinementInstruction || refinementInstruction.trim() === '') {
    return res.status(400).json({ error: 'Refinement instruction is required.' });
  }

  const apiKey = req.headers['x-gemini-key'] || GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    return res.status(400).json({ error: 'No Gemini API Key configured. Please click "Configure API Key" in the top-right of the dashboard to supply your Google Gemini API key.' });
  }

  console.log(`[ROUTE /api/refine] Executing refinement request with API key: ${apiKey.substring(0, 6)}...${apiKey.substring(apiKey.length - 4)}`);

  const prompt = `You are AegisQA, a senior autonomous Agentic QA Automation Engineer. 
We previously generated a test suite for the following specifications:
- Requirements: "${requirement}"
${apiSpec ? `- API Specs: "${apiSpec}"` : ''}
${uiFlow ? `- UI Flows: "${uiFlow}"` : ''}

Previously Generated Test Suite (JSON):
${JSON.stringify(previousSuite, null, 2)}

User Refinement Feedback/Request:
"${refinementInstruction}"

Please update the test suite by incorporating the user's feedback. You can modify existing tests, append new tests to their respective categories (unit_tests, integration_tests, e2e_tests, security_tests), update the thinking_steps with what you did to refine the suite, and adjust the counts in the strategy object. 
Ensure all code remains syntactically perfect, complete, and covers the request. Maintain the exact same JSON schema structure.`;

  try {
    const requestBody = {
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }]
        }
      ],
      systemInstruction: {
        parts: [{ 
          text: "You are AegisQA, a brilliant autonomous AI QA engineer. You refine existing test cases based on user instructions and return the updated suite adhering strictly to the JSON schema." 
        }]
      },
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: responseSchema
      }
    };

    const parsedJson = await callGeminiWithFallback(apiKey, requestBody);
    res.json(parsedJson);

  } catch (error) {
    console.error("Test refinement failed:", error);
    res.status(500).json({ error: "Failed to refine tests: " + error.message });
  }
});

// Local Workspace Sync Endpoint
app.post('/api/sync', (req, res) => {
  const { suite, language } = req.body;
  if (!suite) {
    return res.status(400).json({ error: 'No test suite provided for sync.' });
  }

  const activeLang = language || 'jest';
  const targetDir = activeLang === 'jest'
    ? path.join(__dirname, 'generated_test_suites', 'javascript_jest', 'tests')
    : path.join(__dirname, 'generated_test_suites', 'python_pytest', 'tests');

  try {
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    const domain = suite.domain || 'Custom Service Engine';
    
    if (activeLang === 'jest') {
      // 1. Unit Tests
      const unitCode = [
        `/**\n * AegisQA Generated Unit Tests\n * Domain: ${domain}\n */\n`,
        suite.unit_tests.map(t => `// Rationale: ${t.rationale}\n${t.jest}`).join('\n\n')
      ].join('\n');
      fs.writeFileSync(path.join(targetDir, 'unit.test.js'), unitCode, 'utf8');

      // 2. Integration Tests
      const integrationCode = [
        `/**\n * AegisQA Generated Integration Tests\n * Domain: ${domain}\n */\n`,
        suite.integration_tests.map(t => `// Rationale: ${t.rationale}\n${t.jest}`).join('\n\n')
      ].join('\n');
      fs.writeFileSync(path.join(targetDir, 'integration.test.js'), integrationCode, 'utf8');

      // 3. E2E Tests
      const e2eCode = [
        `/**\n * AegisQA Generated Frontend E2E Tests\n * Domain: ${domain}\n */\n`,
        (suite.e2e_tests || []).map(t => `// Rationale: ${t.rationale}\n${t.jest}`).join('\n\n')
      ].join('\n');
      fs.writeFileSync(path.join(targetDir, 'e2e.test.js'), e2eCode, 'utf8');

      // 4. Security Tests
      const securityCode = [
        `/**\n * AegisQA Generated Security & Boundary Tests\n * Domain: ${domain}\n */\n`,
        suite.security_tests.map(t => `// Rationale: ${t.rationale}\n${t.jest}`).join('\n\n')
      ].join('\n');
      fs.writeFileSync(path.join(targetDir, 'security.test.js'), securityCode, 'utf8');

    } else {
      // pytest python
      // 1. Unit Tests
      const unitCode = [
        `\"\"\"\nAegisQA Generated Unit Tests\nDomain: ${domain}\n\"\"\"\nimport pytest\n`,
        suite.unit_tests.map(t => `# Rationale: ${t.rationale}\n${t.python}`).join('\n\n')
      ].join('\n');
      fs.writeFileSync(path.join(targetDir, 'test_unit.py'), unitCode, 'utf8');

      // 2. Integration Tests
      const integrationCode = [
        `\"\"\"\nAegisQA Generated Integration Tests\nDomain: ${domain}\n\"\"\"\nimport pytest\nimport asyncio\n`,
        suite.integration_tests.map(t => `# Rationale: ${t.rationale}\n${t.python}`).join('\n\n')
      ].join('\n');
      fs.writeFileSync(path.join(targetDir, 'test_integration.py'), integrationCode, 'utf8');

      // 3. E2E Tests
      const e2eCode = [
        `\"\"\"\nAegisQA Generated Frontend E2E Tests\nDomain: ${domain}\n\"\"\"\nimport pytest\n`,
        (suite.e2e_tests || []).map(t => `# Rationale: ${t.rationale}\n${t.python}`).join('\n\n')
      ].join('\n');
      fs.writeFileSync(path.join(targetDir, 'test_e2e.py'), e2eCode, 'utf8');

      // 4. Security Tests
      const securityCode = [
        `\"\"\"\nAegisQA Generated Security & Boundary Tests\nDomain: ${domain}\n\"\"\"\nimport pytest\n`,
        suite.security_tests.map(t => `# Rationale: ${t.rationale}\n${t.python}`).join('\n\n')
      ].join('\n');
      fs.writeFileSync(path.join(targetDir, 'test_security.py'), securityCode, 'utf8');
    }

    res.json({ success: true, count: 4, path: targetDir });
  } catch (error) {
    console.error("Workspace sync failed:", error);
    res.status(500).json({ error: "Failed to write files to disk: " + error.message });
  }
});

// Serve frontend SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`=============================================================`);
  console.log(`🚀 AegisQA Active at: http://localhost:${PORT}`);
  console.log(`🎯 Domain: Autonomous AI QA Engineering`);
  console.log(`=============================================================`);
});

module.exports = app;
