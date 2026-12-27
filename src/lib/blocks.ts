import { imageSizes, type ImageSize } from "./image-sizes";

/**
 * Every editable text and image outside of projects. The admin forms, the
 * server checks and the public pages are all driven by this one file.
 */
export type Field =
  | { name: string; label: string; type: "text" | "textarea"; required?: boolean; max?: number; help?: string }
  | { name: string; label: string; type: "url" | "email" | "video" | "timezone"; required?: boolean; help?: string }
  | { name: string; label: string; type: "image" | "images"; size: ImageSize; help?: string }
  | { name: string; label: string; type: "list"; itemLabel: string; fields: Field[]; max?: number; help?: string };

export type Block = { key: string; page: string; label: string; fields: Field[]; defaults: Record<string, unknown> };

const labels: Field[] = [
  { name: "left", label: "Small label, left", type: "text", max: 40 },
  { name: "right", label: "Small label, right", type: "text", max: 40 },
];
const heading: Field = { name: "heading", label: "Heading", type: "textarea", required: true, max: 120, help: "Start a new line where the heading should break." };

const intro: Field = { name: "text", label: "Text", type: "textarea", max: 400 };

const block = <T extends Record<string, unknown>>(key: string, page: string, label: string, fields: Field[], defaults: T) => ({ key, page, label, fields, defaults });

export const blocks = {
  "settings.site": block("settings.site", "Settings", "Site and SEO", [
    { name: "brand", label: "Name or brand", type: "text", required: true, max: 24, help: "Shown in the menu and as the giant word in the footer." },
    { name: "tagline", label: "Loading screen text", type: "text", required: true, max: 60 },
    { name: "logo", label: "Logo", type: "image", size: imageSizes.logo, help: "Optional. Replaces the name in the menu. Use a white logo on a transparent background." },
    { name: "location", label: "Location", type: "text", max: 40 },
    { name: "timezone", label: "Time zone", type: "timezone", required: true, help: "For example Asia/Kathmandu." },
    { name: "seoTitle", label: "Search title", type: "text", required: true, max: 70 },
    { name: "seoDescription", label: "Search description", type: "textarea", required: true, max: 200 },
    { name: "shareImage", label: "Share image", type: "image", size: imageSizes.share, help: "Shown when the site is shared on social media." },
  ], {
    brand: "BINAYAK", tagline: "Binayak — Creative Direction", logo: "", location: "Kathmandu, Nepal", timezone: "Asia/Kathmandu",
    seoTitle: "Binayak — Portfolio", seoDescription: "Selected brand, web and graphic design work.", shareImage: "",
  }),
  "settings.contact": block("settings.contact", "Settings", "Contact details and social links", [
    { name: "email", label: "Public email", type: "email", required: true, help: "New contact messages are also sent here." },
    { name: "phone", label: "Phone", type: "text", max: 40 },
    { name: "socials", label: "Social links", type: "list", itemLabel: "Link", max: 6, fields: [
      { name: "label", label: "Name", type: "text", required: true, max: 24 },
      { name: "url", label: "Address", type: "url", required: true },
    ] },
  ], { email: "hello@example.com", phone: "", socials: [{ label: "Instagram", url: "https://www.instagram.com/" }, { label: "Behance", url: "https://www.behance.net/" }] }),

  "home.hero": block("home.hero", "Home", "Intro", [...labels, { name: "images", label: "Carousel images", type: "images", size: imageSizes.ring, help: "Leave empty to use project covers. 12 fit the ring." }],
    { left: "Selected work", right: "Vol. 01", images: [] as string[] }),
  "home.latest": block("home.latest", "Home", "Featured projects", [{ ...heading, max: 30 } as Field], { heading: "Recent" }),
  "home.services": block("home.services", "Home", "Services", [
    { ...heading, max: 30 } as Field,
    { name: "items", label: "Services", type: "list", itemLabel: "Service", max: 8, fields: [
      { name: "title", label: "Name", type: "text", required: true, max: 60 },
      { name: "kind", label: "Short note", type: "text", max: 40 },
      { name: "description", label: "Description", type: "textarea", required: true, max: 400 },
      { name: "images", label: "Images", type: "images", size: imageSizes.services },
    ] },
  ], { heading: "Services", items: [
    { title: "Websites", kind: "Design and build", description: "Fast, clear websites planned around what visitors need to do, then designed and built as one piece.", images: [] as string[] },
    { title: "Graphic design", kind: "Print and screen", description: "Posters, layouts and campaign pieces that hold together at every size, from a phone to a wall.", images: [] as string[] },
    { title: "Brand identity", kind: "Logo and system", description: "A mark, a type system and a palette that make a business easy to recognise and easy to run.", images: [] as string[] },
    { title: "Guidelines", kind: "Rules and templates", description: "Short, practical documents and templates so a team can keep using the identity without guesswork.", images: [] as string[] },
  ] }),
  "home.statement": block("home.statement", "Home", "Statement", [...labels, { name: "text", label: "Text", type: "textarea", required: true, max: 400 }],
    { left: "Practice", right: "How I think", text: "I shape brands and websites as a single idea, so the way something looks, reads and moves all says the same thing." }),
  "home.panel": block("home.panel", "Home", "Black panel", [
    { name: "lines", label: "Panel lines", type: "textarea", required: true, max: 120, help: "One line each, for example name, year and city." },
    { name: "quote", label: "Second panel text", type: "textarea", max: 160 },
    { name: "button", label: "Button", type: "text", max: 24 },
  ], { lines: "Binayak\n2026\nKathmandu, NP\nविनायक", quote: "Good work explains itself before anyone has to", button: "About me" }),
  "home.stats": block("home.stats", "Home", "Numbers", [...labels, heading,
    { name: "items", label: "Numbers", type: "list", itemLabel: "Number", max: 6, fields: [
      { name: "value", label: "Value", type: "text", required: true, max: 8, help: "For example 10+ or 100%." },
      { name: "label", label: "Label", type: "text", required: true, max: 40 },
    ] },
  ], { left: "In numbers", right: "Sample figures", heading: "Practice\nmakes the work", items: [
    { value: "10+", label: "Sample: clients" }, { value: "5+", label: "Sample: years" }, { value: "25+", label: "Sample: projects" }, { value: "100%", label: "Sample: delivery" },
  ] }),
  "home.showcase": block("home.showcase", "Home", "Showcase reel", [
    { name: "first", label: "First word", type: "text", max: 12 },
    { name: "second", label: "Second word", type: "text", max: 12 },
    { name: "video", label: "YouTube or Vimeo link", type: "video", help: "Optional. Without a video, the reel is a 3D room made from your images." },
    { name: "images", label: "Room images", type: "images", size: imageSizes.room, help: "Leave empty to use project covers." },
  ], { first: "Show", second: "Reel", video: "", images: [] as string[] }),
  "home.faq": block("home.faq", "Home", "Questions", [...labels, heading,
    { name: "items", label: "Questions", type: "list", itemLabel: "Question", max: 12, fields: [
      { name: "question", label: "Question", type: "text", required: true, max: 120 },
      { name: "tag", label: "Short tag", type: "text", max: 24 },
      { name: "answer", label: "Answer", type: "textarea", required: true, max: 600 },
    ] },
  ], { left: "Questions", right: "Answers", heading: "Good to know\nbefore we start", items: [
    { question: "What can I hire you for?", tag: "Services", answer: "Websites, brand identities, graphic design and guidelines, either on their own or as one project." },
    { question: "How long does a project take?", tag: "Timing", answer: "It depends on the scope. You get a written schedule before any work begins." },
    { question: "Do you design and build?", tag: "Workflow", answer: "Yes. The same person handles both, so the finished site matches the design." },
    { question: "How do we begin?", tag: "Process", answer: "Send a message with a few lines about the project. We talk it through, agree the scope, then start." },
  ] }),
  "home.testimonials": block("home.testimonials", "Home", "Testimonials", [...labels, { ...heading, max: 60 } as Field,
    { name: "items", label: "Testimonials", type: "list", itemLabel: "Testimonial", max: 12, help: "Remove them all to hide this section.", fields: [
      { name: "quote", label: "Quote", type: "textarea", required: true, max: 400 },
      { name: "name", label: "Name", type: "text", required: true, max: 60 },
      { name: "role", label: "Role", type: "text", max: 80 },
      { name: "photo", label: "Photo", type: "image", size: imageSizes.testimonial },
    ] },
  ], { left: "Clients", right: "Feedback", heading: "In their words", items: [
    { quote: "This is sample text. Replace it with a real client’s words, used with their permission.", name: "Client name", role: "Role, company", photo: "" },
    { quote: "A second sample, so you can see how the section moves from one quote to the next.", name: "Another client", role: "Role, company", photo: "" },
  ] }),
  "home.photos": block("home.photos", "Home", "Moving image strip", [{ name: "images", label: "Images", type: "images", size: imageSizes.strip, help: "Leave empty to use project covers." }], { images: [] as string[] }),

  "about.hero": block("about.hero", "About", "Intro", [{ name: "text", label: "Text", type: "textarea", required: true, max: 200 }],
    { text: "Binayak is a designer\nworking across brand,\nweb and print" }),
  "about.story": block("about.story", "About", "Story and photos", [...labels, heading,
    { name: "items", label: "Paragraphs", type: "list", itemLabel: "Paragraph", max: 8, fields: [
      { name: "title", label: "Small title", type: "text", max: 40 },
      { name: "text", label: "Text", type: "textarea", required: true, max: 1000 },
    ] },
    { name: "images", label: "Photos", type: "images", size: imageSizes.story },
  ], { left: "About", right: "Story", heading: "One person,\nstart to finish", items: [
    { title: "Before", text: "Each project starts with questions: who is it for, what should they do, and what is in the way. The answers set the direction before anything is drawn." },
    { title: "During", text: "Design and build happen side by side. You see real pages early, so decisions are made on the thing itself and not on a promise." },
  ], images: [] as string[] }),
  "about.skills": block("about.skills", "About", "Skills", [...labels, heading,
    { name: "items", label: "Skills", type: "list", itemLabel: "Skill", max: 20, fields: [{ name: "name", label: "Name", type: "text", required: true, max: 40 }] },
  ], { left: "Skills", right: "Tools", heading: "What I work with", items: ["Art direction", "Typography", "Interface design", "Web development", "Print layout", "Motion"].map((name) => ({ name })) }),
  "about.experience": block("about.experience", "About", "Experience", [...labels, heading,
    { name: "items", label: "Jobs", type: "list", itemLabel: "Job", max: 20, fields: [
      { name: "role", label: "Role", type: "text", required: true, max: 60 },
      { name: "type", label: "Type", type: "text", max: 24 },
      { name: "company", label: "Company", type: "text", max: 60 },
      { name: "years", label: "Years", type: "text", max: 24 },
    ] },
  ], { left: "Career", right: "So far", heading: "Experience", items: [
    { role: "Sample role", type: "Freelance", company: "Sample company", years: "2024–26" },
    { role: "Sample role", type: "Full-time", company: "Sample company", years: "2022–24" },
    { role: "Sample role", type: "Internship", company: "Sample company", years: "2021–22" },
  ] }),
  "books.intro": block("books.intro", "Books", "Intro", [...labels, heading, intro], { left: "Books", right: "Library", heading: "Books", text: "" }),
  "articles.intro": block("articles.intro", "Articles", "Intro", [...labels, heading, intro], { left: "Articles", right: "Writing", heading: "Articles", text: "" }),
  "photographs.intro": block("photographs.intro", "Photographs", "Intro", [...labels, heading, intro], { left: "Photographs", right: "Archive", heading: "Photographs", text: "" }),
  "collab.intro": block("collab.intro", "Collab", "Intro", [...labels, heading, intro], { left: "Collab", right: "Together", heading: "Collab", text: "" }),
  "collab.invite": block("collab.invite", "Collab", "Invitation and form topics", [...labels, heading, intro,
    { name: "topics", label: "Topics", type: "list", itemLabel: "Topic", max: 12, fields: [{ name: "name", label: "Name", type: "text", required: true, max: 60 }] },
  ], { left: "Work together", right: "Get in touch", heading: "Have an idea?", text: "Tell me what you want to make together. A few lines are enough to start.", topics: ["Book", "Article", "Photography", "Design", "Something else"].map((name) => ({ name: `Collab: ${name}` })) }),

  "contact.intro": block("contact.intro", "Contact", "Intro and topics", [...labels, heading,
    { name: "text", label: "Text", type: "textarea", max: 300 },
    { name: "topics", label: "Topics", type: "list", itemLabel: "Topic", max: 12, fields: [{ name: "name", label: "Name", type: "text", required: true, max: 60 }] },
  ], { left: "Contact", right: "New project", heading: "Say namaste", text: "Tell me what you are making and when you need it. A few lines are enough to start.", topics: ["Website", "Brand identity", "Graphic design", "Guidelines", "Something else"].map((name) => ({ name })) }),
  "privacy.page": block("privacy.page", "Privacy", "Privacy policy", [heading, { name: "body", label: "Text", type: "textarea", required: true, max: 10000, help: "Leave an empty line between paragraphs. Start a line with ## for a subheading." }],
    { heading: "Privacy policy", body: "## What the contact form keeps\n\nWhen you send a message, this site stores your name, email address, message, and your phone number and topic if you add them. They are used only to reply to you.\n\n## Where it is kept\n\nMessages are stored in this site’s database and may also be sent to the owner’s email inbox. They are not sold or shared for advertising.\n\n## Asking for removal\n\nWrite to the email address on the contact page to see or delete what you have sent.\n\n## Videos\n\nSome pages may show videos from YouTube or Vimeo. Those services can collect data under their own policies when a video loads." }),
};

export type BlockKey = keyof typeof blocks;
export type BlockValue<K extends BlockKey> = (typeof blocks)[K]["defaults"];
export const isBlockKey = (key: string): key is BlockKey => Object.hasOwn(blocks, key);
