---
app: planner
version: "0.5.2"
date: 2026-09-25
---

Calculation engine `barefoot-dive-engine-0.3.0`, unchanged from 0.5.1.

- Entering a displayed maximum no longer fails. The low-setpoint surface limit prints rounded down (0.93 bar, not 0.94), and every depth field keeps the stored depth when its displayed value is retyped, so re-entering 20 ft no longer turns a 6 m oxygen switch into 6.1 m. A new entry is taken at the precision the field shows, so 120.4 ft plans as the 120 ft on screen, and a deco, bailout, or CCR switch depth drops the extra digits toward the surface. A deco, bailout, or CCR setpoint switch depth typed in feet aligns with the stop it names and only ever moves shallower (20 ft is the 6 m stop; 70 ft stays 21.3 m, and 39 ft stays 11.9 m rather than the 12 m stop), and retyping a deco or bailout switch stored as 6.1 m, which displays as 20 ft, moves it to the 6 m stop. The travel-to-bottom switch is never aligned with a stop; it takes the nearest displayed value. Switch-depth PPO₂ errors, including the travel-gas and bottom-gas switch errors, now state the PPO₂, the limit, and the depth.
- Depths in feet are whole numbers in inputs, profile graph readouts, and diagnostics, including stored warnings in the Saved Plans library and warnings saved by earlier versions, which previously printed metres for imperial users. A stored message whose depths cannot all be restated stays in metres rather than mixing units. MOD and the Cave maximum penetration distance print rounded down, and END and decompression ceilings rounded up.
- The runtime table folds each ascent between two stops into the stop it reaches ("stop (incl. 1:00 ascent)"). The row starts when the diver leaves the previous stop, so a gas switched on arrival is named after the ascent ("stop (incl. 1:00 ascent, gas switch on arrival)") and the Gas column shows both gases ("EAN50 → Oxygen"), including two gases that share a name, such as two EAN50 stages. The ascent to the first stop and the final ascent keep their own rows. The graph, the profile data table, and every calculated value are unchanged, and the Deco metric is labeled as time at stops.
- Gas Density reports g/L, which is numerically identical to kg/m³.
- Tools label consumption inputs and Plan targets "SAC/RMV", matching Plan, and ft³/min rates are shown and entered to two decimals (0.55 ft³/min).
- A bottom-gas switch depth left over from an earlier travel-gas setting, or stored on the bottom gas's Tank Bank cylinder, no longer reaches the calculation while no travel gas is selected.
- Switching a Tank Bank-sourced travel, deco, or bailout gas on or off recalculates like any other edit instead of asking for an explicit update. Only the gases a calculated plan used are checked for Tank Bank changes: a new revision of one of their cylinders, or another source chosen for one of them, still asks for an explicit update, while a change to a switched-off gas's cylinder does not, and switching that gas back on recalculates with the cylinder as it is now.
- The default saved-plan title follows the depth preference.
