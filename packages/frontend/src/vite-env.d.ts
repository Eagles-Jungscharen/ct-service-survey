/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_OIDC_AUTHORITY: string
  readonly VITE_OIDC_CLIENT_ID: string
  readonly VITE_OIDC_REDIRECT_URI: string
  readonly VITE_OIDC_POST_LOGOUT_REDIRECT_URI: string
  readonly VITE_CHURCHTOOL_ADMIN_GROUP_ID: string
  readonly VITE_HEADER_LOGO_URL?: string
  readonly VITE_USE_CUSTOM_THEME?: string
  readonly VITE_FLUENT_BRAND_10?: string
  readonly VITE_FLUENT_BRAND_20?: string
  readonly VITE_FLUENT_BRAND_30?: string
  readonly VITE_FLUENT_BRAND_40?: string
  readonly VITE_FLUENT_BRAND_50?: string
  readonly VITE_FLUENT_BRAND_60?: string
  readonly VITE_FLUENT_BRAND_70?: string
  readonly VITE_FLUENT_BRAND_80?: string
  readonly VITE_FLUENT_BRAND_90?: string
  readonly VITE_FLUENT_BRAND_100?: string
  readonly VITE_FLUENT_BRAND_110?: string
  readonly VITE_FLUENT_BRAND_120?: string
  readonly VITE_FLUENT_BRAND_130?: string
  readonly VITE_FLUENT_BRAND_140?: string
  readonly VITE_FLUENT_BRAND_150?: string
  readonly VITE_FLUENT_BRAND_160?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
