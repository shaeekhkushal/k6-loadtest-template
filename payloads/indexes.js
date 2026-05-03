// Payload for Indexes API endpoint
export function indexesPayload() {
  return {
    columns: ['IndexID', 'IndexName'],
    filters: [
      {
        column: 'Index',
        operator: '<',
        value: 'YOUR_INDEX_ID',
        caseSensitive: true,
      },
    ],
    pagination: {
      pageNumber: 1,
      pageSize: 10,
    },
  };
}
