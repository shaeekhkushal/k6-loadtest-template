# PerformanceHub Load Test — Template Project

**⚠️ This is a reusable template project.** All sensitive information has been replaced with placeholders. See the [Configuration](#configuration) section to set up your own API endpoints and test data.

K6 performance test suite for any **REST API** — a generic load and soak testing framework. It runs soak and ramp testing across up to 9 API endpoints, measuring response times and validating performance thresholds under load.

---

## Prerequisites

- [K6](https://k6.io/docs/getting-started/installation/) installed locally
- Network access to the target API server

---

## Project Structure

```PerformanceHub/
├── scenarios/
│   └── performancehub_load.js  # Main K6 test scenario
├── config/
│   └── env.js                  # Base URL, user ID, default headers
├── payloads/
│   ├── accountsBasics.js       # Accounts (Basics) request payload
│   ├── contacts.js             # Contacts request payload
│   ├── indexes.js              # Indexes request payload
│   ├── investmentCategory.js   # Investment Category request payload
│   ├── modelManagers.js        # Model Managers request payload
│   ├── modelMatrix.js          # Model Matrix request payload
│   ├── modelMonthlyReturns.js  # Model Monthly Returns request payload
│   ├── modelsClassification.js # Models Classification request payload
│   └── planLineup.js           # Plan Lineup request payload
├── reporting/
│   ├── report-embed.js         # Dashboard iframe embedding logic
│   └── summary.js              # Custom HTML summary handler
├── reports/                    # Generated test reports (HTML, JSON)
├── scenarios/
│   └── performancehub_load.js  # Main K6 test scenario
└── README.md
```

---

## Tested Endpoints

All endpoints follow the pattern of your target API. By default:

```POST /api/v1/{endpoint}?userID={userId}
```

| Endpoint               | Payload File              | Threshold (p95) |
|------------------------|---------------------------|-----------------|
| PlanLineup             | `planLineup.js`           | < 15 s          |
| Contacts               | `contacts.js`             | < 3 s           |
| ModelMonthlyReturns    | `modelMonthlyReturns.js`  | < 4 s           |
| accounts (Basics)      | `accountsBasics.js`       | < 4 s           |
| ModelManagers          | `modelManagers.js`        | < 5 s           |
| InvestmentCategory     | `investmentCategory.js`   | < 15 s          |
| Indexes                | `indexes.js`              | < 2 s           |
| Models (Classification)| `modelsClassification.js` | < 5 s           |
| models (Matrix)        | `modelMatrix.js`          | < 6 s           |

---

## Load Profile

| Stage     | Duration | Virtual Users |
|-----------|----------|---------------|
| Ramp up   | 2 min    | 0 → 5         |
| Sustain   | 5 min    | 10            |
| Ramp down | 2 min    | 10 → 0        |

**Global thresholds:**

- HTTP p95 response time < 5 s
- HTTP failure rate < 1%

---

## Configuration

### Template Placeholders

This is a **template project**. Before running tests, replace all placeholder values with your actual configuration:

#### 1. API Endpoint Configuration

Update `config/env.js`:

```javascript
export const ENV = {
  baseUrl: __ENV.BASE_URL || 'https://your-api.com:9003',  // Replace with your API URL
  userId: __ENV.USER_ID || 'your-user-id',                  // Replace with your user ID
  headers: {
    'Content-Type': 'application/json',
  },
};
```

#### 2. Payload Values

Update `payloads/*.js` files and replace the following placeholders with your actual data:

| Placeholder           | Files                                           | Description                |
|-----------------------|-------------------------------------------------|----------------------------|
| `YOUR_MANAGER_ID`     | contacts.js, modelManagers.js, modelMonthlyReturns.js, modelMatrix.js | Your manager/user ID |
| `YOUR_MODEL_ID`       | modelMonthlyReturns.js, modelsClassification.js | Your model ID              |
| `YOUR_BIN_NUMBER`     | planLineup.js, accountsBasics.js                | Your bin/account number    |
| `YOUR_CONTACT_TYPE`   | contacts.js                                     | Your contact type          |
| `YOUR_INDEX_ID`       | indexes.js                                      | Your index identifier      |

### Runtime Overrides

Environment variables can be overridden at runtime without editing files:

```bash
k6 run -e BASE_URL=https://your-api.com:9003 -e USER_ID=your-user-id scenarios/performancehub_load.js
```

---

## Running Tests

### Basic Run

```bash
k6 run scenarios/performancehub_load.js
```

### With HTML Dashboard Export

```powershell
$env:K6_WEB_DASHBOARD="true"
$env:K6_WEB_DASHBOARD_EXPORT="reports/performancehub-dashboard.html"
k6 run scenarios/performancehub_load.js
```

### With Embedded Dashboard in Report

```powershell
$env:K6_WEB_DASHBOARD="true"
$env:K6_WEB_DASHBOARD_EXPORT="reports/performancehub-dashboard.html"
$env:EMBED_DASHBOARD_IFRAME="true"
$env:WARNING_P95_MS="5000"
k6 run scenarios/performancehub_load.js
```

### Headless / CI Mode

```powershell
$env:K6_WEB_DASHBOARD="true"
$env:K6_WEB_DASHBOARD_PORT="-1"
$env:K6_WEB_DASHBOARD_EXPORT="reports/performancehub-dashboard.html"
k6 run scenarios/performancehub_load.js
```

---

## Reporting

After each run, an HTML report is generated at:

```reports/performancehub-load-report-{timestamp}.html
```

### Environment Variables for Reporting

| Variable                   | Description                                              |
|----------------------------|----------------------------------------------------------|
| `K6_WEB_DASHBOARD`         | Set to `true` to enable the K6 web dashboard             |
| `K6_WEB_DASHBOARD_EXPORT`  | File path for the exported dashboard HTML                |
| `K6_WEB_DASHBOARD_PORT`    | Set to `-1` for headless/CI environments                 |
| `EMBED_DASHBOARD_IFRAME`   | Set to `true` to embed the dashboard inside the report   |
| `WARNING_P95_MS`           | Threshold in ms; warns if overall p95 exceeds this value |

Reports include:

- Per-endpoint response time percentiles (p90, p95, p99)
- Request counts, failure rates, and throughput (RPS)
- Virtual user timeline
- Optional embedded K6 web dashboard iframe

---

## How It Works

1. Each virtual user iterates through all configured endpoints sequentially per cycle.
2. Every request is a `POST` with a JSON payload containing `columns`, `filters`, `pagination`, and optional `parameters`.
3. Responses are validated for HTTP 200 status and valid JSON.
4. Per-endpoint custom `Trend` metrics capture response times for granular threshold checks.
5. A 1-second sleep separates iterations.
6. On completion, a custom summary handler generates the HTML report.

### Audience

This repository is intended for:

- QA / Performance Engineers
- Backend Developers
- Architects evaluating caching strategies
- Technical managers reviewing performance impact

---

### Performance Baseline (Pre-Cache vs Post-Cache)

This repository establishes a **pre-cache performance baseline**.
The same test suite is intended to be re-run after caching implementation to measure improvements in p95 latency and backend load.

---

### Threshold Consistency Note

> `InvestmentCategory` threshold is currently set at **< 15 s**. In earlier design discussions this was discussed as tighter (~3–4 s). Verify this reflects the intended target before final baselining.


$env_TEST_TARGET="all"; $env:K6_WEB_DASHBOARD="true"; $env:K6_WEB_DASHBOARD_EXPORT="reports/performancehub-soak-report.html"; $env:EMBED_DASHBOARD_IFRAME="true"; $env:WARNING_P95_MS="5000"; k6 run scenarios/performancehub_load.js
