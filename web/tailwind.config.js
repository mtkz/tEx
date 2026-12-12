// eslint-disable-next-line @typescript-eslint/no-require-imports
const { heroui } = require("@heroui/react");
import customContainersPlugin from './src/tailwind/plugins/custom-containers';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const flattenFontSizePlugin = require('./src/tailwind/plugins/flattenFontSize');


/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './app/**/*.{js,ts,jsx,tsx}',
    './src/**/*.{js,ts,jsx,tsx,css}',
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
    "./styles/**/*.{css}"
  ],
  theme: {
    screens: {
      sm: "640px",
      md: '768px',
      lg: '1025px',
      xl: '1280px',
      '2xl': '1440px',
      '3xl': '1536px',
    },
    container: {
      padding: {
        DEFAULT: '1rem',
        sm: '2rem',
        lg: '4rem',
        xl: '5rem',
        '2xl': '6rem',
      },
    },
    extend: {
      screens: {
        tablet: '768px',
        smDesktop: '1025px',
        mdDesktop: '1280px',
        lgDesktop: '1440px',
      },
      customContainers: {
        'container-spot': {
          padding: {
            DEFAULT: '0',
            '3xl': '1.5rem'
          },
          maxWidth: '1536px'
        },
        'container-dashboard': {
          padding: {
            DEFAULT: '1rem',
            lg: '1.5rem'
          },
          maxWidth: '1536px'
        },
        'container-innerPage': {
          padding: {
            DEFAULT: '1rem',
            mdDesktop: "8.875rem"
          },
          maxWidth: {
            DEFAULT: '1440px'
          }
        },
        'container-convert': {
          padding: {
            DEFAULT: '1rem',
            mdDesktop: "16.25rem"
          },
          maxWidth: {
            DEFAULT: '1440px'
          }
        },
        'container-public': {
          padding: {
            DEFAULT: '1rem',
            mdDesktop: "6.5rem"
          },
          maxWidth: {
            DEFAULT: '1440px'
          }
        },
        'container-header': {
          padding: {
            DEFAULT: '1rem',
          },
          maxWidth: {
            DEFAULT: '1920px'
          }
        }
      },
      colors: {
        charcoal_blue: {
          50: "#F0F1F2",
          100: "#D3D6D8",
          200: "#AEB2B5",
          300: "#898E92",
          400: "#646B70",
          500: "#40474C",
          600: "#353B40",
          700: "#2A2E32",
          800: "#1F2225",
          900: "#141618",
        },
        // .. rest of the colors
      },
      fontFamily: {
        'poppins': ['poppins'],
        'roboto': ['roboto'],
        'vazirmatn': ['vazirmatn', 'roboto']
      },
      fontSize: {
        'Headline-1': ['3rem', {
          lineHeight: '4rem',
          fontWeight: '900',
        }],
        'Headline-2': ['2.5rem', {
          lineHeight: '3.75rem',
          fontWeight: '900',
        }],
        'Headline-3': ['2rem', {
          lineHeight: '3rem',
          fontWeight: '700',
        }],
        'Headline-4': ['1.5rem', {
          lineHeight: '2.25rem',
          fontWeight: '600',
        }],
        'Headline-5': ['1.25rem', {
          lineHeight: '1.875rem',
          fontWeight: '600',
        }],
        'Headline-6': ['1.125rem', {
          lineHeight: '1.875rem',
          fontWeight: '600',
        }],
        'body-lg': ['1.125rem', {
          lineHeight: '1.875rem',
          fontWeight: '400',
        }],
        'body-base': ['1rem', {
          lineHeight: '1.5rem',
          fontWeight: '400',
        }],
        'body-sm': ['0.875rem', {
          lineHeight: '1.25rem',
          fontWeight: '400',
        }],
        'body-tiny': ['0.625rem', {
          lineHeight: '1.25rem',
          fontWeight: '400',
        }],
        'body-supertiny': ['0.5rem', {
          lineHeight: '1.25rem',
          fontWeight: '400',
        }],
        xs: {
          regular: ['0.75rem', { lineHeight: '1rem', fontWeight: '400' }],
          medium: ['0.75rem', { lineHeight: '1rem', fontWeight: '500' }],
          semibold: ['0.75rem', { lineHeight: '1rem', fontWeight: '600' }],
          bold: ['0.75rem', { lineHeight: '1rem', fontWeight: '700' }],
          black: ['0.75rem', { lineHeight: '1rem', fontWeight: '900' }],
        },
        sm: {
          regular: ['0.875rem', { lineHeight: '1.25rem', fontWeight: '400' }],
          medium: ['0.875rem', { lineHeight: '1.25rem', fontWeight: '500' }],
          semibold: ['0.875rem', { lineHeight: '1.25rem', fontWeight: '600' }],
          bold: ['0.875rem', { lineHeight: '1.25rem', fontWeight: '700' }],
          black: ['0.875rem', { lineHeight: '1.25rem', fontWeight: '900' }],
        },
        base: {
          regular: ['1rem', { lineHeight: '1.5rem', fontWeight: '400' }],
          medium: ['1rem', { lineHeight: '1.5rem', fontWeight: '500' }],
          semibold: ['1rem', { lineHeight: '1.5rem', fontWeight: '600' }],
          bold: ['1rem', { lineHeight: '1.5rem', fontWeight: '700' }],
          black: ['1rem', { lineHeight: '1.5rem', fontWeight: '900' }],
        },
        lg: {
          regular: ['1.125rem', { lineHeight: '1.75rem', fontWeight: '400' }],
          medium: ['1.125rem', { lineHeight: '1.75rem', fontWeight: '500' }],
          semibold: ['1.125rem', { lineHeight: '1.75rem', fontWeight: '600' }],
          bold: ['1.125rem', { lineHeight: '1.75rem', fontWeight: '700' }],
          black: ['1.125rem', { lineHeight: '1.75rem', fontWeight: '900' }],
        },
        xl: {
          regular: ['1.25rem', { lineHeight: '1.75rem', fontWeight: '400' }],
          medium: ['1.25rem', { lineHeight: '1.75rem', fontWeight: '500' }],
          semibold: ['1.25rem', { lineHeight: '1.75rem', fontWeight: '600' }],
          bold: ['1.25rem', { lineHeight: '1.75rem', fontWeight: '700' }],
          black: ['1.25rem', { lineHeight: '1.75rem', fontWeight: '900' }],
        },
        '2xl': {
          regular: ['1.5rem', { lineHeight: '2rem', fontWeight: '400' }],
          medium: ['1.5rem', { lineHeight: '2rem', fontWeight: '500' }],
          semibold: ['1.5rem', { lineHeight: '2rem', fontWeight: '600' }],
          bold: ['1.5rem', { lineHeight: '2rem', fontWeight: '700' }],
          black: ['1.5rem', { lineHeight: '2rem', fontWeight: '900' }],
        },
        '3xl': {
          regular: ['1.875rem', { lineHeight: '2.25rem', fontWeight: '400' }],
          medium: ['1.875rem', { lineHeight: '2.25rem', fontWeight: '500' }],
          semibold: ['1.875rem', { lineHeight: '2.25rem', fontWeight: '600' }],
          bold: ['1.875rem', { lineHeight: '2.25rem', fontWeight: '700' }],
          black: ['1.875rem', { lineHeight: '2.25rem', fontWeight: '900' }],
        },
        '4xl': {
          regular: ['2.25rem', { lineHeight: '2.5rem', fontWeight: '400' }],
          medium: ['2.25rem', { lineHeight: '2.5rem', fontWeight: '500' }],
          semibold: ['2.25rem', { lineHeight: '2.5rem', fontWeight: '600' }],
          bold: ['2.25rem', { lineHeight: '2.5rem', fontWeight: '700' }],
          black: ['2.25rem', { lineHeight: '2.5rem', fontWeight: '900' }],
        },
        '5xl': {
          regular: ['3rem', { lineHeight: '1', fontWeight: '400' }],
          medium: ['3rem', { lineHeight: '1', fontWeight: '500' }],
          semibold: ['3rem', { lineHeight: '1', fontWeight: '600' }],
          bold: ['3rem', { lineHeight: '1', fontWeight: '700' }],
          black: ['3rem', { lineHeight: '1', fontWeight: '900' }],
        },
        '6xl': {
          regular: ['3.75rem', { lineHeight: '1', fontWeight: '400' }],
          medium: ['3.75rem', { lineHeight: '1', fontWeight: '500' }],
          semibold: ['3.75rem', { lineHeight: '1', fontWeight: '600' }],
          bold: ['3.75rem', { lineHeight: '1', fontWeight: '700' }],
          black: ['3.75rem', { lineHeight: '1', fontWeight: '900' }],
        },
        '7xl': {
          regular: ['4.5rem', { lineHeight: '1', fontWeight: '400' }],
          medium: ['4.5rem', { lineHeight: '1', fontWeight: '500' }],
          semibold: ['4.5rem', { lineHeight: '1', fontWeight: '600' }],
          bold: ['4.5rem', { lineHeight: '1', fontWeight: '700' }],
          black: ['4.5rem', { lineHeight: '1', fontWeight: '900' }],
        },
        '8xl': {
          regular: ['6rem', { lineHeight: '1', fontWeight: '400' }],
          medium: ['6rem', { lineHeight: '1', fontWeight: '500' }],
          semibold: ['6rem', { lineHeight: '1', fontWeight: '600' }],
          bold: ['6rem', { lineHeight: '1', fontWeight: '700' }],
          black: ['6rem', { lineHeight: '1', fontWeight: '900' }],
        },
        '9xl': {
          regular: ['8rem', { lineHeight: '1', fontWeight: '400' }],
          medium: ['8rem', { lineHeight: '1', fontWeight: '500' }],
          semibold: ['8rem', { lineHeight: '1', fontWeight: '600' }],
          bold: ['8rem', { lineHeight: '1', fontWeight: '700' }],
          black: ['8rem', { lineHeight: '1', fontWeight: '900' }],
        },
      }
    },
  },
  darkMode: "class",
  plugins: [heroui({
    layout: {
      radius: {
        small: "4px",
        medium: "8px",
        large: "12px"
      }
    },
    themes: {
      light: {
        // ...
        colors: {
          background: "#F5F5F5", // or DEFAULT,
          default: {
            DEFAULT: "#F4F4F5",
          },
          success: {
            50: '#F6FBF8',
            100: '#E7F4ED',
            200: '#CCE8D9',
            300: '#AADBC3',
            400: '#7CCCA8',
            500: '#06BD86', // base
            600: '#05A97A',
            700: '#04805D',
            800: '#036147',
            900: '#02422F',
            DEFAULT: '#06BD86',
            foreground: "#ffffff"
          },
          danger: {
            50: '#FEF6F6',
            100: '#FEEDEE',
            200: '#FCD3D4',
            300: '#FBB8BB',
            400: '#F78287',
            500: '#F44D54', // base
            600: '#DC454C',
            700: '#922E32',
            800: '#6E2326',
            900: '#491719',
            DEFAULT: '#F44D54',
            foreground: "#ffffff"
          },
          primary: {
            50: "#F5F9FF",
            100: "#EAF2FE",
            200: "#CBDFFE",
            300: "#ABCCFD",
            400: "#6CA5FB",
            500: "#2D7FF9", //base
            600: "#2972E0",
            700: "#1B4C95",
            800: "#143970",
            900: "#0E264B",
            DEFAULT: '#2D7FF9',
            foreground: "#ffffff"
          },
          content4: {
            DEFAULT: "#A1A1AA"
          },
          "desktop-default": {
            DEFAULT: "#ffffff"
          },
          "default-surface": {
            DEFAULT: "#f4f4f5"
          }
        },
      },
      dark: {
        // ...
        colors: {
          background: "#191D20", // or DEFAULT
          foreground: "#ffffff", // or 50 to 900 DEFAULT
          default: {
            //... 50 to 900
            foreground: "#fff",
            50: "#141618",
            100: "#1F2225",
            200: "#2A2E32",
            300: "#353B40",
            400: "#40474C",
            500: "#646B70",
            600: "#898E92",
            700: "#AEB2B5",
            800: "#D3D6D8",
            900: "#F0F1F2",
            DEFAULT: "#2A2E32",
          },
          success: {
            50: '#02422F',
            100: '#036147',
            200: '#04805D',
            300: '#05A97A',
            400: '#06BD86', // base
            500: '#7CCCA8',
            600: '#AADBC3',
            700: '#CCE8D9',
            800: '#E7F4ED',
            900: '#F6FBF8',
            DEFAULT: '#06BD86',
            foreground: "#ffffff"
          },
          danger: {
            50: '#491719',
            100: '#6E2326',
            200: '#922E32',
            300: '#DC454C',
            400: '#F44D54', // base
            500: '#F78287',
            600: '#FBB8BB',
            700: '#FCD3D4',
            800: '#FEEDEE',
            900: '#FEF6F6',
            DEFAULT: '#F44D54',
            foreground: "#ffffff"
          },
          primary: {
            50: '#0E264B',
            100: '#143970',
            200: '#1B4C95',
            300: '#2972E0',
            400: '#2D7FF9', // base
            500: '#6CA5FB',
            600: '#ABCCFD',
            700: '#CBDFFE',
            800: '#EAF2FE',
            900: '#F5F9FF',
            DEFAULT: '#2D7FF9',
            foreground: "#ffffff"
          },
          content1: {
            DEFAULT: "#2A2E32"
          },
          content4: {
            DEFAULT: "#646B70"
          },
          "desktop-default": {
            DEFAULT: "#2A2E32"
          },
          "default-surface": {
            DEFAULT: "#353B40"
          }
        },
      },
      // ... custom themes
    },
    // eslint-disable-next-line @typescript-eslint/no-require-imports
  }), flattenFontSizePlugin, customContainersPlugin, require('tailwind-scrollbar')],
}

