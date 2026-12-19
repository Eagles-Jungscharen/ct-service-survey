import { BrandVariants, createDarkTheme, createLightTheme, Theme } from '@fluentui/react-components'

const resolveBrandColor = (value: string | undefined, envKey: string): string => {
  if (!value) {
    throw new Error(`Missing environment variable ${envKey} for custom Fluent UI theme.`)
  }

  if (!/^#[0-9A-Fa-f]{6}$/.test(value)) {
    throw new Error(`Invalid color value in ${envKey}. Expected HEX format like #EA3722.`)
  }

  return value.toUpperCase()
}

const buildBrandVariantsFromEnv = (): BrandVariants => ({
  10: resolveBrandColor(import.meta.env.VITE_FLUENT_BRAND_10, 'VITE_FLUENT_BRAND_10'),
  20: resolveBrandColor(import.meta.env.VITE_FLUENT_BRAND_20, 'VITE_FLUENT_BRAND_20'),
  30: resolveBrandColor(import.meta.env.VITE_FLUENT_BRAND_30, 'VITE_FLUENT_BRAND_30'),
  40: resolveBrandColor(import.meta.env.VITE_FLUENT_BRAND_40, 'VITE_FLUENT_BRAND_40'),
  50: resolveBrandColor(import.meta.env.VITE_FLUENT_BRAND_50, 'VITE_FLUENT_BRAND_50'),
  60: resolveBrandColor(import.meta.env.VITE_FLUENT_BRAND_60, 'VITE_FLUENT_BRAND_60'),
  70: resolveBrandColor(import.meta.env.VITE_FLUENT_BRAND_70, 'VITE_FLUENT_BRAND_70'),
  80: resolveBrandColor(import.meta.env.VITE_FLUENT_BRAND_80, 'VITE_FLUENT_BRAND_80'),
  90: resolveBrandColor(import.meta.env.VITE_FLUENT_BRAND_90, 'VITE_FLUENT_BRAND_90'),
  100: resolveBrandColor(import.meta.env.VITE_FLUENT_BRAND_100, 'VITE_FLUENT_BRAND_100'),
  110: resolveBrandColor(import.meta.env.VITE_FLUENT_BRAND_110, 'VITE_FLUENT_BRAND_110'),
  120: resolveBrandColor(import.meta.env.VITE_FLUENT_BRAND_120, 'VITE_FLUENT_BRAND_120'),
  130: resolveBrandColor(import.meta.env.VITE_FLUENT_BRAND_130, 'VITE_FLUENT_BRAND_130'),
  140: resolveBrandColor(import.meta.env.VITE_FLUENT_BRAND_140, 'VITE_FLUENT_BRAND_140'),
  150: resolveBrandColor(import.meta.env.VITE_FLUENT_BRAND_150, 'VITE_FLUENT_BRAND_150'),
  160: resolveBrandColor(import.meta.env.VITE_FLUENT_BRAND_160, 'VITE_FLUENT_BRAND_160'),
})

const brandVariants = buildBrandVariantsFromEnv()

const customLightTheme: Theme = {
  ...createLightTheme(brandVariants),
}

const customDarkTheme: Theme = {
  ...createDarkTheme(brandVariants),
}

customDarkTheme.colorBrandForeground1 = brandVariants[110]
customDarkTheme.colorBrandForeground2 = brandVariants[120]

export { customDarkTheme, customLightTheme }
