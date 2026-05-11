// Logicapp design tokens — "almacén bajo luz fría"
// Cool LED warehouse light, cobalt forklift signage, steel-rack blues, restrained amber for caution.

export const palette = {
  // Surfaces — frost-cool whites, hierarchy by tint not shadow
  frost: '#F4F7FB',        // canvas / page background — cool LED-lit floor
  paper: '#FFFFFF',         // primary card surface
  paperSunk: '#EEF3F9',     // inputs, recessed wells
  paperRaised: '#FDFEFF',   // floating sheets / dropdowns

  // Selection / accent washes
  cobaltTint: '#E6EFFA',    // hover / selected wash
  cobaltTintDeep: '#D6E4F5',

  // Ink — deep blue-black, like industrial signage paint
  ink: '#0F2748',
  inkSoft: '#3F5775',
  inkMute: '#6F86A4',
  inkFaint: '#A4B4CB',
  inkGhost: '#C9D5E4',

  // Brand / action — forklift cobalt, NOT material blue
  cobalt: '#2563B0',
  cobaltDeep: '#1B4A87',
  cobaltSoft: '#5C8FCF',

  // Chart scale — monochromatic ladder
  chart1: '#0F2748',
  chart2: '#1B4A87',
  chart3: '#2563B0',
  chart4: '#5C8FCF',
  chart5: '#9DC2EB',
  chart6: '#CFE0F4',

  // Semantic — restrained, not cartoon
  amber: '#C9851F',         // warning, expiration soon — cool industrial amber
  amberTint: '#FBF1DE',
  amberInk: '#7A5012',
  ember: '#B7472A',         // critical / expired — rust, not fire-truck red
  emberTint: '#FBE5DD',
  emberInk: '#6E2A18',
  saffron: '#D4A52A',       // caution, monitor — industrial yellow
  saffronTint: '#FAF1D2',
  saffronInk: '#7A5F0F',
  mint: '#1F7A5A',          // healthy stock — cool sage, not material green
  mintTint: '#DEEFE7',
  mintInk: '#114835',

  // Borders — translucent, blend with surface
  rail: 'rgba(28, 56, 99, 0.10)',
  railSoft: 'rgba(28, 56, 99, 0.06)',
  railStrong: 'rgba(28, 56, 99, 0.18)',
  railFocus: 'rgba(37, 99, 176, 0.55)',
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  xs: 4,
  sm: 6,    // chips, inputs
  md: 10,   // cards
  lg: 14,   // modals / sheets
  pill: 999,
} as const;

export const type = {
  // sizes
  xs: 11,
  sm: 12,
  base: 13,
  md: 14,
  lg: 16,
  xl: 20,
  xxl: 26,
  hero: 38,

  // weights — RN strings
  regular: '400' as const,
  medium: '500' as const,
  semi: '600' as const,
  bold: '700' as const,

  // tracking
  trackTight: -0.4,
  trackBase: 0,
  trackEyebrow: 0.8,
  trackCode: 0.4,
} as const;

export const mono = {
  // System monospace — RN web/native compatible
  family: 'Menlo, Consolas, "Roboto Mono", monospace',
};
