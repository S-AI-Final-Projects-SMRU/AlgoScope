const SEPARATOR = Symbol('z-separator')

export function generateZAlgorithmSteps(text = '', pattern = '') {
  if (!text || !pattern) {
    return {
      steps: [],
      matches: [],
      patternLength: pattern.length,
      totalLength: 0,
    }
  }

  const patternChars = pattern.split('')
  const textChars = text.split('')
  const s = [...patternChars, SEPARATOR, ...textChars]
  const n = s.length
  const m = patternChars.length
  const z = new Array(n).fill(0)
  z[0] = n

  let l = 0
  let r = 0
  const steps = [{ i: 0, z: [...z], l, r }]

  for (let i = 1; i < n; i++) {
    if (i < r) z[i] = Math.min(r - i, z[i - l])
    while (i + z[i] < n && s[z[i]] === s[i + z[i]]) z[i]++
    if (i + z[i] > r) {
      l = i
      r = i + z[i]
    }
    steps.push({ i, z: [...z], l, r })
  }

  const matches = z
    .slice(m + 1)
    .map((val, idx) => (val === m ? idx : -1))
    .filter((idx) => idx !== -1)

  return { steps, matches, patternLength: m, totalLength: n }
}
