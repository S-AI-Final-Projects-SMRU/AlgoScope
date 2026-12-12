# R62-T009 Verification Record

## Changed Files
- `src/algorithms/course/r62-t009.test.js`

## Explicit Fixture & Operation-Count Cases (Verified via Vitest)

| Case | Input | Expected Result | Actual Result (Vitest) |
| --- | --- | --- | --- |
| Unordered 3-element | `[3, 1, 2]` | `[1, 2, 3]`, input unmutated | Passed |
| Duplicate values | `[2, 2, 1]` | `[1, 2, 2]`, input unmutated | Passed |
| Already ordered (`n = 3`) | `[1, 2, 3]` | `[1, 2, 3]`, `totalSteps: 9`, `compares: 2`, `swaps: 0` | Passed: `{ totalSteps: 9, compares: 2, swaps: 0 }` |
| Reversed (`n = 3`) | `[3, 2, 1]` | `[1, 2, 3]`, `totalSteps: 13`, `compares: 3`, `swaps: 3` | Passed: `{ totalSteps: 13, compares: 3, swaps: 3 }` |
| Smallest supported collections | `[]`, `[1]` | `[]`, `[1]`, `{ totalSteps: 2, compares: 0, swaps: 0 }` | Passed |
| Larger bounded size (`n = 6`) | `[6, 5, 4, 3, 2, 1]` | `[1, 2, 3, 4, 5, 6]`, higher `totalSteps`, `compares`, `swaps` than `n = 3` (no wall-clock threshold) | Passed |
| Isolated JS snippet (`shellSortSources.javascript.code` in `node:vm`) | `[3,1,2]`, `[2,2,1]`, `[1,2,3]`, `[3,2,1]`, `[]` + `lineMap` bounds | Ascending in-place outputs + valid `lineMap` lines | Passed |

## Tool Versions & Command Results
- `node`: `v26.14.0`
- `npm`: `11.21.3`
- `vitest`: `vitest/4.1.7 darwin-arm64 node-v26.14.0`
- `npm test -- src/algorithms/course/r62-t009.test.js`: passed (1 test file, 4/4 tests passed, exit code `0`)
- `npm run build`: passed (`vite build`, exit code `0`)
- `npm run lint`: passed (`eslint`, 0 warnings, exit code `0`)
- `npx prettier --check src/algorithms/course/r62-t009.test.js`: passed (exit code `0`)
