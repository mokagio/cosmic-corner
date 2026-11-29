/* The theme catalogue and the picker's swatch previews. No DOM. */
const ccThemes = (() => {
  const STARS = (ground) =>
    'radial-gradient(1px 1px at 26% 30%, #cbd3f2, transparent),' +
    'radial-gradient(1.6px 1.6px at 63% 58%, #f2ecff, transparent),' +
    'radial-gradient(1px 1px at 44% 78%, #b7a3dd, transparent),' +
    'radial-gradient(1px 1px at 80% 22%, #cd9cd5, transparent),' +
    `linear-gradient(${ground}, ${ground})`;
  const DEFAULT = "window";

  // `veil` is only the swatch preview — the real veil lives in styles.css.
  const GROUPS = [
    {
      label: "Readable",
      themes: [
        { id: "ink",      name: "Ink",      note: "Highest contrast. Plate only in the margins.", veil: "rgba(5,5,9,0.95)" },
        { id: "daylight", name: "Daylight", note: "Light sheet, dark type.",                      veil: "rgba(247,245,239,0.96)" },
        { id: "slate",    name: "Slate",    note: "Larger type, shorter measure.",                veil: "rgba(18,22,30,0.9)" },
      ],
    },
    {
      label: "Cosmic",
      themes: [
        { id: "nebula", name: "Nebula", note: "Indigo veil. The balanced default.",   veil: "rgba(12,8,26,0.62)" },
        { id: "aurora", name: "Aurora", note: "Cool cast, medium veil.",              veil: "rgba(5,20,22,0.66)" },
        { id: "ember",  name: "Ember",  note: "Warm cast, from the red giants.",      veil: "rgba(22,11,6,0.66)" },
        { id: "void",   name: "Void",   note: "Deep blur, faint glow on the type.",   veil: "rgba(2,2,6,0.78)" },
      ],
    },
    {
      label: "Plate-forward",
      themes: [
        { id: "window",    name: "Window",    note: "Inset column. Stars frame it at any width.", veil: "rgba(8,7,16,0.5)" },
        { id: "porthole",  name: "Porthole",  note: "Thin veil, rounded. More plate.",            veil: "rgba(8,7,16,0.36)" },
        { id: "frameless", name: "Frameless", note: "No sheet. Most plate, least legible.",       veil: "rgba(8,7,16,0.1)" },
      ],
    },
    {
      label: "Generated",
      themes: [
        { id: "deepfield", name: "Deep Field", note: "Drawn stars, parallax on scroll.", bg: STARS("#0f0e24") },
        { id: "quietsky",  name: "Quiet Sky",  note: "Pure CSS. No canvas, no script.",  bg: STARS("#080a18") },
      ],
    },
  ];

  const plateUrl = (backgroundImage) => {
    const match = backgroundImage.match(/url\((["']?)(.*?)\1\)/);
    return match ? match[2] : "";
  };

  const swatch = (theme, plate) =>
    theme.bg || `linear-gradient(${theme.veil}, ${theme.veil}), url("${plate}")`;

  return Object.freeze({ DEFAULT, GROUPS, plateUrl, swatch });
})();

if (typeof module === "object") module.exports = ccThemes;
