/** Colors, type, and corners of the apps themselves, so each demo looks like its own app. */
export type AppId = 'fissio' | 'yanki' | 'sezgen' | 'skop' | 'muhurdar' | 'bep' | 'notch' | 'serverhelm'
type Tone = { line: string; bg: string; ink: string }
export type Colors = {
  /** Page, card, quiet area inside a card, and pressed or selected area. */
  canvas: string; surface: string; tint: string; hover: string
  ink: string; sub: string; quiet: string; line: string; buttonLine: string
  accent: string; onAccent: string; accentInk: string; accentSoft: string
  good: Tone; bad: Tone; warn: Tone
}
export type Look = { /** A phone for mobile apps; otherwise a desktop window, with `title` in its bar. */ device?: 'phone'; title?: string; font?: string; mono?: string; fontUrl?: string; card: string; button: string; light: Colors; dark?: Colors }

export const looks: Record<AppId, Look> = {
  // fissio_mobile/lib/theme.dart
  fissio: {
    device: 'phone',
    font: 'Archivo, system-ui, sans-serif', fontUrl: 'https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&display=swap', card: '14px', button: '10px',
    light: { canvas: '#f3f2f2', surface: '#ffffff', tint: '#f3f2f2', hover: '#eae9e9', ink: '#201e1d', sub: '#605d5d', quiet: '#605d5d', line: '#201e1d1f', buttonLine: '#201e1d1f', accent: '#d82b10', onAccent: '#ffffff', accentInk: '#c7260c', accentSoft: '#ffffff', good: { line: '#1f8a4c66', bg: '#e4f3ea', ink: '#14532d' }, bad: { line: '#d92d2066', bg: '#fde8e5', ink: '#8a1a10' }, warn: { line: '#e0a800', bg: '#fff3cd', ink: '#6b4f00' } },
    dark: { canvas: '#121110', surface: '#1f1d1c', tint: '#262423', hover: '#2f2d2c', ink: '#f3f2f2', sub: '#a5a1a1', quiet: '#a5a1a1', line: '#f3f2f21f', buttonLine: '#f3f2f22e', accent: '#d82b10', onAccent: '#ffffff', accentInk: '#f86c56', accentSoft: '#2f2d2c', good: { line: '#3fae7066', bg: '#16301f', ink: '#b5e6c8' }, bad: { line: '#ff6b5e80', bg: '#3a1a16', ink: '#ffc9c3' }, warn: { line: '#ffc53d80', bg: '#33280d', ink: '#ffe3a1' } },
  },
  // .streamlit/config.toml and Streamlit's own light and dark themes
  yanki: {
    title: 'Yankı · Streamlit',
    font: '"Source Sans 3", "Source Sans Pro", sans-serif', fontUrl: 'https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;500;600;700&display=swap', card: '8px', button: '8px',
    light: { canvas: '#ffffff', surface: '#ffffff', tint: '#f0f2f6', hover: '#f0f2f6', ink: '#31333f', sub: '#5d5f6b', quiet: '#5d5f6b', line: '#31333f33', buttonLine: '#31333f33', accent: '#0a4a8f', onAccent: '#ffffff', accentInk: '#0a4a8f', accentSoft: '#e8f0f9', good: { line: 'transparent', bg: '#e8f9ee', ink: '#17713d' }, bad: { line: 'transparent', bg: '#ffecec', ink: '#7d353b' }, warn: { line: 'transparent', bg: '#fffce7', ink: '#7a5a10' } },
    dark: { canvas: '#0e1117', surface: '#0e1117', tint: '#262730', hover: '#262730', ink: '#fafafa', sub: '#b3b6bf', quiet: '#b3b6bf', line: '#fafafa33', buttonLine: '#fafafa33', accent: '#7db4ef', onAccent: '#0b1826', accentInk: '#9cc6f3', accentSoft: '#172433', good: { line: 'transparent', bg: '#173928', ink: '#dffde9' }, bad: { line: 'transparent', bg: '#3e2428', ink: '#ffdede' }, warn: { line: 'transparent', bg: '#3e3b16', ink: '#ffffc2' } },
  },
  // src/web/static/css/style.css
  sezgen: {
    title: 'Sezgen operatör paneli',
    font: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif', mono: '"Courier New", Consolas, monospace', card: '16px', button: '8px',
    light: { canvas: '#edf2f8', surface: '#ffffff', tint: '#f4f7fb', hover: '#ecf4fc', ink: '#1a2232', sub: '#5c6b82', quiet: '#5c6b82', line: '#dce4ef', buttonLine: '#dce4ef', accent: '#0b65c6', onAccent: '#ffffff', accentInk: '#0b5ab0', accentSoft: '#ecf4fc', good: { line: '#10b98166', bg: '#e6f7f1', ink: '#0b5c43' }, bad: { line: '#dc262666', bg: '#fbe4e4', ink: '#b01c1c' }, warn: { line: '#f59e0b66', bg: '#fdf0da', ink: '#8a4b03' } },
    dark: { canvas: '#0b111e', surface: '#111927', tint: '#0d1522', hover: '#0a2246', ink: '#f1f5f9', sub: '#94a3b8', quiet: '#94a3b8', line: '#1e293b', buttonLine: '#2a3950', accent: '#1565c0', onAccent: '#ffffff', accentInk: '#7db6f8', accentSoft: '#0a2246', good: { line: '#10b98166', bg: '#0c2a27', ink: '#6ee7b7' }, bad: { line: '#dc262680', bg: '#33161e', ink: '#fca5a5' }, warn: { line: '#f59e0b66', bg: '#33260f', ink: '#fbbf24' } },
  },
  // The Figma file; the app has a light theme only.
  skop: {
    title: 'İNÜ-SKOP',
    card: '10px', button: '8px',
    light: { canvas: '#f5f7f9', surface: '#ffffff', tint: '#f4f8f9', hover: '#e1f0f4', ink: '#1b2b30', sub: '#586a70', quiet: '#586a70', line: '#dce3e6', buttonLine: '#00637d', accent: '#00637d', onAccent: '#ffffff', accentInk: '#00637d', accentSoft: '#e1f0f4', good: { line: '#b9d6bb', bg: '#e6f0e7', ink: '#235c29' }, bad: { line: '#ebbfc1', bg: '#fbe6e7', ink: '#a02129' }, warn: { line: '#f0d3a2', bg: '#fdf0dc', ink: '#74490a' } },
  },
  // docs/05-ui-ux-guidelines.md, “Tasarım değişkenleri”
  muhurdar: {
    title: 'Mühürdar',
    font: '"IBM Plex Sans", system-ui, sans-serif', mono: '"IBM Plex Mono", monospace', fontUrl: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap', card: '6px', button: '6px',
    light: { canvas: '#f6f6f4', surface: '#ffffff', tint: '#f6f6f4', hover: '#eeeeeb', ink: '#191917', sub: '#52524c', quiet: '#64645d', line: '#e2e2dd', buttonLine: '#86867f', accent: '#10453d', onAccent: '#ffffff', accentInk: '#1a574c', accentSoft: '#edf4f2', good: { line: '#8aca93', bg: '#ddf1e0', ink: '#216b2c' }, bad: { line: '#de948a', bg: '#f6ded9', ink: '#932a1d' }, warn: { line: '#d9bd57', bg: '#f6ecc6', ink: '#5c4600' } },
    dark: { canvas: '#111110', surface: '#191918', tint: '#22221f', hover: '#2a2a27', ink: '#ecece6', sub: '#bfbfb7', quiet: '#a4a49c', line: '#3a3a36', buttonLine: '#6b6b64', accent: '#7aada1', onAccent: '#06231f', accentInk: '#acccc4', accentSoft: '#172b26', good: { line: '#216b2c', bg: '#122a18', ink: '#8aca93' }, bad: { line: '#932a1d', bg: '#361916', ink: '#e88b7f' }, warn: { line: '#7a5f10', bg: '#2e2710', ink: '#d9bd57' } },
  },
  // web/src/app/globals.css
  bep: {
    title: 'BEP-Köprü',
    card: '14px', button: '10px',
    light: { canvas: '#f4f4f4', surface: '#ffffff', tint: '#f4f4f4', hover: '#ececec', ink: '#171717', sub: '#525252', quiet: '#525252', line: '#e4e4e4', buttonLine: '#e4e4e4', accent: '#171717', onAccent: '#ffffff', accentInk: '#171717', accentSoft: '#ececec', good: { line: '#12633f59', bg: '#e8f5ee', ink: '#12633f' }, bad: { line: '#b42318', bg: '#fdecea', ink: '#8f1c13' }, warn: { line: '#7a4d0059', bg: '#fff4d6', ink: '#7a4d00' } },
    dark: { canvas: '#0f0f0f', surface: '#1a1a1a', tint: '#0f0f0f', hover: '#2a2a2a', ink: '#f2f2f2', sub: '#b0b0b0', quiet: '#b0b0b0', line: '#2e2e2e', buttonLine: '#2e2e2e', accent: '#f2f2f2', onAccent: '#111111', accentInk: '#f2f2f2', accentSoft: '#2a2a2a', good: { line: '#6fd3a559', bg: '#15302a', ink: '#6fd3a5' }, bad: { line: '#ff9a90', bg: '#3a1d1c', ink: '#ff9a90' }, warn: { line: '#f5c56559', bg: '#33290f', ink: '#f5c565' } },
  },
  // mobile/lib/core/theme/app_colors.dart, with the default graphite accent.
  serverhelm: {
    device: 'phone', font: 'Barlow, system-ui, sans-serif', fontUrl: 'https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@600&family=Barlow:wght@400;500;600&display=swap', card: '14px', button: '12px',
    light: { canvas: '#e6ebef', surface: '#f5f8fa', tint: '#dce4e9', hover: '#d2dbe1', ink: '#14202b', sub: '#465561', quiet: '#4f5e6a', line: '#d2dbe1', buttonLine: '#d2dbe1', accent: '#33424e', onAccent: '#f5f8fa', accentInk: '#14202b', accentSoft: '#dce4e9', good: { line: 'transparent', bg: '#dae6e4', ink: '#146843' }, bad: { line: 'transparent', bg: '#eddedf', ink: '#b0251d' }, warn: { line: 'transparent', bg: '#e7e4dc', ink: '#855000' } },
    dark: { canvas: '#0b0d0f', surface: '#191d21', tint: '#272d33', hover: '#353e46', ink: '#eef1f4', sub: '#a9b2bb', quiet: '#9ba5af', line: '#2c3339', buttonLine: '#2c3339', accent: '#d3dae0', onAccent: '#0b0d0f', accentInk: '#eef1f4', accentSoft: '#353e46', good: { line: 'transparent', bg: '#213a30', ink: '#4cd07d' }, bad: { line: 'transparent', bg: '#3e2c2e', ink: '#ff7a70' }, warn: { line: 'transparent', bg: '#3e3526', ink: '#ffb340' } },
  },
  // The settings window, with the app's default accent.
  notch: {
    card: '14px', button: '10px',
    light: { canvas: '#f3f2f7', surface: '#ffffff', tint: '#f3f2f7', hover: '#e9e6f4', ink: '#1c1a24', sub: '#575465', quiet: '#575465', line: '#1c1a2418', buttonLine: '#1c1a2422', accent: '#6546ea', onAccent: '#ffffff', accentInk: '#5535d6', accentSoft: '#ece7ff', good: { line: '#22a55f66', bg: '#e3f6eb', ink: '#14603a' }, bad: { line: '#d9384a66', bg: '#fde7ea', ink: '#9a1c2c' }, warn: { line: '#d9a53a80', bg: '#fdf3dc', ink: '#6b4a08' } },
    dark: { canvas: '#15131c', surface: '#1f1c29', tint: '#282434', hover: '#322d42', ink: '#f4f2fa', sub: '#b6b1c6', quiet: '#b6b1c6', line: '#ffffff1a', buttonLine: '#ffffff22', accent: '#7453f6', onAccent: '#ffffff', accentInk: '#c3b5ff', accentSoft: '#2f2653', good: { line: '#35c75966', bg: '#14301f', ink: '#9be3b2' }, bad: { line: '#f0596b66', bg: '#3a1820', ink: '#ffb9c2' }, warn: { line: '#e2b53466', bg: '#33290f', ink: '#f2d586' } },
  },
}
