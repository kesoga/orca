import { describe, expect, it } from 'vitest'
import {
  migrateUpstreamDefaultNativeChatAppearance,
  normalizeNativeChatAppearanceSettings,
  resetNativeChatAppearanceSettings,
  resolveNativeChatAppearanceSettings,
  resolveNativeChatFontSizes
} from './native-chat-appearance-settings'

describe('native chat appearance lineHeight persistence', () => {
  it('omits the default and clamps, rounds, and rejects invalid values', () => {
    expect(normalizeNativeChatAppearanceSettings({ lineHeight: 1.6 })).toBeUndefined()
    expect(normalizeNativeChatAppearanceSettings({ lineHeight: 1.604 })).toBeUndefined()
    expect(normalizeNativeChatAppearanceSettings({ lineHeight: Number.NaN })).toBeUndefined()
    expect(
      normalizeNativeChatAppearanceSettings({ lineHeight: Number.POSITIVE_INFINITY })
    ).toBeUndefined()
    expect(normalizeNativeChatAppearanceSettings({ lineHeight: '1.8' })).toBeUndefined()

    expect(normalizeNativeChatAppearanceSettings({ lineHeight: 0.5 })).toEqual({ lineHeight: 1.2 })
    expect(normalizeNativeChatAppearanceSettings({ lineHeight: 4 })).toEqual({ lineHeight: 2.2 })
    expect(normalizeNativeChatAppearanceSettings({ lineHeight: 1.666 })).toEqual({
      lineHeight: 1.67
    })
  })

  it('resolves defaults and resets lineHeight while keeping unknown future keys', () => {
    expect(resolveNativeChatAppearanceSettings(undefined)).toMatchObject({
      fontSize: 17,
      codeFontSize: 14,
      lineHeight: 1.6
    })
    expect(resolveNativeChatFontSizes(undefined)).toEqual({
      fontSize: 17,
      codeFontSize: 14,
      lineHeightPx: 27,
      matching: false
    })
    expect(resolveNativeChatAppearanceSettings({ lineHeight: 1.8 }).lineHeight).toBe(1.8)

    const withFutureKey = normalizeNativeChatAppearanceSettings({
      lineHeight: 1.8,
      fontSize: 15,
      futureSetting: 'keep'
    })
    expect(withFutureKey).toEqual({
      lineHeight: 1.8,
      fontSize: 15,
      futureSetting: 'keep'
    })
    expect(resetNativeChatAppearanceSettings(withFutureKey)).toEqual({
      futureSetting: 'keep'
    })
  })

  it('migrates stored upstream defaults to the larger KaiTi chat defaults', () => {
    expect(
      migrateUpstreamDefaultNativeChatAppearance({
        fontSize: 13,
        codeFontSize: 12,
        lineHeight: 1.5
      })
    ).toBeUndefined()
    expect(migrateUpstreamDefaultNativeChatAppearance({ fontSize: 14 })).toBeUndefined()
    expect(
      migrateUpstreamDefaultNativeChatAppearance({
        fontSize: 19,
        codeFontSize: 15,
        lineHeight: 1.8
      })
    ).toEqual({
      fontSize: 19,
      codeFontSize: 15,
      lineHeight: 1.8
    })
  })
})
