// Payload for ModelManagers API endpoint
export function modelManagersPayload() {
  return {
    columns: [
      'ManagerID',
      'Active',
      'PlatformFee',
      'DefaultTollerance',
      'ManagerName',
      'FeeBin',
      'FeeSetup',
      'FeeMonthlyPerModel',
      'FeeMonthlyMin',
      'IsAutoPay',
      'MgrDefaultManagementFee',
      'DefaultAutoRebalanceCycle',
      'DefaultAutoReleaseOrders',
      'ExcludeManagerNameInDescription',
      'ExcludeStrategyInDescription',
      'MATCPerformance',
      'SuppressAllocationChart',
      'ShowLiquidityProvision',
      'BypassMVlimit',
    ],
    filters: [
      {
        column: 'ManagerID',
        operator: '=',
        value: 'YOUR_MANAGER_ID',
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
