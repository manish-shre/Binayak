/**
 * The best picture size for every place on the site, shown in the admin next to
 * each picture field. If a layout changes, change its size here too.
 */
export type ImageSize = { place: string; size: string; note: string };

const place = (place: string, size: string, note: string): ImageSize => ({ place, size, note });

export const imageSizes = {
  projectCover: place("Project cover", "1200 × 1500 px", "Upright. Shown whole on the Works page. Also used in the home page ring, where the edges are cropped slightly."),
  projectGallery: place("Project gallery", "1600 × 1200 px", "Two sit side by side on a computer, so give each pair the same size. The last one of an odd number fills the full width."),
  books: place("Book cover", "1200 × 1800 px", "Upright, like a printed cover. Shown whole, never cropped."),
  articles: place("Article cover", "1600 × 1200 px", "Wide. Shown whole, never cropped."),
  photographs: place("Photographs", "2000 px on the longest side", "Any shape. Shown whole, never cropped."),
  collab: place("Collab cover", "1200 × 1500 px", "Upright. Shown whole, never cropped."),
  logo: place("Logo", "600 × 120 px", "Transparent PNG with no empty space around it. Any width works; it is shown 28 px high."),
  share: place("Share image", "1200 × 630 px", "Wide. Keep text away from the edges."),
  ring: place("Home, carousel ring", "1000 × 1235 px", "Upright. 12 pictures fill the ring. Keep the subject in the middle."),
  services: place("Home, services", "1600 × 1200 px", "Any width works in the moving row. The first picture also fills the large card on the About page, where its edges are cropped."),
  room: place("Home, showcase room", "1600 × 1200 px", "11 pictures fill the room. For an exact fit: pictures 1–4 are 1600 × 800, pictures 5–9 are 1000 × 1100, pictures 10–11 are 1600 × 1200."),
  testimonial: place("Home, testimonial photo", "400 × 400 px", "Square, with the face in the middle."),
  strip: place("Home, moving image strip", "1050 × 1320 px", "Upright. For an exact fit, heights repeat every six pictures at 1050 px wide: 1320, 1320, 720, 1560, 990, 1440."),
  story: place("About, photos", "1600 × 1100 px", "Two sit side by side on a computer, so give each pair the same size."),
} satisfies Record<string, ImageSize>;

export const uploadRule = "JPG, PNG or WebP, under 8 MB. Pictures wider than 2000 px are made smaller for you.";
