export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;
export const CENTER_X = GAME_WIDTH / 2;
export const CENTER_Y = GAME_HEIGHT / 2;

export const UI_FONT_FAMILY = "system-ui, -apple-system, sans-serif";

export const UI_COLORS = {
  bgDeep: 0x14121d,
  bgPanel: 0x1f1c2e,
  bgPanelAlt: 0x29253c,
  borderSubtle: 0x3f3959,
  borderAccent: 0xe8b86d,
  borderTeal: 0x6fd3c7,
  accentGold: 0xe8b86d,
  accentGoldHover: 0xf4cb87,
  accentTeal: 0x6fd3c7,
  accentRose: 0xe07a7a,
  threadLine: 0x2e2944,
  textPrimary: "#f7f3e8",
  textSecondary: "#c5bfd8",
  textMuted: "#8d86a6",
  textGold: "#e8b86d",
  textTeal: "#6fd3c7",
  textDark: "#14121d",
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
