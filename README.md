# AlgoViz

**Live:** https://sanket-algoviz.pages.dev

Step-by-step visualiser for the DSA topics that matter in SDE-2 interviews. See `PLAN.md` for the curriculum, architecture and phases.

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # every algorithm is checked against an independent reference
npm run build
```

Add an algorithm: write `src/algorithms/<name>.ts` (an `AlgoDef` that records frames with `rec.frame`), register it in `src/algorithms/registry.ts`, and make sure its id exists in `src/curriculum.ts`. Interview reports that drive priorities live in `src/data/asked.ts` (only from pages that were actually opened).
