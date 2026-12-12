import { useState, useEffect } from 'react';

/**
 * Converts CSS variable name to camelCase key
 * e.g., '--primary-color' -> 'primaryColor'
 */
const toCamelCase = (variable: string) =>
  variable.replace(/^--/, '').replace(/-([a-z])/g, (_, char) => char.toUpperCase());

/**
 * Custom hook to get multiple CSS variable values with friendly keys
 * @param variableNames - Array of CSS variable names, e.g., ['--primary-color', '--secondary-color']
 * @param element - Optional: HTMLElement to read the variables from (default: document.documentElement)
 */
function useCSSVariables(
  variableNames: string[],
  element: HTMLElement = document.documentElement
): Record<string, string> {
  // Initialize default values so nothing is undefined
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(variableNames.map(name => [toCamelCase(name), '']))
  );

  useEffect(() => {
    if (!element) return;

    const updateValues = () => {
      const computedStyle = getComputedStyle(element);
      const newValues: Record<string, string> = {};
      variableNames.forEach(name => {
        const key = toCamelCase(name);
        newValues[key] = computedStyle.getPropertyValue(name).trim() || '';
      });
      setValues(newValues);
    };

    // Initial read
    updateValues();

    // Listen for inline style changes
    const observer = new MutationObserver(updateValues);
    observer.observe(element, { attributes: true, attributeFilter: ['style'] });

    return () => observer.disconnect();
  }, [variableNames.join(','), element]);

  return values;
}

export default useCSSVariables;
