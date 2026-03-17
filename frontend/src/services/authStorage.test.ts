import { describe, expect, it } from 'vitest'
import { authStorage } from './authStorage'

describe('authStorage', () => {
  it('stores and clears token', () => {
    authStorage.setToken('abc')
    expect(authStorage.getToken()).toBe('abc')

    authStorage.clearToken()
    expect(authStorage.getToken()).toBeNull()
  })
})
