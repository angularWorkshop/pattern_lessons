import type { IconStyle, IconStyleSpec } from './icons';

export interface IconStylePool {
  get(spec: IconStyleSpec): IconStyle;
  size(): number;
}

export function createIconStylePool(): IconStylePool {
  const styles = new Map<string, IconStyle>();

  return {
    get(spec) {
      if (spec.size <= 0) throw new Error('Icon size must be positive');
      const color = spec.color.trim().toLowerCase();
      const strokeWidth = spec.strokeWidth ?? 2;
      const key = `${spec.glyph}|${color}|${spec.size}|${strokeWidth}`;

      let style = styles.get(key);
      if (style === undefined) {
        style = Object.freeze({ glyph: spec.glyph, color, size: spec.size, strokeWidth });
        styles.set(key, style);
      }
      return style;
    },
    size() {
      return styles.size;
    },
  };
}
