export function deriveBasenameFromReport(filename) {
  const parts = filename.replace(/\\/g, '/').split('/');
  const file = parts[parts.length - 1];
  const nameWithoutExt = file.replace(/\.html$/, '');

  const match = nameWithoutExt.match(
    /^(.+)-(\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2})$/
  );

  if (match) {
    return { base: match[1], timestamp: match[2] };
  }

  return {
    base: nameWithoutExt,
    timestamp: new Date().toISOString().replace(/:/g, '-').split('.')[0],
  };
}

export function computeDashboardPath(
  reportOut,
  overrideName = '',
  relativeOnly = false
) {
  if (overrideName) {
    const dashName = overrideName.endsWith('.html')
      ? overrideName
      : `${overrideName}.html`;
    return relativeOnly ? dashName : `reports/${dashName}`;
  }

  const { base, timestamp } = deriveBasenameFromReport(reportOut);
  const dashName = `${base}-${timestamp}-dashboard.html`;

  return relativeOnly ? dashName : `reports/${dashName}`;
}

export function injectIframe(
  htmlString,
  dashboardFileRelative,
  dashboardExists = true
) {
  const chartsSection = dashboardExists
    ? `
<section id="charts" style="margin:24px 0;padding:20px;background:#f8f9fa;border-radius:8px;">
  <h2 style="margin-bottom:16px;color:#333;">Interactive Charts</h2>
  <p style="margin-bottom:16px;color:#666;">
    Below is the k6 Web Dashboard export for this run:
  </p>
  <ul style="color:#666;padding-left:24px;">
    <li>Response Time Percentiles (p50, p95, p99)</li>
    <li>Requests per Second (RPS)</li>
    <li>Virtual Users over time</li>
    <li>HTTP Failures</li>
  </ul>
  <iframe
    src="./${dashboardFileRelative}"
    style="width:100%;height:640px;border:1px solid #dee2e6;border-radius:6px;background:#fff;"
    title="k6 Web Dashboard"
    loading="lazy">
  </iframe>
  <p style="font-size:12px;color:#999;margin-top:12px;">
    Tip: Right-click the iframe and open in a new tab for full screen.
  </p>
</section>
`
    : `
<section id="charts" style="margin:24px 0;padding:20px;background:#fff3cd;border-radius:8px;border:1px solid #ffc107;">
  <h2 style="color:#856404;">Dashboard Not Available</h2>
  <p style="color:#856404;">
    The k6 Web Dashboard export was not found.
  </p>
  <ol style="color:#856404;padding-left:24px;">
    <li>Set <code>K6_WEB_DASHBOARD=true</code></li>
    <li>Set <code>K6_WEB_DASHBOARD_EXPORT=reports/&lt;file&gt;.html</code></li>
    <li>Re-run the test</li>
  </ol>
  <p style="font-size:12px;color:#856404;">
    For CI/headless environments, also set
    <code>K6_WEB_DASHBOARD_PORT=-1</code>.
  </p>
</section>
`;

  if (htmlString.includes('</body>')) {
    return htmlString.replace('</body>', `${chartsSection}</body>`);
  }

  return htmlString + chartsSection;
}