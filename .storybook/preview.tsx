import type { Preview } from '@storybook/react-vite'
import { ThemeProvider } from '../src/theme'
import { skinLabels, skins, type Skin } from '../src/theme/skins'
import '../src/styles/globals.css'

const preview: Preview = {
  globalTypes: {
    skin: {
      description: 'Skin aplicada a todos os componentes',
      defaultValue: 'ametista',
      toolbar: {
        title: 'Skin',
        icon: 'paintbrush',
        dynamicTitle: true,
        items: skins.map((skin) => ({ value: skin, title: skinLabels[skin] })),
      },
    },
  },
  parameters: {
    layout: 'centered',
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: 'error',
      options: {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
        },
      },
    },
    viewport: {
      viewports: {
        mobile: {
          name: 'Mobile · 375px',
          styles: { width: '375px', height: '720px' },
        },
        tablet: {
          name: 'Tablet · 768px',
          styles: { width: '768px', height: '900px' },
        },
        desktop: {
          name: 'Desktop · 1280px',
          styles: { width: '1280px', height: '900px' },
        },
      },
    },
  },
  decorators: [
    (Story, context) => {
      const isFullscreen = context.parameters?.layout === 'fullscreen'
      return (
        <ThemeProvider
          skin={(context.globals.skin as Skin) ?? 'ametista'}
          className={
            isFullscreen
              ? 'min-h-[160px] w-full'
              : 'mx-auto min-h-[160px] w-full max-w-[1180px] p-4'
          }
        >
          <Story />
        </ThemeProvider>
      )
    },
  ],
}

export default preview
