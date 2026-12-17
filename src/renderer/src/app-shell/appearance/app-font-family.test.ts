import { describe, expect, it } from 'vitest'
import { buildAppFontFamily } from './app-font-family'

describe('buildAppFontFamily', () => {
  it('leaves a keyword bare and lists each fallback the setting does not name', () => {
    expect(buildAppFontFamily('')).toBe('"KaiTi", "STKaiti", "楷体", serif')
    expect(buildAppFontFamily('stkaiti')).toBe('"stkaiti", "KaiTi", "楷体", serif')
    expect(buildAppFontFamily('system-ui')).toBe('system-ui, "KaiTi", "STKaiti", "楷体", serif')
  })
})
