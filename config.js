/*
  =========================================================
  EDIT ONLY THIS FILE
  =========================================================
  Change the values below and refresh the website.

  ---------------------------------------------------------
  1) PHOTOS  — paste your image links here
  ---------------------------------------------------------
  Works with:
    • Local files:   "assets/photos/1.jpg"   (put the file in that folder)
    • Direct links:  "https://.../photo.jpg" (link must open the image itself)
  Tip: Google Drive / Google Photos "share" links do NOT work directly.
       Upload to the assets/photos folder instead, or use an image host
       that gives a direct .jpg/.png link (e.g. Imgur → "Copy image address").
  Leave a value as "" to hide that photo / use the default artwork.
*/
const PHOTOS = {
  coverBackground: "",   // optional painting behind the cover (portrait image works best)
  proposal: "assets/photos/photo6.jpeg",
  families: "assets/photos/family.jpeg",

  // Swipeable gallery — add or remove as many lines as you like
  gallery: [
    "assets/photos/photo1.jpeg",
    "assets/photos/photo2.jpeg",
    "assets/photos/photo3.jpeg",
    "assets/photos/photo4.jpeg",
    "assets/photos/photo5.jpeg"
  ],

  // Illustration for the wedding card: PNG with a transparent background looks best ("" = built-in drawing)
  events: {
    wedding: "assets/photos/wedding-art.webp"
  }
};

/*
  ---------------------------------------------------------
  2) LOCATIONS — paste your Google Maps links here
  ---------------------------------------------------------
  How to get a link: open Google Maps → search the venue → Share → Copy link
  (looks like https://maps.app.goo.gl/xxxxxxxx) and paste it as mapUrl.
*/
// Wedding venue. To change it, replace the mapUrl / name / address below.
const VENUE_MAP_URL = "https://www.google.com/maps/dir//Chevron,+Metro+pillar+no+232,+Main,+Hoshiarpur+Market,+near+Sector+34,+opp.+Pillar+No+-+231,+Hoshiyarpur,+Hoshiarpur+Village,+Sector+51,+Noida,+Uttar+Pradesh+201303/@28.6395027,77.2767744,15z/data=!4m8!4m7!1m0!1m5!1m1!1s0x390ce566695dba69:0x963712efdf1798d2!2m2!1d77.369841!2d28.5845102?entry=ttu&g_ep=EgoyMDI2MTAxMy4wIKXMDSoASAFQAw%3D%3D";

const LOCATIONS = {
  wedding: {
    name: "Chevron Banquets",
    address: "Noida, Sector 51",
    mapUrl: VENUE_MAP_URL
  }
};

/*
  ---------------------------------------------------------
  3) PHOTO ALBUM — guest uploads + photographer's album
  ---------------------------------------------------------
*/
const ALBUM = {
  // Google Drive folder where guests' photos should go.
  guestUploadFolder: "https://drive.google.com/drive/folders/17tswMALIZN2jvvIcCxxCaDwyL2MwDI_c?usp=sharing",

  // Optional but recommended: the "Web app URL" from google-apps-script/Code.gs
  // (looks like https://script.google.com/macros/s/XXXX/exec).
  // With it, guests upload right from the invite without signing in.
  // Leave "" and the button simply opens the Drive folder above instead.
  uploadScriptUrl: "",

  // The photographer's album link (Google Drive / Photos / any link).
  // The QR code is made from this automatically. Leave "" until you have it.
  photographerAlbum: ""
};

/*
  ---------------------------------------------------------
  4) EVERYTHING ELSE
  ---------------------------------------------------------
*/
const WEDDING_CONFIG = {
  // Bride's side invite: bride first everywhere (cover, names, parents, families, messages).
  // For the groom's side, swap partner1/partner2 (with their Parents lines) and the two families below.
  couple: {
    partner1: "Khushboo Arora",
    partner1Parents: "Daughter of Mrs. Sushila Arora & Mr. Sant Lal Arora",
    partner1Grandparents: "Granddaughter of Mrs. Shanti Arora & Late Mr. Bhoja Ram Arora",   // "" to hide
    partner2: "Pulkit Kapoor",
    partner2Parents: "Son of Mrs. Sangeeta Kapoor & Mr. Manish Kapoor",
    partner2Grandparents: "Grandson of Mrs. Prem Lata Kapoor & Late Mr. S.C. Kapoor"   // e.g. "Grandson of ..." — "" hides it
  },

  wedding: {
    dateISO: "2027-01-18T17:30:00+05:30", // used for the countdown (phere, 18 Jan 5:30 PM)
    day: "18",
    month: "January",
    year: "2027"
  },

  // Font set for the whole invite:
  //   "royal"   — calligraphy names (Great Vibes) + Roman capitals headings (Cinzel)
  //   "classic" — soft italic serif everywhere (Cormorant), like the reel
  //   "modern"  — fashion-magazine italic (Bodoni) + clean sans labels
  fonts: "royal",

  // Logo image for the cover and thank-you section ("" = use the drawn monogram below)
  monogramImage: "assets/monogram.webp",

  // Drawn monogram style:
  //   "peacock" (teal calligraphy, flower wreath, peacocks), "arch" (mehrab), "wreath", "mandala" or "minimal"
  monogram: "peacock",
  // Letters in the monogram — Hindi or English, e.g. ["प", "ख"] or ["P", "K"]
  monogramLetters: ["प", "ख"],

  // Palace doors shown first; guests tap to swing them open. gate: false turns them off.
  gate: true,
  gateSubtitle: "A Wedding Invitation",
  gateButton: "Tap to Open",

  // After the doors open, the page slowly scrolls by itself (with a blinking "Scroll" arrow).
  // speed = pixels per second; any touch pauses it, and it continues after resumeAfter seconds.
  autoScroll: { enabled: true, speed: 40, resumeAfter: 5 },

  cover: {
    theme: "garden",                    // "royal" (ivory & gold), "rajasthani" or "garden"
    blessing: "॥ श्री गणेशाय नमः ॥",    // shown above the names, "" to hide
    eyebrow: "We are getting married",
  },

  invite: {
    line1: "With the blessings of Lord Shree Ganesh",
    line2: "we joyfully invite you to celebrate the wedding of"
  },

  story: {
    eyebrow: "The Proposal",
    heading: "A Perfect Moment",
    text: "Some stories are written in books. Ours is being written one beautiful moment at a time."
  },

  gallery: {
    eyebrow: "Together with our families",
    heading: "Moments we cherish"
  },

  scratch: {
    eyebrow: "A little secret awaits",
    heading: "Scratch to reveal our special date",
    afterText: "Now the date is yours to remember"
  },

  countdown: {
    eyebrow: "The Countdown",
    heading: "Countdown to Forever"
  },

  // Bride's side invite: only the wedding is listed (the other functions are on the groom's side invite).
  // `location` and `photo` must match a key in LOCATIONS / PHOTOS.events above.
  events: [
    {
      title: "Wedding",
      subtitle: "Join us as we promise forever",
      day: "Monday",
      date: "18 January 2027",
      time: "Phere 5:30 PM · followed by dinner",
      start: "2027-01-18T17:30:00+05:30", end: "2027-01-18T23:30:00+05:30",   // for Add to Calendar; end time is an estimate
      dressCode: "",
      location: "wedding",
      photo: "wedding",
      artFull: true,   // the art has its own background, so it fills the whole picture area
      theme: "wedding"
    }
  ],

  families: {
    heading: "With Their Families",
    sides: [
      {
        // label: "" hides the small heading above the names; names: one per line
        title: "Bride's Side",
        groups: [
          { label: "", names: ["Arora Family", "Khanna Family", "Friends and Relatives"] }
        ]
      },
      {
        title: "Groom's Side",
        groups: [
          { label: "", names: ["Kapoor Family", "Malhotra Family", "Friends and Relatives"] }
        ]
      }
    ]
  },

  album: {
    eyebrow: "Click · Share · Cherish",
    heading: "Our Wedding Album",
    intro: "Every photo you click is a memory we'd love to keep.",
    uploadText: "Clicked us at the wedding? Add your photos & videos straight to our album.",
    readyText: "Scan the code or tap below to see every photo from our photographer — download your favourites!",
    comingSoonText: "Our photographer's album will appear here after the wedding. Come back and scan to relive every moment."
  },

  rsvp: {
    heading: "RSVP",
    text: "Your presence would mean the world to us. Kindly let us know if you'll be joining our celebration.",
    whatsappNumber: "919871633237", // country code (91) + number, no + or spaces
    maxGuests: 10,
    // Shown under "Send RSVP", two per row; tapping one calls that number.
    // Add or remove lines freely (10-digit numbers, spaces are fine).
    contacts: [
      { name: "Ritesh Arora", phone: "98113 39692" },
      { name: "Mohit Arora", phone: "83750 57930" },
      { name: "Akul Arora", phone: "80103 63552" },
      { name: "Love Arora", phone: "90131 65056" },
      { name: "Himanshu Arora", phone: "83758 30850" },
      { name: "Rishi Arora", phone: "98716 33237" }
    ]
  },

  wishes: {
    heading: "Leave a Little Love",
    text: "Send your blessings and wishes to the couple."
  },

  thankYou: {
    heading: "Thank You",
    text: "Thank you for being a part of our story. We cannot wait to celebrate this beautiful beginning with you."
  },

  music: {
    enabled: true,
    // Loops for as long as the invite is open (pauses while the guest is in another app/tab).
    // To use another song, put the MP3 in assets/music/ and change the file name here.
    url: "assets/music/wedding-song-loop.mp3"
  },

  theme: {
    background: "#fbf3ec",
    paper: "#fffaf6",
    ink: "#5a4038",
    muted: "#8c7a70",
    accent: "#b0656a",   // rose
    gold: "#c9a24a",     // scratch heart
    button: "#c0392b"    // red buttons (Explore Venue, Send RSVP)
  }
};
