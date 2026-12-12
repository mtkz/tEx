import { initReactI18next } from 'react-i18next/initReactI18next';
import resourcesToBackend from 'i18next-resources-to-backend';
import {i18nConfig} from '../../i18nConfig';
import { i18n as I18nType, createInstance, Resource } from 'i18next';

export default async function initTranslations(
  locale: string,
  namespaces: string[],
  i18nInstance?: I18nType,
  resources?: Resource
): Promise<{
  i18n: I18nType;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  resources: Record<string, any>;
  t: I18nType['t'];
}> {
  const instance = i18nInstance || createInstance();

  instance.use(initReactI18next);

  if (!resources) {
    instance.use(
      resourcesToBackend((language:string, namespace:string) =>
        import(`@/locales/${language}/${namespace}.json`)
      )
    );
  }

  await instance.init({
    lng: locale,
    resources,
    fallbackLng: i18nConfig.defaultLocale,
    supportedLngs: i18nConfig.locales,
    defaultNS: namespaces[0],
    fallbackNS: namespaces[0],
    ns: namespaces,
    preload: resources ? [] : i18nConfig.locales,

    interpolation: {
      skipOnVariables: false, // allow partial interpolation
      format: (value, format) => {
        // Custom "optional" format: strips placeholder if value is missing
        if (format === 'optional' && (value === undefined || value === null)) {
          return '';
        }
        return value;
      }
    }

  });

  return {
    i18n: instance,
    resources: {
      [locale]: instance.services.resourceStore.data[locale],
    },
    t: instance.t,
  };
}