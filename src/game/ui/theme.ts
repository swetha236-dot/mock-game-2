export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;
export const CENTER_X = GAME_WIDTH / 2;
export const CENTER_Y = GAME_HEIGHT / 2;

export const UI_FONT_FAMILY = "system-ui, -apple-system, sans-serif";

export const UI_COLORS = {
  // Core obsidian & sandstone surface palette.
  bgDeep: 0x1b1411,
  bgPanel: 0x261c17,
  bgPanelAlt: 0x35271f,
  borderSubtle: 0x5c4231,
  borderAccent: 0xe6b465,
  borderTeal: 0x5cc4b8,

  // Desert accents.
  accentGold: 0xe6b465,
  accentGoldHover: 0xf4cd88,
  accentTeal: 0x5cc4b8,
  accentRose: 0xcf6a56,
  threadLine: 0x473326,

  // Ancient sandstone & sky tokens.
  skyTop: 0x1d161b,
  skyMid: 0x3b2622,
  skyHorizon: 0x7c4a2e,
  skyGlow: 0xcf894b,
  sunCore: 0xf7d894,
  duneFar: 0x5b3724,
  duneMid: 0x43291b,
  duneNear: 0x2c1b13,
  stoneLight: 0xd09b61,
  stoneMid: 0x9b683b,
  stoneDark: 0x5e3c23,
  stoneShadow: 0x241711,
  slabFloor: 0x221914,

  // Typography colors.
  textPrimary: "#f7ebd9",
  textSecondary: "#d9c2a5",
  textMuted: "#a68c70",
  textGold: "#f0c271",
  textTeal: "#6ed1c5",
  textDark: "#1c1410",
} as const;

export const UI_TEXT = {
  display: {
    color: UI_COLORS.textPrimary,
    fontFamily: UI_FONT_FAMILY,
    fontSize: "52px",
    fontStyle: "bold",
  },
  title: {
    color: UI_COLORS.textPrimary,
    fontFamily: UI_FONT_FAMILY,
    fontSize: "34px",
    fontStyle: "bold",
  },
  heading: {
    color: UI_COLORS.textGold,
    fontFamily: UI_FONT_FAMILY,
    fontSize: "16px",
    fontStyle: "bold",
  },
  body: {
    color: UI_COLORS.textSecondary,
    fontFamily: UI_FONT_FAMILY,
    fontSize: "16px",
  },
  caption: {
    color: UI_COLORS.textMuted,
    fontFamily: UI_FONT_FAMILY,
    fontSize: "13px",
  },
} as const;
