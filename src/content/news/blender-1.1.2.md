---
app: blender
version: "1.1.2"
date: 2026-10-05
---

### Fixed

- **GERG Empty-Cylinder Plans**: When the 1 atm left in an empty (0 PSI) cylinder makes the exact target unreachable, GERG-2008 now gives a corrected plan and states the mix it actually reaches instead of returning an error (1.1.1 regression). Examples are heliox or pure oxygen over an air residual (pure oxygen ends near 99.6% O2) and a bank top-off that matches the target over a different residual. Hypoxic and high-O2 warnings on these plans follow the mix actually reached, not the unreachable target. Purge the cylinder and set the start mix to the purge gas to reach the target exactly.
- **GERG Bleed-Down Guidance**: Standard Blend no longer shows "needs valid temp" stop rows or a temperature-correction note when GERG-2008 correction stops for a required bleed-down or another pre-solve input error. Only the GERG error is shown, and stage temperature rows remain for stage temperature envelope failures.
