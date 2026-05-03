// Payload for ModelsClassification API endpoint
export function modelsClassificationPayload() {
  return {
    columns: [
      'ModelID',
      'Category',
      'RiskLevel',
      'PrimaryBenchmark',
      'ManagerBenchmark',
      'MPTBenchmark',
      'PortofolioImplementation',
      'UniverseGlobal',
      'InvestmentProcess',
      'TrackRecord',
    ],
    filters: [
      {
        column: 'ModelID',
        operator: '=',
        value: 'YOUR_MODEL_ID',
        caseSensitive: true,
      },
    ],
    pagination: {
      pageNumber: 1,
      pageSize: 10,
    },
  };
}