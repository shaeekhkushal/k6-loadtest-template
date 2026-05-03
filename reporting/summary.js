// reporting/summary.js

import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.4/index.js';
import {
  htmlReport,
} from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';

import {
  injectIframe,
  computeDashboardPath,
} from './report-embed.js';

/**
 * Optional warning threshold (ms)
 * e.g. WARNING_P95_MS=5000
 */
const WARNING_P95_MS = Number(__ENV.WARNING_P95_MS || 0);

/**
 * Build HTML report filename
 */
function buildReportFilename(profileKey) {
  const ts = new Date().toISOString().replace(/:/g, '-').split('.')[0];
  return `reports/${profileKey}-report-${ts}.html`;
}

/**
 * Main summary renderer used by handleSummary()
 */
export function renderSummary(data, profile = {}) {
  // ---- CLI summary ----
  const summaryText = textSummary(data, {
    indent: ' ',
    enableColors: true,
  });

  // ---- Performance warning (http_req_duration p95) ----
  let warningSuffix = '';
  const httpMetric = data?.metrics?.http_req_duration;
  const p95 = httpMetric?.values?.['p(95)'];

  if (
    WARNING_P95_MS > 0 &&
    Number.isFinite(p95) &&
    p95 > WARNING_P95_MS
  ) {
    warningSuffix = `
WARNING: http_req_duration p(95) = ${(p95 / 1000).toFixed(2)}s
exceeds target ${(WARNING_P95_MS / 1000).toFixed(2)}s`;
  }

  // ---- HTML report ----
  const reportFile = buildReportFilename(profile.key || 'systemview');
  let html = htmlReport(data, {
    title: 'SystemView Load Test Report',
  });

  // ---- Optional iframe embed ----
  const embedDashboard =
    (__ENV.EMBED_DASHBOARD_IFRAME || 'false').toLowerCase() === 'true';

  if (embedDashboard) {
    const exportPath = (__ENV.K6_WEB_DASHBOARD_EXPORT || '').trim();
    const dashboardExists = exportPath.length > 0;

    let dashboardRelative = '';

    if (exportPath) {
      dashboardRelative = exportPath.replace(/\\/g, '/').split('/').pop();
    } else if (__ENV.DASHBOARD_EXPORT_NAME) {
      dashboardRelative = __ENV.DASHBOARD_EXPORT_NAME.endsWith('.html')
        ? __ENV.DASHBOARD_EXPORT_NAME
        : `${__ENV.DASHBOARD_EXPORT_NAME}.html`;
    } else {
      dashboardRelative = computeDashboardPath(
        reportFile,
        '',
        true
      ).replace(/^reports\//, '');
    }

    html = injectIframe(html, dashboardRelative, dashboardExists);
  }

  return {
    [reportFile]: html,
    [`reports/${profile.key || 'systemview'}-result.json`]: JSON.stringify(data, null, 2),
    stdout: `${summaryText}${warningSuffix}`,
  };
}
