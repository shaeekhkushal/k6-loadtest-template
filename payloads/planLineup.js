// Payload for PlanLineup API endpoint
export function planLineupPayload() {
  return {
    columns: [
      'LineupID',
      'Security',
      'Ticker',
      'SecurityDesc',
      'ShareholderAccount',
      'TaskDescription',
      'TaskStatus',
      'TaskMessage',
      'ClosedDate',
      'BrokerInfoInFile',
    ],
    filters: [
      {
        column: 'BinNumber',
        operator: '=',
        value: 'YOUR_BIN_NUMBER',
        caseSensitive: true,
      },
    ],
    parameters: {},
    pagination: {
      pageNumber: 1,
      pageSize: 10,
    },
  };
}