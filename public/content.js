/* The content of the site: contact details, videos and wording.

   WORK feeds the scrolling reel. Copy a { ... } line to add a video.
     video         a file on Cloudinary, or
     youtube       a YouTube link
     start / end   the best part, in seconds. It loops while people scroll,
                   with audio once they turn sound on. Clicking opens the full video.
     tall: true    for vertical videos
     reference     set ONLY when someone else made the video. It is then shown
                   as a style reference with their name.
   Each kind of work shows its first video, or its first three vertical ones. */

const SITE = {
  contact: {
    whatsapp: "+91 6006655400",
    email: "shahtanfees@gmail.com",
    linkedin: "https://www.linkedin.com/in/shahnoorultanfees/",
    discord: "dedtilldawn",
  },
};

const CLOUD = "https://res.cloudinary.com/ob9n4sdf/video/upload/";
const WORK = [
  { type: "documentary", title: "The Quiznos story", video: CLOUD + "v1797849699/quiznos.mp4", start: 0, end: 14 },

  { type: "podcast", title: "Freelance advice",    video: CLOUD + "v1797681327/reel_8.mp4", start: 0, end: 20, tall: true },
  { type: "podcast", title: "Talking to camera",   video: CLOUD + "v1797681329/reel_1.mp4", start: 0, end: 20, tall: true },

  { type: "clips", title: "Founder story",         video: CLOUD + "v1797681322/reel_2.mp4", start: 0, end: 16, tall: true },
  { type: "clips", title: "Kitchen gadgets",       video: CLOUD + "v1797681340/reel_5.mp4", start: 0, end: 16, tall: true },
  { type: "clips", title: "Skincare routine",      video: CLOUD + "v1797681328/reel_3.mp4", start: 0, end: 16, tall: true },

  { type: "edits", title: "Perfume",               video: CLOUD + "v1797681321/reel_4.mp4", start: 0, end: 14, tall: true },
  { type: "edits", title: "Puffer jacket",         video: CLOUD + "v1797681333/reel_7.mp4", start: 0, end: 9,  tall: true },
  { type: "edits", title: "Body care",             video: CLOUD + "v1797681334/reel_6.mp4", start: 0, end: 9,  tall: true },

  // Style references by other creators. Graphic design shows a drawing board, no video.
  { type: "music",   title: "I’m Him",             youtube: "https://youtu.be/0tydhhYRPLo", start: 84,   reference: "KD Da Kid" },
  { type: "ai",      title: "Grizzlies",           youtube: "https://youtu.be/ON_8eCuVtnA", start: 45,   reference: "Runway" },
];

/* seconds = clip length on the homepage timeline. Colours: main, deep, light. */
const TYPES = [
  { id: "documentary", name: "Documentary", ask: "a documentary-style video", seconds: 8, colors: ["#F2B632", "#A85518", "#FFEDBE"],
    text: "Long-form stories built from interviews, archive and voice-over, with maps, titles and motion graphics to carry the facts." },
  { id: "music", name: "Music videos", ask: "a music video", seconds: 6, colors: ["#FF8FB8", "#98194F", "#FFE0EC"],
    text: "Rap and music videos cut to the beat, with effects, grading and lyric or title work that suits the track." },
  { id: "podcast", name: "Podcasts", ask: "a podcast edit", seconds: 6, colors: ["#B9A5FF", "#47319F", "#EDE8FF"],
    text: "Episodes and talking-to-camera pieces tightened up, with clean sound, captions and short cuts for social." },
  { id: "clips", name: "Short clips", ask: "short-form or stream clipping", seconds: 6, colors: ["#5FD3C4", "#0B625E", "#D8F7F2"],
    text: "Reels, Shorts and TikToks, and the best moments of long streams, reframed to vertical and captioned." },
  { id: "edits", name: "Edits and ads", ask: "a short edit or ad", seconds: 5, colors: ["#FF8468", "#94200F", "#FFE3DA"],
    text: "Product spots and stylised short pieces: speed ramps, transitions and effects timed to the sound." },
  { id: "ai", name: "AI video", ask: "an AI-based video", seconds: 6, colors: ["#86BCFF", "#1B3F9C", "#E1EEFF"],
    text: "Videos made from generated footage, edited, sounded and graded so the shots hold together as one piece." },
  { id: "design", name: "Graphic design", ask: "graphic design", seconds: 6, colors: ["#DCE34E", "#5F650C", "#F8FAD2"],
    text: "Thumbnails, posters, cover art and channel graphics, on their own or made to match a video." },
];
