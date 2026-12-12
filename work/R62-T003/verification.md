# R62-T003 Verification Record

## Changed Files
- `src/algorithms/stringAlgo/zAlgorithmSteps.js`
- `src/components/stringAlgo/CanvasZAlgorithm.jsx`
- `src/components/stringAlgo/CompareMode.jsx`
- `src/algorithms/stringAlgo/stringSources.js`
- `src/algorithms/course/r62-t003.test.js`

## Explicit Fixture & Reference Cases (Verified via Vitest)

| Case | Text | Pattern | Expected Result (Hand / Reference `indexOf`) | Actual Result (Vitest) |
| --- | --- | --- | --- | --- |
| Overlapping matches | `"aaaa"` | `"aa"` | `[0, 1, 2]`, text Z-values `[2, 2, 2, 1]` | Passed: `[0, 1, 2]`, text Z-values `[2, 2, 2, 1]` |
| `$` in text | `"a$a"` | `"a"` | `[0, 2]` | Passed: `[0, 2]` |
| `$` in both | `"$$"` | `"$"` | `[0, 1]` | Passed: `[0, 1]` |
| `$` in pattern & text | `"a$a$a"` | `"a$a"` | `[0, 2]` | Passed: `[0, 2]` |
| Single `$` match | `"abc$def"` | `"$"` | `[3]` | Passed: `[3]` |
| Empty text or pattern | `""` / `"aaaa"` | `"aa"` / `""` | `[]` | Passed: `[]` |
| Isolated JS source snippet (`stringSources.zalgorithm.javascript.code` in `node:vm`) | `"aaaa"`, `"a$a"`, `"$$"` | `"aa"`, `"a"`, `"$"` | `[0, 1, 2]`, `[0, 2]`, `[0, 1]` | Passed: `[0, 1, 2]`, `[0, 2]`, `[0, 1]` |
| Python & C++ source snippets (`stringSources.zalgorithm.python` / `.cpp`) | `"AABXAABXCAABXAABXAY"`/`"AABXAABD"`, `"aaaa"`/`"aa"`, `"a$a"`/`"a"`, `"$$"`/`"$"` | `[]`, `[0, 1, 2]`, `[0, 2]`, `[0, 1]` | Passed (`python3` and `clang++ -std=c++17`; actual stdout saved in `work/R62-T003/snippet-outputs.txt`). Java snippet (`stringSources.zalgorithm.java.code`) was not run (no local Java Runtime / JDK installed). |

## Tool Versions & Command Results
- `node`: `v26.14.0`
- `npm`: `11.21.3`
- `vitest`: `vitest/4.1.7 darwin-arm64 node-v26.14.0`
- `npm test -- src/algorithms/course/r62-t003.test.js`: passed (1 test file, 4/4 tests passed, exit code `0`)
- `npm run build`: passed (`vite build`, exit code `0`)
- `npm run lint`: passed (`eslint`, 0 warnings, exit code `0`)
- `npx prettier --check src/algorithms/stringAlgo/zAlgorithmSteps.js src/algorithms/course/r62-t003.test.js src/components/stringAlgo/CanvasZAlgorithm.jsx src/components/stringAlgo/CompareMode.jsx src/algorithms/stringAlgo/stringSources.js`: passed (exit code `0`)

## Browser Smoke Check & Screenshots
- Verified manually via `npm run dev` at `http://localhost:5173/string-algorithms?algo=zalgorithm`:
  - **Before fix (`a$a` / `a`):** missed index `0` (`Matches: 1`, `Positions: [2]`) — see `work/R62-T003/before-dollar.png`.
  - **After fix (`aaaa` / `aa`):** `Matches: 3`, `Positions: [0, 1, 2]` — see `work/R62-T003/after-aaaa.png`.
  - **After fix (`a$a` / `a`):** `Matches: 2`, `Positions: [0, 2]` — see `work/R62-T003/after-dollar.png`.