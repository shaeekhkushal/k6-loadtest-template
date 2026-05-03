// Payload for ModelMonthlyReturns API endpoint
export function modelMonthlyReturnsPayload() {
  return {
    columns: [
      'ReturnID',
      'AsOfDate',
      'ReportedRateOfReturn',
      'MATCRateOfReturn',
      'RateOfReturn',
    ],
    filters: [
      { column: 'ManagerID', operator: '=', value: 'YOUR_MANAGER_ID', caseSensitive: true },
      { column: 'ModelID', operator: '=', value: 'YOUR_MODEL_ID', caseSensitive: true },
    ],
    parameters: {},
    pagination: {
      pageNumber: 1,
      pageSize: 10,
    },
  };
}