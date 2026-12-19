import { FluentProvider, Theme, webDarkTheme, webLightTheme } from '@fluentui/react-components'
import { ReactNode, useEffect, useState } from 'react'

import { customDarkTheme, customLightTheme } from '../theme/customTheme.ts'

const isCustomBuildThemeEnabled = import.meta.env.VITE_USE_CUSTOM_THEME === 'true'

const resolveBrowserTheme = () =>
  window.matchMedia('(prefers-color-scheme: dark)').matches
    ? (isCustomBuildThemeEnabled ? customDarkTheme : webDarkTheme)
    : (isCustomBuildThemeEnabled ? customLightTheme : webLightTheme)

interface AppThemeProviderProps {
  children: ReactNode
}

export const AppThemeProvider = ({ children }: AppThemeProviderProps) => {
  const [browserTheme, setBrowserTheme] = useState<Theme>(resolveBrowserTheme)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleThemeChange = (event: MediaQueryListEvent) => {
      setBrowserTheme(
        event.matches
          ? (isCustomBuildThemeEnabled ? customDarkTheme : webDarkTheme)
          : (isCustomBuildThemeEnabled ? customLightTheme : webLightTheme),
      )
    }

    mediaQuery.addEventListener('change', handleThemeChange)

    return () => {
      mediaQuery.removeEventListener('change', handleThemeChange)
    }
  }, [])

  return (
    <FluentProvider theme={browserTheme}>
      {children}
    </FluentProvider>
  )
}
