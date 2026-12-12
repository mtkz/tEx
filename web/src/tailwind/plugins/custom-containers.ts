import plugin from 'tailwindcss/plugin';
import type { PluginAPI } from 'tailwindcss/types/config';

interface ContainerConfig {
  maxWidth?: Record<string, string>;
  padding?: Record<string, string>;
}

interface CustomContainers {
  [key: string]: ContainerConfig;
}

const customContainersPlugin = plugin(function ({ addComponents, theme }: PluginAPI) {
  const customContainers = theme('customContainers') as CustomContainers || {};
  const screens = theme('screens') as Record<string, string>;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const containerClasses: Record<string, any> = {};

  Object.entries(customContainers).forEach(([containerName, config]) => {
    const className = `.${containerName}`;

    const baseMaxWidth = config.maxWidth?.DEFAULT || '100%';
    const basePadding = config.padding?.DEFAULT || '1rem';

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const styles: Record<string, any> = {
      width: '100%',
      marginLeft: 'auto',
      marginRight: 'auto',
      maxWidth: baseMaxWidth,
      paddingLeft: basePadding,
      paddingRight: basePadding,
    };

    if (config.padding || config.maxWidth) {
      Object.entries(screens).forEach(([screen, minWidth]) => {
        const screenMaxWidth = config.maxWidth?.[screen];
        const screenPadding = config.padding?.[screen];

        if (screenMaxWidth || screenPadding) {
          styles[`@media (min-width: ${minWidth})`] = {};
          if (screenMaxWidth) {
            styles[`@media (min-width: ${minWidth})`].maxWidth = screenMaxWidth;
          }
          if (screenPadding) {
            styles[`@media (min-width: ${minWidth})`].paddingLeft = screenPadding;
            styles[`@media (min-width: ${minWidth})`].paddingRight = screenPadding;
          }
        }
      });
    }

    containerClasses[className] = styles;
  });

  addComponents(containerClasses);
});

export default customContainersPlugin;