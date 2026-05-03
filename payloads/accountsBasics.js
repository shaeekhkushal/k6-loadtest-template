// Payload for AccountsBasics API endpoint
export function accountsBasicsPayload() {
  return {
    columns: [
      'TrusteeName',
      'Status',
      'SocialCode',
      'SocialCodeDesc',
      'TrustType',
      'Model',
      'BinNumber',
    ],
    filters: [
      {
        column: 'BinNumber',
        operator: '=',
        value: 'YOUR_BIN_NUMBER',
        caseSensitive: true,
      },
    ],
    pagination: {
      pageNumber: 1,
      pageSize: 10,
    },
  };
}