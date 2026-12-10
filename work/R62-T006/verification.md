# R62-T006 Verification Record

## Changed Files
- `src/algorithms/course/interpolation-search.js`
- `src/algorithms/course/r62-t006.test.js`

## Explicit Fixture & Boundary Cases (Verified via Vitest)

| Case | Input Array | Target | Expected Result | Actual Result (Vitest) |
| --- | --- | --- | --- | --- |
| Explicit sorted hit | `[10, 20, 30, 40]` | `30` | index `2`, `type: 'found'`, `foundIndex: 2`, input unchanged | Passed: index `2`, `type: 'found'`, `foundIndex: 2` |
| All-equal array (hit) | `[5, 5, 5, 5]` | `5` | probe `0` (finite, no divide-by-zero), index `0`, `type: 'found'`, `foundIndex: 0` | Passed: probe `0`, index `0`, `type: 'found'`, `foundIndex: 0` |
| All-equal array (miss) | `[5, 5, 5, 5]` | `3` / `9` | `-1`, `type: 'not-found'`, `foundIndex: null` | Passed: `-1`, `type: 'not-found'`, `foundIndex: null` |
| Single element / missing / empty | `[30]`, `[10,20,30,40]`, `[]` | `30`/`10`/`25`/`30` | `0`, `-1`, `-1`, `-1` (`array: []`) | Passed |

## Tool Versions & Command Results
- `node`: `v26.14.0`
- `npm`: `11.21.3`
- `vitest`: `vitest/4.1.7 darwin-arm64 node-v26.14.0`
- `npm test -- src/algorithms/course/r62-t006.test.js`: passed (1 test file, 3/3 tests passed, exit code `0`)
- `npm run build`: passed (`vite build`, exit code `0`)
- `npm run lint`: passed (`eslint`, 0 warnings, exit code `0`)
- `npx prettier --check src/algorithms/course/interpolation-search.js src/algorithms/course/r62-t006.test.js`: passed (exit code `0`)
