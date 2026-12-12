import plugin from 'tailwindcss/plugin';
import type { PluginAPI } from 'tailwindcss/types/config';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function flattenFontSizeConfig(fontSizes: any, e: PluginAPI['e']) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const utilities: Record<string, any> = {};

  for (const key in fontSizes) {
    const value = fontSizes[key];

    if (Array.isArray(value)) {
      // No variants (e.g., "sm": [14px, { lineHeight, fontWeight }])
      const [fontSize, options = {}] = value;
      utilities[`.text-${e(key)}`] = {
        fontSize,
        lineHeight: options.lineHeight,
        fontWeight: options.fontWeight,
      };
    } else {
      for (const variant in value) {
        const [fontSize, options = {}] = value[variant];
        const className = variant === 'regular' ? `.text-${e(key)}` : `.text-${e(`${key}-${variant}`)}`;
        utilities[className] = {
          fontSize,
          lineHeight: options.lineHeight,
          fontWeight: options.fontWeight,
        };
      }
    }
  }

  return utilities;
}

export default plugin(({ addUtilities, theme, e }) => {
  const fontSizes = theme('fontSize');
  const utilities = flattenFontSizeConfig(fontSizes, e);
  addUtilities(utilities);
});