export type Direction = 'north' | 'south' | 'east' | 'west';

export const directions: readonly Direction[] = [
  'north',
  'east',
  'south',
  'west',
] as const;
