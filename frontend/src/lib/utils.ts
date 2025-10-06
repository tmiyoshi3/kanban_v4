import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * ユーティリティ関数
 * AGENTS.mdルール遵守: Phase 2 UI実装
 */

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

