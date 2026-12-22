---
app: planner
version: "0.9.0"
date: 2026-12-21
---

Calculation engine `barefoot-dive-engine-0.4.0`, unchanged from 0.8.0: schedules and gas use are identical.

- Barefoot Dive is now Barefoot Planner. The app title, browser tab, and safety notice use the new name; the installed web app is named "Barefoot Planner", with "Planner" as the short name some home screens show, and the iOS and Android home-screen label is "BF Planner". Saved-data keys and the calculation engine identifier keep their `barefoot-dive` prefix, so the new name alone does not discard saved data or mark saved plans as calculated by an older engine.
- The web app moves from `barefootdive.app` to `planner.barefootdive.app`. Browsers keep saved data per address, so Tank Bank records, saved plans, and preferences from the old address are not carried over, and the installed web app has to be installed again from the new address.
- The app has a new badge that reads "Barefoot Planner", used for the browser, installed web app, iOS, and Android icons and the launch screens. Android launchers that use the older round icon now get a round one instead of a square.
- The iOS bundle ID and Android application ID changed from `com.trimixblender.barefootdive` to `com.trimixblender.barefootplanner`. No store build used the old ID. A development build under the old ID stays installed as a separate app, and its data does not move to the new one.
- The web Content-Security-Policy now allows Cloudflare Web Analytics (`https://static.cloudflareinsights.com` for the beacon script and `https://cloudflareinsights.com` for its reports), which it previously blocked. The beacon is injected by Cloudflare on the hosted domain only and receives no plan data.
- The CCR profile readout shows the loop PPO₂ at the inspected depth instead of the setpoint. Near the surface on an ambient-limited ascent the loop cannot hold the high setpoint: at 5 ft on the default CCR draft it now reads 1.09 bar, where it showed "Setpoint 1.30 bar", and on ambient-limited Cave exits it no longer understates the loop on the deeper part of the leg. Plans now record each loop segment's held setpoint; the calculation and the engine version are unchanged. Saved plans calculated before this change show "Not recorded" until recalculated.
- The iOS and Android shells use Capacitor 8.4.3, which fixes GHSA-rvm3-566m-v7fv (remote content could be loaded at the app origin through the internal HTTP proxy path). The committed iOS Swift package pin moved from 8.4.2 to 8.4.3, and `@capacitor/core` and `@capacitor/cli` now match the 8.4.3 platform packages. No signed native build has been released with this change.
