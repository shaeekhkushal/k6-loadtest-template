// Payload for InvestmentCategory API endpoint
export function investmentCategoryPayload() {
  return {
    columns: ['CategoryID', 'CategoryName'],
    pagination: {
      pageNumber: 1,
      pageSize: 10,
    },
  };
}