export const CATEGORIES = [
  { value: 'e-liquid', label: 'E-Liquid' },
  { value: 'disposable', label: 'Disposable' },
  { value: 'pod-system', label: 'Pod System' },
  { value: 'mod', label: 'Mod' },
  { value: 'coil', label: 'Coil' },
  { value: 'accessory', label: 'Accessory' }
];

export const NICOTINE_STRENGTHS = [
  { value: '0mg', label: '0mg (Nicotine Free)' },
  { value: '3mg', label: '3mg' },
  { value: '6mg', label: '6mg' },
  { value: '12mg', label: '12mg' },
  { value: '18mg', label: '18mg' },
  { value: '25mg', label: '25mg (Salt Nic)' },
  { value: '35mg', label: '35mg (Salt Nic)' },
  { value: '50mg', label: '50mg (Salt Nic)' }
];

export const STOCK_MOVEMENT_REASONS = {
  in: [
    'New Supply',
    'Return from Customer',
    'Adjustment - Count Correction',
    'Transfer In'
  ],
  out: [
    'Sale',
    'Damaged',
    'Return to Supplier',
    'Adjustment - Count Correction',
    'Transfer Out'
  ]
};

export const STOCK_STATUS = {
  good: {
    label: 'Good Stock',
    color: 'success',
    bgColor: 'bg-green-100',
    textColor: 'text-green-800'
  },
  low: {
    label: 'Low Stock',
    color: 'warning',
    bgColor: 'bg-orange-100',
    textColor: 'text-orange-800'
  },
  critical: {
    label: 'Out of Stock',
    color: 'danger',
    bgColor: 'bg-red-100',
    textColor: 'text-red-800'
  }
};