const PATHS = {
  menu: "M4 7h16M4 12h16M4 17h16", close: "M6 6l12 12M18 6 6 18", down: "M6 9l6 6 6-6", right: "M9 6l6 6-6 6",
  pen: "M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 3L8 18.500 4 20ZM14.500 6l3 3",
  phone: "M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1Z",
};
export const Glyph = ({ name }: { name: keyof typeof PATHS }) => (
  <svg className="gl" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.900" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
);
