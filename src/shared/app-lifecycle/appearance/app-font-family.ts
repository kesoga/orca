export const DEFAULT_APP_FONT_FAMILY = 'KaiTi'

/** The CSS fallbacks behind the interface font: the other KaiTi names, then any serif. */
export const APP_FONT_FALLBACKS = [DEFAULT_APP_FONT_FAMILY, 'STKaiti', '楷体', 'serif'] as const

// Why: upstream Orca stored its default 'Geist' in every profile; this fork defaults to KaiTi.
const UPSTREAM_DEFAULT_APP_FONT_FAMILY = 'Geist'

/** Maps a missing or upstream-default interface font to this fork's default. */
export function migrateUpstreamDefaultAppFontFamily(fontFamily: string | null | undefined): string {
  const trimmed = fontFamily?.trim() ?? ''
  return !trimmed || trimmed.toLowerCase() === UPSTREAM_DEFAULT_APP_FONT_FAMILY.toLowerCase()
    ? DEFAULT_APP_FONT_FAMILY
    : trimmed
}
