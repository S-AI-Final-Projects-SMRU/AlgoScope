# R62-T010 Verification Record

## Changed Files
- `src/algorithms/course/r62-t010.test.js`

## Source Item & Displayed Code Verification (Verified via Vitest)
- Selected collection: `kadaneSources` in `src/algorithms/kadane/kadaneSources.js`
- Selected entry & language: `kadane` / `javascript` (`Object.keys(kadaneSources)[0] === 'kadane'`)

| Case | Input | Expected Result | Actual Result (Vitest) |
| --- | --- | --- | --- |
| Displayed example (`node:vm`) | `[-2, 1, -3, 4, -1, 2, 1, -5, 4]` | `6` | Passed: `6` |
| Independent all-negative input (`node:vm`) | `[-3, -1, -2]` | `-1` | Passed: `-1` |
| Independent mixed input (`node:vm`) | `[1, -2, 3, 2]` | `5` | Passed: `5` |
| Temporary broken copy (`let maxSum = 0;`) | `[-3, -1, -2]` | Detects wrong result (`0 !== -1`) | Passed: returned `0` (`!== -1`) |

## Tool Versions & Command Results
- `node`: `v26.14.0`
- `npm`: `11.21.3`
- `vitest`: `vitest/4.1.7 darwin-arm64 node-v26.14.0`
- `npm test -- src/algorithms/course/r62-t010.test.js`: passed (1 test file, 2/2 tests passed, exit code `0`)
- `npm run build`: passed (`vite build`, exit code `0`)
- `npm run lint`: passed (`eslint`, 0 warnings, exit code `0`)
- `npx prettier --check src/algorithms/course/r62-t010.test.js`: passed (exit code `0`)
