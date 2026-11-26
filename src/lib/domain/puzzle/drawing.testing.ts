import { type Color, type Direction } from '../image';
import { type AreaKind } from './area';

export function cellSymbol(kind: AreaKind, color: Color): string {
  if (kind === 'prefilled') return '■';
  return color === 'black' ? '◾' : '◻';
}

export function initialOf(direction: Direction): string {
  return direction[0].toUpperCase();
}
