export const LEVELS = [
  {
    id: 1,
    code: "SECTOR-01",
    name: "Calm Geothermal Basin",
    subtitle: "Guided starter stage: balance column sums before the ledger locks.",
    rods: 4,
    passesRequired: 5,
    baseTime: 26,
    splitLane: false,
    geyserHazardInterval: 0,
    tutorial: true,
    theme: {
      skyTop: "#071326",
      skyBottom: "#0f294a",
      accent: "#38bdf8",
      steam: "rgba(186, 230, 253, 0.25)"
    }
  },
  {
    id: 2,
    code: "SECTOR-02",
    name: "Split-Lane Eruption Basin",
    subtitle: "Dual-target Alpha/Beta lanes under tighter timing & geyser surges.",
    rods: 6,
    passesRequired: 7,
    baseTime: 24,
    splitLane: true,
    geyserHazardInterval: 9.5,
    tutorial: false,
    theme: {
      skyTop: "#140c24",
      skyBottom: "#2e1636",
      accent: "#fb923c",
      steam: "rgba(253, 186, 116, 0.28)"
    }
  },
  {
    id: 3,
    code: "SECTOR-03",
    name: "Exosphere Core Overdrive",
    subtitle: "Endless high-pressure ledger balancing for maximum leaderboard score.",
    rods: 6,
    passesRequired: 999,
    baseTime: 20,
    splitLane: true,
    geyserHazardInterval: 7.0,
    tutorial: false,
    endless: true,
    theme: {
      skyTop: "#09191f",
      skyBottom: "#11383d",
      accent: "#34d399",
      steam: "rgba(110, 231, 183, 0.25)"
    }
  }
];
