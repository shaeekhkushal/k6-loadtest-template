// Payload for ModelMatrix API endpoint
export function modelMatrixPayload() {
  return {
    columns: [
      'ModelID',
      'ModelName',
      'Category',
      'ActiveAccounts',
      'CashBalance',
    ],
    filters: [
      {
        column: 'ManagerID',
        operator: '=',
        value: 'YOUR_MANAGER_ID',
        caseSensitive: true,
      },
    ],
    pagination: {
      pageNumber: 1,
      pageSize: 10,
    },
  };
}