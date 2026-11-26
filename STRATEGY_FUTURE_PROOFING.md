# 🌌 Neptune Elysium Prime: Future-Proofing & Scale Strategy

To ensure we never encounter Out-Of-Memory (OOM) roadblocks, bundler deadlocks, or deployment limits as this application scales toward thousands of views and hybrid quantum integrations, we have established the following **Core Scale Strategy**. 

Future iterations of the codebase (and autonomous agents working on it) MUST adhere to these principles.

## 1. Algorithmic Code Splitting (The "6-Bucket" System)
Vite and Rollup struggle when either:
a) Everything is built into a single monolithic 5MB+ JavaScript file (causes OOM crashes).
b) Everything is dynamically imported resulting in 1,000+ tiny 2kb chunks (causes deployment artifact rejection).

**The Solution:**
All new `components/views/*.tsx` components must continue to be asynchronously loaded (`React.lazy`) in `views.ts`. However, the Vite build configuration (`vite.config.ts`) automatically intercepts these lazy routes and buckets them into exactly **6 alphabetical chunks** (`views-group-1` through `views-group-6`).
* **Rule:** Do NOT remove the `manualChunks` alphabetical router in `vite.config.ts`. If views exceed 1,000 components, expand the router to 12 or 24 alphabetical buckets.

## 2. Tree-Shaking & Dead Code Elimination
As the `data/` and `python_engine/` directories grow with massive arrays, matrices, and gleanings (e.g., Navier-Stokes, Riemann integrations), they can accidentally leak into the frontend bundle.
* **Rule:** We have enforced `"sideEffects": ["*.css"]` in `package.json`. This signals to the bundler that it can aggressively and safely delete any unused JavaScript/TypeScript imports. 
* **Rule:** Never execute logic globally in data definition files (e.g., `console.log()` at the root of a `.ts` file), as this breaks the `sideEffects: false` assumption and forces the bundler to include the massive file.

## 3. High-Efficiency Engine Targeting
To prevent transpilation bloat (where modern code is bloated with polyfills to support outdated 2015 browsers), we are explicitly targeting the V8 engine capabilities found in modern Chromium/Google environments.
* **Rule:** `vite.config.ts` enforces `target: 'esnext'`.
* **Rule:** We rely on `esbuild` for CJS backend compilation because it operates in Go, running 10-100x faster than `tsc`, bypassing Node.js heap memory limits during CI/CD.

## 4. Incremental TypeScript Compilation
TypeScript linting across thousands of advanced quantum/radio types takes heavy CPU time.
* **Rule:** `tsconfig.json` enforces `"incremental": true`. This creates a `.tsbuildinfo` cache, ensuring that only actively modified files are type-checked during development runs and continuous integrations.

## 5. Artifact Hygiene & The `.gcloudignore` Bastion
Every unused `.pyc` cache file, scratchpad script, or `node_modules` sub-dependency drains deployment upload quotas and slows down CI/CD initialization.
* **Rule:** Maintain strict hygiene in `.gcloudignore` and `.npmignore`. Never deploy agent testing scripts (`test.cjs`, `fix.py`, etc.).

---
*Documented on Stardate 2026-09-11 | Prepared by the Constellation Crew*
