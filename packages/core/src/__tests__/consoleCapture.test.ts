import { describe, it, expect, beforeEach, afterEach } from 'bun:test'
import { ConsoleCapture } from '../utils/consoleCapture'

describe('ConsoleCapture', () => {
  let capture: ConsoleCapture

  beforeEach(() => {
    capture = new ConsoleCapture(5) // Max 5 errors for testing
  })

  afterEach(() => {
    capture.stop()
  })

  it('should capture console.error calls', () => {
    capture.start()

    console.error('Test error message')

    const errors = capture.getErrors()
    expect(errors.length).toBe(1)
    expect(errors[0].message).toBe('Test error message')
    expect(errors[0].type).toBe('error')
  })

  it('should capture console.warn calls', () => {
    capture.start()

    console.warn('Test warning message')

    const errors = capture.getErrors()
    expect(errors.length).toBe(1)
    expect(errors[0].message).toBe('Test warning message')
    expect(errors[0].type).toBe('warn')
  })

  it('should limit number of captured errors', () => {
    capture.start()

    // Generate 10 errors (max is 5)
    for (let i = 0; i < 10; i++) {
      console.error(`Error ${i}`)
    }

    const errors = capture.getErrors()
    expect(errors.length).toBe(5)
    // Should keep the last 5 errors
    expect(errors[0].message).toBe('Error 5')
    expect(errors[4].message).toBe('Error 9')
  })

  it('should clear errors', () => {
    capture.start()

    console.error('Test error')
    expect(capture.getErrors().length).toBe(1)

    capture.clearErrors()
    expect(capture.getErrors().length).toBe(0)
  })

  it('should stop capturing after stop() is called', () => {
    capture.start()
    console.error('Error 1')

    capture.stop()
    console.error('Error 2')

    const errors = capture.getErrors()
    // Should only have Error 1, not Error 2
    expect(errors.length).toBe(1)
    expect(errors[0].message).toBe('Error 1')
  })

  it('should handle multiple start() calls gracefully', () => {
    capture.start()
    capture.start() // Second start should not cause issues

    console.error('Test error')

    const errors = capture.getErrors()
    expect(errors.length).toBe(1)
  })

  it('should capture Error objects with stack traces', () => {
    capture.start()

    const error = new Error('Test error with stack')
    console.error(error)

    const errors = capture.getErrors()
    expect(errors.length).toBe(1)
    expect(errors[0].stack).toBeTruthy()
  })

  it('should include timestamp and URL', () => {
    capture.start()

    console.error('Test error')

    const errors = capture.getErrors()
    expect(errors[0].timestamp).toBeTruthy()
    expect(errors[0].url).toBeTruthy()
  })

  it('should stringify objects', () => {
    capture.start()

    console.error({ foo: 'bar', nested: { value: 123 } })

    const errors = capture.getErrors()
    expect(errors[0].message).toContain('foo')
    expect(errors[0].message).toContain('bar')
  })
})
