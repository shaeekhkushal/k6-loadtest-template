// k6 load test for PerformanceHub API endpoints
import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Trend } from 'k6/metrics';
import { ENV } from '../config/env.js';
import { renderSummary } from '../reporting/summary.js';

import { planLineupPayload } from '../payloads/planLineup.js';
import { contactsPayload } from '../payloads/contacts.js';
import { modelMonthlyReturnsPayload } from '../payloads/modelMonthlyReturns.js';
import { accountsBasicsPayload } from '../payloads/accountsBasics.js';
import { modelManagersPayload } from '../payloads/modelManagers.js';
import { investmentCategoryPayload } from '../payloads/investmentCategory.js';
import { indexesPayload } from '../payloads/indexes.js';
import { modelsClassificationPayload } from '../payloads/modelsClassification.js';
import { modelMatrixPayload } from '../payloads/modelMatrix.js';

const TARGET = (__ENV.TEST_TARGET || 'all').toLowerCase();

// Endpoint Parameters registry – each entry holds its trend metric + threshold
const ENDPOINTS = {
  planlineup:          { metricName: 'planLineup_duration',          threshold: 'p(95)<15000' },
  contacts:            { metricName: 'contacts_duration',            threshold: 'p(95)<3000'  },
  modelmonthlyreturns: { metricName: 'modelMonthlyReturns_duration', threshold: 'p(95)<4000'  },
  accountsbasics:      { metricName: 'accountsBasics_duration',      threshold: 'p(95)<4000'  },
  modelmanagers:       { metricName: 'modelManagers_duration',       threshold: 'p(95)<5000'  },
  investmentcategory:  { metricName: 'investmentCategory_duration',  threshold: 'p(95)<15000' },
  indexes:             { metricName: 'indexes_duration',             threshold: 'p(95)<2000'  },
  modelsclassification:{ metricName: 'modelsClassification_duration', threshold: 'p(95)<5000' },
  modelmatrix:         { metricName: 'modelMatrix_duration',         threshold: 'p(95)<6000'  },
};

// Only create Trend metrics for the active target(s)
const activeKeys = TARGET === 'all' ? Object.keys(ENDPOINTS) : (ENDPOINTS[TARGET] ? [TARGET] : []);
const trends = {};
for (const key of activeKeys) {
  trends[key] = new Trend(ENDPOINTS[key].metricName, true);
}

// Build thresholds dynamically
const thresholds = {
  http_req_duration: ['p(95)<5000'],
  http_req_failed: ['rate<0.01'],
};
for (const key of activeKeys) {
  thresholds[ENDPOINTS[key].metricName] = [ENDPOINTS[key].threshold];
}

// k6 options
export const options = {
  scenarios: {
    performancehub_soak: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '2m', target: 5 },
        { duration: '5m', target: 10 },
        { duration: '2m', target: 0 },
      ],
    },
  },
  thresholds,
};

// helper
function postPerformanceHub(name, payload, trendMetric) {
  const url = `${ENV.baseUrl}/api/v1/${name}?userID=${ENV.userId}`;

  const res = http.post(url, JSON.stringify(payload), {
    headers: ENV.headers,
    tags: { endpoint: name },
    timeout: '120s',
  });

  if (trendMetric) {
    trendMetric.add(res.timings.duration);
  }

  check(res, {
    'status is 200': (r) => r.status === 200,
    'response is valid JSON': (r) => {
      try {
        r.json();
        return true;
      } catch {
        return false;
      }
    },
  });

  return res;
}

// test execution helpers – each endpoint mapped by its target key
function runEndpoint(key, groupName, apiName, payloadFn) {
  if (TARGET === 'all' || TARGET === key) {
    group(groupName, () => {
      postPerformanceHub(apiName, payloadFn(), trends[key]);
    });
  }
}

export default function () {
  runEndpoint('planlineup',          'PlanLineup',            'PlanLineup',          planLineupPayload);
  runEndpoint('contacts',            'Contacts',              'Contacts',            contactsPayload);
  runEndpoint('modelmonthlyreturns', 'ModelMonthlyReturns',   'ModelMonthlyReturns', modelMonthlyReturnsPayload);
  runEndpoint('accountsbasics',      'Accounts (Basics)',     'accounts',            accountsBasicsPayload);
  runEndpoint('modelmanagers',       'ModelManagers',         'ModelManagers',       modelManagersPayload);
  runEndpoint('investmentcategory',  'InvestmentCategory',    'InvestmentCategory',  investmentCategoryPayload);
  runEndpoint('indexes',             'Indexes',               'Indexes',             indexesPayload);
  runEndpoint('modelsclassification','Models (Classification)','Models',             modelsClassificationPayload);
  runEndpoint('modelmatrix',         'Models (Matrix)', 'models',              modelMatrixPayload);
  sleep(1);
}

// summary
export function handleSummary(data) {
  return renderSummary(data, {
    key: `performancehub-${TARGET}`,
  });
}