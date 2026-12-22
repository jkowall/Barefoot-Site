---
app: blender
version: "1.1.1"
date: 2026-10-05
---

Released to the web only; the native apps go from 1.1.0 to 1.1.2.

### Fixed

- **GERG Empty-Cylinder Start**: A 0 PSI start is now treated as 1 atm of the start gas already in the cylinder instead of a vacuum, so corrected stop pressures no longer jump between a 0 PSI and a slightly positive start (21/35 into an 80 cu ft tank: helium stop 987 PSI instead of 970). Cylinder volume is now inferred from gauge rated pressure, so GERG-2008 fill volumes match the ideal pressure ratio when Z is 1 and read about 0.5% higher than in 1.1.0 (21/35 helium: 25.4 cu ft). Targets that 1 atm of the start gas makes unreachable, such as heliox or pure oxygen into an empty cylinder with an air start mix, now show an error asking you to set the start mix to the gas left in the cylinder or purge it.
