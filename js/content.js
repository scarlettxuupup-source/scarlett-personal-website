// All site copy and project data live here, so content can change without touching layout code.
// [brackets] = waiting for Scarlett's input.

// Work: one simple grid. Each tile shows a name; pointing at it gathers the dots into a photo.
// line = the one line under the tile. Order: strongest work first.
// tile = a cover for the home page grid only (the case page keeps img, until its content is settled).
export const PROJECTS = [
  {
    id: 'bosch', name: 'Bosch', line: 'AI & Automation Internship',
    title: 'AI & Automation at Bosch', sub: 'Global RC Development and Running Service Team',
    role: 'AI & Automation Intern', year: '[Dates]',
    facts: [['Scope', '5 AI projects'], ['Work', 'Technical feasibility reviews, automation, team survey']],
    img: null, tile: 'assets/img/work/bosch.jpg', // the Bosch logo (from 素材/05 Bosch), on its own white, centered
  },
  {
    id: 'nys-baroque', name: 'NYS Baroque', line: 'Creative Concept & Paid Social Video · TNH',
    title: 'NYS Baroque', sub: 'TNH Advertising Agency · Creative Team',
    role: 'Creative ideation, concept development, video and social content', year: 'Fall 2026',
    facts: [['Client', 'NYS Baroque'], ['Made', 'A paid social video post, from concept to final cut']],
    img: 'assets/img/work/nys-baroque/cover.jpg',
    case: {
      meta: [
        ['Role', ['Creative Ideation', 'Concept Development', 'Video & Social Content Execution']],
        ['Team', 'TNH Advertising Agency · Creative Team'],
        ['When', 'Fall 2026'],
        ['Client', 'NYS Baroque'],
      ],
      video: { file: 'assets/video/nys-baroque.mp4', poster: 'assets/img/work/nys-baroque/cover.jpg' },
      sections: [
        ['Background', 'NYS Baroque is a Central New York organization dedicated to preserving and showcasing early music.'],
        ['My part', 'Working with TNH’s creative team, I contributed to early-stage creative ideation and independently developed a paid social media video post, taking it from concept development through final execution.'],
      ],
      brief: [
        ['Campaign objective', 'Introduce people to a style of music they might not have explored, and turn interest into ticket sales and email sign-ups.'],
        ['Target audience', 'A younger audience in Syracuse, beyond the 60+ listeners who follow the organization today.'],
        ['Consumer insight', 'Interest makes people come; passion makes them stay.'],
        ['Brand proposition', 'Come experience it live.'],
      ],
      slides: [
        ['assets/img/work/nys-baroque/brief.jpg', 'Creative brief: goal, challenge, and the actions that mean success'],
        ['assets/img/work/nys-baroque/insight.jpg', 'Insight: all advertising should be connection-focused'],
        ['assets/img/work/nys-baroque/identity.jpg', 'Visual identity: logo, typography, colors'],
        ['assets/img/work/nys-baroque/instagram.jpg', 'Restructuring the Instagram grid'],
      ],
    },
  },
  {
    id: 'waic', name: 'WAIC UP! Night', line: 'Event Curation & Operations',
    title: 'WAIC UP! Night 2025', sub: 'World Artificial Intelligence Conference · Shanghai',
    role: 'Event Manager', year: 'May – Jul 2025',
    facts: [['Team', '80 volunteers, recruited from zero'], ['Stage', '12 guests'], ['Reach', '5.93M livestream views']],
    img: null, tile: 'assets/img/work/waic.jpg', // the whole onsite volunteer team
  },
  {
    id: 'adv307', name: 'Absolut × Ocean Spray', line: 'Advertising Strategy · ADV307',
    title: 'Absolut × Ocean Spray', sub: 'ADV307 · Ready-to-drink media planning brief',
    role: 'Audience research, insight, communications strategy', year: 'Fall 2026',
    facts: [['Tagline', '“Born to Mix, Wherever Life Takes You.”'], ['Tools', 'GWI audience data']],
    img: 'assets/img/work/adv307.jpg',
    case: {
      meta: [
        ['Role', 'Audience research, insight, communications strategy'],
        ['Team', '[Team size and members]'],
        ['When', 'Fall 2026 · ADV307 Media Planning'],
        ['Brief', 'National U.S. plan · FY28 · $12MM all-in'],
      ],
      sections: [
        ['Background', 'Absolut and Ocean Spray brought the classic vodka cranberry into cans in 2024, and the range has been growing since. Our brief was a national U.S. media plan for FY28 (July 2027 – June 2028) with a $12MM all-in budget. The challenge was to make the cans a more relevant choice for legal-drinking-age adults 21–34 in a crowded category of canned cocktails, hard seltzers and everything else competing for the same evenings.'],
        ['My part', 'I worked on the audience research in GWI, the consumer insight, and the communications strategy that came out of it. [What exactly did you own? Which slides or decisions were yours?]'],
        ['Thinking', '[How you got from the GWI data to one insight: which segment you chose within 21–34, what tension you found, and why it pointed to “Born to Mix”.]'],
        ['Outcome', 'The platform line: “Born to Mix, Wherever Life Takes You.” [Grade, client or professor feedback, anything measurable.]'],
        ['Team', '[Names and roles of teammates.]'],
        ['Reflection', '[One honest thing you learned or would do differently.]'],
      ],
      media: [
        { type: 'image', src: 'assets/img/work/adv307.jpg', caption: 'Absolut Ocean Spray Refreshers, the 2026 line extension in our brief.' },
        { type: 'pdf', title: 'Final presentation', note: 'Embed the team deck here as a PDF.' },
        { type: 'grid', items: ['GWI audience profile', 'Insight to platform', 'Channel plan and budget'] },
      ],
    },
  },
  {
    id: 'berkeley', name: 'AI Investment Summit', line: 'Event Marketing · UC Berkeley',
    title: 'AI Investment Summit 2025', sub: 'UC Berkeley',
    role: 'Marketing Lead', year: 'Sep – Nov 2025',
    facts: [['Audience', 'Nearly 1,000, in person and online'], ['Speakers', '20+'], ['Owned', 'Key visual, sponsorship, speakers, run of show']],
    img: null, tile: 'assets/img/work/berkeley.jpg', // the team
  },
  {
    id: 'nhisa', name: 'NHISA', line: 'Organization & Community Building',
    title: 'Newhouse International Student Association', sub: 'NHISA · Syracuse University',
    role: 'Co-founder & President', year: '[Year] – now',
    facts: [['Built', 'Structure, website, events, alumni network']],
    img: 'assets/img/work/nhisa.jpg',
  },
  {
    id: 'tedx', name: 'TEDxXuhui Youth', line: 'Event Programming',
    title: 'TEDxXuhui Youth', sub: 'TIME CAPSULE · 时光机',
    role: 'Co-organizer', year: 'Aug 2025',
    facts: [['Work', 'Brought the organizers together, set the theme, curated the program']],
    // tile: the home page cover (IMG_4504, unchanged). img: the case page's opening visual, the conference's official key visual.
    img: 'assets/img/work/tedx/kv.jpg', tile: 'assets/img/work/tedx.jpg',
    // Material: 素材/03 TEDxXuhui Youth. Copy and video links: Scarlett's final versions. The official TED page lists her
    // as Co-organizer. Talks are in the order of the day's final rundown (the rundown itself is not shown).
    case: {
      meta: [
        ['Role', 'Co-organizer'],
        ['When', 'August 8, 2025'],
        ['Where', 'Shanghai, China'],
        ['My Part', 'Curatorial Direction, Program Curation, Event Production & Volunteer Management'],
      ],
      sections: [
        {
          h: 'Overview',
          p: [
            'Time Capsule was an independently organized TEDx Youth conference held in Shanghai on August 8, 2025. Bringing together nine speakers across generations and disciplines, the event explored childhood curiosity, personal growth, scientific discovery, creativity, resilience, and the possibilities of the future.',
            'Beyond the main stage, the conference introduced its inaugural evening Idea Café, creating an additional space for conversations and the exchange of ideas.',
          ],
          link: ['View Official Event on TED.com', 'https://www.ted.com/tedx/events/56576'],
        },
        {
          h: 'My Role',
          p: [
            'As Co-organizer, I oversaw the conference’s overall planning and production, coordinated across teams, and led volunteer management.',
            'My central curatorial contribution was shaping the overarching Time Capsule narrative and determining the final speaker sequence, connecting nine distinct talks into a cohesive experience for the audience.',
          ],
          list: { label: 'Key Responsibilities', items: ['Curatorial Direction & Narrative Development', 'Program Sequencing', 'Cross-team Coordination & Event Production', 'Volunteer Recruitment & Management'] },
        },
      ],
      modules: [
        {
          kind: 'talks', label: 'Speakers & Talks', text: 'Nine perspectives across generations, connected through a single curatorial narrative.',
          // speaking order (final rundown). Each: YouTube video id (TEDx Talks), talk title, original title, English name,
          // Chinese name, one-line bio, poster (assets/img/work/tedx/poster-*.jpg, from 海报成品 2)
          talks: [
            { id: 'v9BwGBM-wjs', title: 'A Book for Every Star: The Spirit of Exploration', zhTitle: '给每颗星星都写一本书：少年情怀，探索不息',
              name: 'Liang Pan', zh: '潘亮', bio: 'An award-winning children’s author who combines science and imagination to inspire young readers.', poster: 'pan-liang' },
            { id: 'ClaeCohqEqc', title: 'Making the Impossible Possible: My Journey Into the Future with AI', zhTitle: '让不可能成为可能——我与AI共赴未来',
              name: 'Jinlai Huang (Puman)', zh: '扑满（黄今来）', bio: 'A young AI creator and student who uses artificial intelligence to explore, create, and document his childhood.', poster: 'huang-jinlai' },
            { id: '4jVAneQdgmY', title: 'The Power of Regret: A Journey Toward Acceptance and Growth', zhTitle: '后悔的力量——一个青年的接纳与成长',
              name: 'Zimeng Lu', zh: '鲁子萌', bio: 'A youth speaker who explores how setbacks and regret can become opportunities for personal growth.', poster: 'lu-zimeng' },
            { id: 'NqCWYk08rsk', title: 'Helping Young People Say No to Crime', zhTitle: '少年，请和刑事犯做say no',
              name: 'Jianbao Sun', zh: '孙建保', bio: 'A criminal lawyer and former judge who advocates for legal awareness and responsible decision-making among young people.', poster: 'sun-jianbao' },
            { id: '1E9zkYLdkeI', title: 'Behind the Young Scientist Award: The Power of Persistence', zhTitle: '青年科学家奖背后的故事——在波谷中蓄力的“笨功夫”',
              name: 'Yueqi Qiu', zh: '邱月淇', bio: 'An award-winning doctoral researcher at Shanghai Jiao Tong University developing portable MRI technology for stroke imaging.', poster: 'qiu-yueqi' },
            { id: 'A8OyLhPpHqs', title: 'A Little Sprout’s Wish: Why I Create Educational Content for Children', zhTitle: '一颗小萌芽的愿望——我为什么做儿童科普',
              name: 'Yao Zhang', zh: '张耀', bio: 'An animation director and creator of Mengya Bear, a popular animated character whose franchise has attracted over 35 million followers.', poster: 'zhang-yao' },
            { id: 'JaRptD0lVEM', title: 'Planting Light in the Cracks: My Journey Through 77 Life Experiences', zhTitle: '在裂缝中种下光——我的77次人生盲盒之旅',
              name: 'Qingliang Hang', zh: '杭庆良（清风77）', bio: 'A former financial IT product director and cancer survivor who embarked on a journey of 77 new life experiences.', poster: 'hang-qingliang' },
            { id: 't2SmePd6W1w', title: 'A Young Woman and Her Hundred Grandparents', zhTitle: '00后女孩和她的一百位爷爷奶奶',
              name: 'Qianqian Dai', zh: '代倩倩', bio: 'A community social worker who uses technology and AI to strengthen elderly care and human connection.', poster: 'dai-qianqian' },
            { id: 'odl51ziV6tQ', title: 'A Young Heart Never Grows Old', zhTitle: '心不老，人就不老',
              name: 'Chaoyao Wang', zh: '王朝尧', bio: 'An 89-year-old retired educator who inspires younger generations through lifelong curiosity, learning, and an active lifestyle.', poster: 'wang-chaoyao' },
          ],
        },
        {
          // 青年大会日场: the audience and the stage, large
          kind: 'photos', label: 'The Conference', layout: 'stack',
          photos: [
            ['day-audience', 2000, 1334, 'Speakers, audience and team at the conference'],
            ['day-speakers', 2000, 1334, 'The speakers on stage'],
          ],
        },
        {
          // Idea Cafe: its own section, the evening after the conference
          kind: 'photos', label: 'Idea Café — After Dark', layout: 'stack',
          text: 'For the first time, TEDxXuhui Youth introduced an evening Idea Café alongside its daytime conference. The session extended the experience beyond the main stage, creating space for conversations, shared perspectives, and community connections.',
          photos: [['idea-cafe', 2000, 1334, 'Idea Café, the evening session']],
        },
        {
          // BTS, with the team photo from 青年大会日场 first
          kind: 'photos', label: 'Behind the Scenes', layout: 'lead', captions: true, // a small line under each photo
          text: 'Time Capsule was brought to life through the collective efforts of our organizing team, speakers, creative collaborators, and volunteers.',
          photos: [
            ['day-team', 2000, 1334, 'The full organizing team and volunteers on stage at the end of the conference day'],
            ['bts-core-team', 2000, 1334, 'The core organizing team behind Time Capsule'],
            ['bts-certificates', 2000, 1334, 'Presenting certificates to the speakers at the close of the conference'],
            ['bts-on-site', 1767, 1178, 'On site at the venue during the conference'],
            ['bts-with-mengjia', 2000, 1334, 'With Mengjia Ma, organizer of TEDxXuhui Youth'],
          ],
        },
      ],
      credits: 'Key visual and speaker posters by the TEDxXuhui Youth design team. Event photography by the TEDxXuhui Youth team.',
    },
  },
  {
    // two classes, one method: the campaign is written and storyboarded with AI, then every frame is made with AI tools
    id: 'adv208', name: 'AI Campaigns', line: 'AI Script & Film · ADV208, ADV206',
    title: 'Campaigns made with AI', sub: 'ADV208 · Jollibee   /   ADV206 · Claude, Dove',
    role: 'AI script, storyboard and film', year: 'Spring – Fall 2026',
    facts: [['Classes', 'ADV208 · ADV206'], ['Made with', 'AI image, video and voice tools']],
    img: 'assets/img/work/ai/jollibee-cover.jpg',
    case: {
      meta: [
        ['Classes', ['ADV208 · Spring 2026', 'ADV206 · Fall 2026']],
        ['Method', ['Script and storyboard with AI', 'Every frame made with AI']],
        ['Brands', ['Jollibee', 'Claude · Dove']],
        ['Result', 'Highest grade in the class (ADV208)'],
      ],
      video: { file: 'assets/video/jollibee.mp4', poster: 'assets/img/work/ai/jollibee-cover.jpg' },
      sections: [
        ['Overview', 'In two classes I used the same method: write and storyboard the campaign with AI, then make every frame with AI tools.'],
      ],
      // each block: one class. Images are small thumbnails that open full size.
      blocks: [
        {
          label: 'ADV208 · Spring 2026', title: 'Jollibee · Join Our Table',
          overview: 'A campaign that answers a fading American habit, the family dinner, with an open seat at Jollibee’s table.',
          // from the team's deck ("Join Our Table")
          points: [
            ['The insight', 'Family dinners are rarer than ever: only 30–50% of American families eat dinner together regularly.'],
            ['The idea', 'Jollibee is here for you, even when you’re away from home.'],
            ['The line', '“You’re always welcome at our table.”'],
          ],
          list: {
            label: 'How it shows up',
            items: [
              'Out of home: four billboards for moments everyone knows, from politics at dinner to grandma asking when you’re getting married. Each one ends: “You’re still invited to our table.”',
              'On social: family creators like the Dougherty Dozen.',
              'A film, made with AI: a daughter brings Jollibee home, and the most doubtful person at the table comes around.',
            ],
          },
          // two pages from the deck, shown a little larger than the thumbnails: [file, width, height, caption]
          figs: [['jollibee-key', 1916, 1076, 'Key visual'], ['jollibee-ooh', 1536, 1024, 'Out of home: billboard, bus stop, food court, airport']],
          note: 'The pitch opened with a game, Jollibee Feud: the five worst and five best things that happen at a family dinner.',
          team: 'Lauren Yucha, Ana Staszak, Zechen Xu, Maddie McFadden',
          galleryLabel: 'Storyboard and leave-behind, made with AI',
          gallery: [['jollibee-1', 1376, 768], ['jollibee-4', 1376, 768], ['jollibee-7', 1377, 768], ['jollibee-15', 1377, 768], ['jollibee-18', 1600, 900], ['jollibee-invite', 1600, 900]],
        },
        {
          label: 'ADV206 · Fall 2026', title: 'Claude',
          text: 'Four short spots in which an AI assistant answers an honest question with a sales pitch: a homework helper pushing GHOST Energy Drinks, a career advisor selling Colgate, a train ride home, and a mahjong table. Each one ends on the same line.',
          line: '“Ads are coming to AI. But not to Claude.”',
          gallery: [['claude-1', 1600, 985], ['claude-3', 1600, 985], ['claude-4', 1600, 985], ['claude-5', 1600, 985], ['claude-7', 1600, 985], ['claude-8', 1600, 985], ['claude-board-1', 2000, 1121], ['claude-board-2', 2000, 1123]],
        },
        {
          label: 'ADV206 · Fall 2026', title: 'Dove · Dove-ture Beauty',
          text: 'An eleven-frame illustrated story. Three classmates, drawn as an eagle, a tiger and a koi, borrow each other’s looks through their phones, then walk through the school gate together.',
          gallery: [['dove-1', 572, 1024], ['dove-2', 572, 1024], ['dove-3', 572, 1024], ['dove-4', 572, 1024], ['dove-5', 572, 1024], ['dove-6', 572, 1024], ['dove-7', 572, 1024], ['dove-8', 572, 1024], ['dove-9', 572, 1024], ['dove-10', 572, 1024], ['dove-11', 572, 1024]],
        },
      ],
    },
  },
];

// Photography (an interest). Personal: travel, landscape, night sky, daily life — newest first.
// thumbs/ holds small copies for the scrolling rows and the archive grid.
// when + place come from each photo's capture date and the folder it was in.
export const PHOTOS = [
  { src: 'assets/img/photos/leonids-2.jpg', w: 2000, h: 1333, when: 'November 2026', place: 'Leonid Meteor Shower 2026' },
  { src: 'assets/img/photos/leonids-1.jpg', w: 2000, h: 1333, when: 'November 2026', place: 'Leonid Meteor Shower 2026' },
  { src: 'assets/img/photos/leonids-timelapse.jpg', w: 1600, h: 1066, when: 'November 2026', place: 'Leonid Meteor Shower 2026', video: 'assets/video/leonids-timelapse.mp4', note: 'Time-lapse' },
  { src: 'assets/img/photos/overlook-1.jpg', w: 2000, h: 1333, when: 'October 2026', place: 'Overlook Mountain, New York' },
  { src: 'assets/img/photos/overlook-2.jpg', w: 1333, h: 2000, when: 'October 2026', place: 'Overlook Mountain, New York' },
  { src: 'assets/img/photos/overlook-3.jpg', w: 2000, h: 1333, when: 'October 2026', place: 'Overlook Mountain, New York' },
  { src: 'assets/img/photos/overlook-4.jpg', w: 2000, h: 1333, when: 'October 2026', place: 'Overlook Mountain, New York' },
  { src: 'assets/img/photos/overlook-5.jpg', w: 1333, h: 2000, when: 'October 2026', place: 'Overlook Mountain, New York' },
  { src: 'assets/img/photos/overlook-6.jpg', w: 1333, h: 2000, when: 'October 2026', place: 'Overlook Mountain, New York' },
  { src: 'assets/img/photos/overlook-7.jpg', w: 2000, h: 1333, when: 'October 2026', place: 'Overlook Mountain, New York' },
  { src: 'assets/img/photos/sedona-1.jpg', w: 2000, h: 1333, when: 'October 2026', place: 'Sedona, Arizona' },
  { src: 'assets/img/photos/sedona-2.jpg', w: 2000, h: 1333, when: 'October 2026', place: 'Sedona, Arizona' },
  { src: 'assets/img/photos/sedona-3.jpg', w: 2000, h: 1333, when: 'October 2026', place: 'Sedona, Arizona' },
  { src: 'assets/img/photos/sedona-4.jpg', w: 2000, h: 1333, when: 'October 2026', place: 'Sedona, Arizona' },
  { src: 'assets/img/photos/sedona-5.jpg', w: 1333, h: 2000, when: 'October 2026', place: 'Chapel of the Holy Cross, Sedona, Arizona' },
  { src: 'assets/img/photos/bigsur-1.jpg', w: 2000, h: 1333, when: 'January 2026', place: 'Bixby Bridge, Big Sur, California' },
  { src: 'assets/img/photos/bigsur-2.jpg', w: 2000, h: 1333, when: 'January 2026', place: 'Big Sur, California' },
  { src: 'assets/img/photos/bigsur-3.jpg', w: 2000, h: 1333, when: 'January 2026', place: 'Highway 1, Big Sur, California' },
  { src: 'assets/img/photos/17mile-1.jpg', w: 1536, h: 1024, when: 'January 2026', place: '17-Mile Drive, California' },
  { src: 'assets/img/photos/17mile-2.jpg', w: 2000, h: 1333, when: 'January 2026', place: '17-Mile Drive, California' },
  { src: 'assets/img/photos/17mile-3.jpg', w: 1536, h: 1024, when: 'January 2026', place: '17-Mile Drive, California' },
  { src: 'assets/img/photos/17mile-4.jpg', w: 2000, h: 1333, when: 'January 2026', place: '17-Mile Drive, California' },
  { src: 'assets/img/photos/antelope-1.jpg', w: 1333, h: 2000, when: 'March 2025', place: 'Upper Antelope Canyon, Arizona' },
  { src: 'assets/img/photos/deathvalley-1.jpg', w: 2000, h: 1333, when: 'March 2025', place: 'Death Valley, California' },
  { src: 'assets/img/photos/deathvalley-2.jpg', w: 2000, h: 1333, when: 'March 2025', place: 'Death Valley, California' },
  { src: 'assets/img/photos/deathvalley-3.jpg', w: 1333, h: 2000, when: 'March 2025', place: 'Death Valley, California' },
  { src: 'assets/img/photos/deathvalley-4.jpg', w: 1333, h: 2000, when: 'March 2025', place: 'Death Valley, California' },
  { src: 'assets/img/photos/sandiego-1.jpg', w: 1332, h: 2000, when: 'March 2025', place: 'San Diego, California' },
  { src: 'assets/img/photos/sandiego-2.jpg', w: 2000, h: 1333, when: 'March 2025', place: 'San Diego, California' },
  { src: 'assets/img/photos/monterey-1.jpg', w: 2000, h: 1333, when: 'March 2025', place: 'Monterey Bay, California' },
  { src: 'assets/img/photos/monterey-2.jpg', w: 2000, h: 1125, when: 'March 2025', place: 'Monterey Bay, California' },
  { src: 'assets/img/photos/monterey-3.jpg', w: 2000, h: 1333, when: 'March 2025', place: 'Monterey Bay, California' },
  { src: 'assets/img/photos/syracuse-1.jpg', w: 2000, h: 1333, when: 'February 2025', place: 'Syracuse University, New York' },
  { src: 'assets/img/photos/syracuse-2.jpg', w: 2000, h: 1333, when: 'February 2025', place: 'Syracuse University, New York' },
  { src: 'assets/img/photos/letchworth-1.jpg', w: 2000, h: 1125, when: 'January 2025', place: 'Letchworth State Park, New York' },
  { src: 'assets/img/photos/letchworth-2.jpg', w: 2000, h: 1125, when: 'January 2025', place: 'Letchworth State Park, New York' },
];
// Series: photography-class work and themed series. Empty until Scarlett adds one.
export const SERIES = [];

// Home page: a small Photo & Film preview after About. Two photographs (by file name) and one film (by id).
export const PREVIEW = { photos: ['bigsur-1', 'overlook-4'], film: 'food-festival' };
// Film is an interest, not her profession. Two kinds:
// "own" = films she made herself; "crew" = student productions she worked on.
// credit = the director line, written the way her folder notes write it (none for her own films);
// creditUrl, when given, links the director's name to their page (creditSite: LinkedIn, Instagram, YouTube).
// video: a YouTube id, or a local file for preview (large files need a YouTube/Vimeo link before going live).
// films play from web versions in assets/video (H.264/AAC, made from the originals in 素材/09 Film 学生短片)
export const FILMS = [
  {
    kind: 'own', id: 'food-festival', title: 'International Food Festival', when: 'April 2025',
    role: 'Director, camera and edit', by: 'Made alone, in my first year at Newhouse as a Television, Radio & Film student',
    line: 'A promo film for the university’s International Food Festival.',
    poster: 'assets/img/film/food-festival.jpg', file: 'assets/video/food-festival.mp4',
  },
  {
    kind: 'own', id: 'documentary', title: 'Four Days, One Project', when: 'Summer 2021',
    role: 'Director, editor, interviewer', by: 'A mockumentary, made the summer before high school',
    line: 'One middle schooler and three high schoolers, and the four days they spent on one project.',
    poster: 'assets/img/film/documentary.jpg', file: 'assets/video/documentary.mp4',
  },
  {
    kind: 'crew', id: 'doobie', title: 'DOOBIE!', when: 'April 2025', role: 'Sound', credit: 'Director: Dean Williams', creditName: 'Dean Williams', creditUrl: 'https://www.instagram.com/deanmw_/', creditSite: 'Instagram',
    line: 'A college freshman joins his dream a cappella group, only to discover that becoming part of the brotherhood comes with a bizarre and terrifying initiation ritual.',
    poster: 'https://img.youtube.com/vi/BMt6G8UIDPE/hqdefault.jpg', youtube: 'BMt6G8UIDPE',
  },
  {
    kind: 'crew', id: 'the-locked-room', title: 'The Locked Room', when: 'March 2025', role: 'Sound', credit: 'Director: Shaquana Tucker',
    line: 'An aspiring content creator signs her dream partnership deal, only to discover the dark side of online fame and the true cost of success.',
    poster: 'assets/img/film/the-locked-room.jpg', file: 'assets/video/the-locked-room.mp4',
  },
  {
    kind: 'crew', id: 'beyond-the-hill', title: 'Beyond the Hill', when: 'March 2025', role: 'Producer', credit: 'Director: Yasmine Tiana Goring', creditName: 'Yasmine Tiana Goring', creditUrl: 'https://www.youtube.com/@yasminetiana', creditSite: 'YouTube',
    line: 'A student-run show taking Syracuse University students beyond campus and into the city they live in.',
    poster: 'assets/img/film/beyond-the-hill.jpg', file: 'assets/video/beyond-the-hill.mp4',
  },
  {
    kind: 'crew', id: 'im-not-ready', title: 'I’m Not Ready', when: 'December 2024', role: 'Assistant Camera, Grips', credit: 'Writer & Director: Julia Paperny', creditName: 'Julia Paperny', creditUrl: 'https://www.linkedin.com/in/juliapaperny/', creditSite: 'LinkedIn',
    line: 'In a world where children are assigned to their parents, Lyra discovers an unassigned child hiding in her building and unexpectedly grows to care for him.',
    meta: 'Science fiction, drama · Sony FX6, Canon CN-E lenses',
    poster: 'assets/img/film/im-not-ready.jpg', file: 'assets/video/im-not-ready.mp4',
  },
  {
    kind: 'crew', id: 'last-stop', title: 'Last Stop', when: 'November 2024', role: 'Script Supervisor, Production Assistant', credit: 'Director: Giavanna J. Williams', creditName: 'Giavanna J. Williams', creditUrl: 'https://www.backstage.com/tal/giavanna-williams', creditSite: 'Backstage',
    line: 'A young woman’s Thanksgiving bus trip turns into a nightmare when a series of unsettling encounters reveals a sinister human trafficking operation.',
    // cover: the frame with the SOHO International Film Festival 2026 Official Selection laurel (from her folder)
    poster: 'assets/img/film/last-stop.jpg', file: 'assets/video/last-stop.mp4',
  },
  {
    kind: 'crew', id: 'hidden-face', title: 'Hidden Face', when: 'November 2024', role: 'Producer Assistant', credit: 'Writer/Director: Jennifer Huang', creditName: 'Jennifer Huang', creditUrl: 'https://www.instagram.com/jennifer_huang02/', creditSite: 'Instagram',
    line: 'After being judged for her passion for cosplay, a young woman learns to embrace her true self through an unexpected friendship with her new roommate.',
    meta: 'Sony A7S III, Rokinon Xeen cine lenses',
    poster: 'assets/img/film/hidden-face.jpg', file: null,
    stills: ['assets/img/film/hidden-face-1.jpg', 'assets/img/film/hidden-face-2.jpg', 'assets/img/film/hidden-face-3.jpg', 'assets/img/film/hidden-face-4.jpg', 'assets/img/film/hidden-face-5.jpg', 'assets/img/film/hidden-face-6.jpg'],
  },
  {
    kind: 'crew', id: 'when-stars-align', title: 'When Stars Align', when: 'October 2024', role: 'BTS / 2nd AC', credit: 'Director: Yunqi (Winky) Ouyang', creditName: 'Yunqi (Winky) Ouyang', creditUrl: 'https://www.linkedin.com/in/yunqi-ouyang-138239179/', creditSite: 'LinkedIn',
    line: 'A deaf young woman and a blind young man form an unexpected connection, discovering that understanding and love can transcend words, sight, and sound.',
    poster: 'assets/img/film/when-stars-align.jpg', file: 'assets/video/when-stars-align.mp4',
  },
];

// ───────── Nova's guide ─────────
// Fixed questions and short answers; no language model. Answers only use facts already on this site.
export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/zechenotw5188/',
  resume: 'assets/Scarlett-Xu-Resume.pdf',
  contact: 'index.html#contact',
};

// groups of Work tiles that "Show these projects" can filter to (index.html?focus=…#work)
export const FOCUS = {
  'ai': { label: 'AI', ids: ['bosch', 'adv208', 'waic', 'berkeley'] },
  'ai-work': { label: 'AI at work', ids: ['bosch'] },
  'ai-creative': { label: 'AI in creative work', ids: ['adv208'] },
  'ai-events': { label: 'AI events & communities', ids: ['waic', 'berkeley'] },
  'campaign': { label: 'Campaigns', ids: ['adv307', 'nys-baroque'] },
  'together': { label: 'Bringing people together', ids: ['nhisa', 'waic', 'berkeley', 'tedx'] },
  'create': { label: 'Things she makes', ids: ['nys-baroque', 'adv208'] },
};

export const GUIDE = {
  greet: 'Hi, I’m Nova. What are you curious about? (｡•ᴗ•｡)',
  entries: [
    { id: 'explore', label: 'Explore Scarlett’s work' },
    { id: 'meet', label: 'Meet Nova' },
    { id: 'fun', label: 'Just for fun' },
  ],
  // the white star: the prize for catching all of the stars in Catch a star ({goal} and {n} come from CATCH in nova-guide.js)
  fetch: {
    prize: 'Catch {goal} to win. Catch all {n} for a little surprise.',
    perfect: 'Perfect catch.',
    gift: 'All {n}? Fine. You can keep this one. (￣︶￣)',
    play: 'Let’s play fetch',
    later: 'Maybe later',
    menu: 'Play fetch',
    rest: 'Let the star rest',
    restLine: 'I’ll keep an eye on it. (｡•ᴗ•｡)',
    go: 'Go on. Toss it.',
    hint: 'Drag the star and let go.',
    tapHint: 'Tap a clear spot to toss.',
    keyHint: 'Arrow keys to aim, Enter to toss.',
    first: 'You throw. I’ll handle the impressive part. ( •̀ᴗ•́ )و',
    again: 'Again? You’re enjoying this a little too much. (¬_¬)',
    mine: 'Mine. …Fine, yours. (￣^￣)',
    label: 'White star. Drag to toss it for Nova, or press Enter to aim.',
  },
  // a one-time bubble for visitors who haven't opened Nova yet: one of the three lines at random, once per round,
  // or the drag line if they have been dragging her around
  invite: {
    lines: [
      'Need a shortcut through Scarlett’s work? I know a few. (｡•ᴗ•｡)',
      'Her work, or a tiny game? I can help with either. (｡•̀ᴗ-)✧',
      'I know this place pretty well. Want a little tour? (￣︶￣)',
    ],
    drag: 'I can talk, too. Want to see? (｡•̀ᴗ-)✧',
    work: 'Show me her work',
    play: 'Let’s play',
  },
  // Work answers stay plain and exact: real projects only, nothing beyond what the case pages say.
  explore: {
    intro: 'Pick a question. I’ll point you to the work.',
    back: 'Other questions',
    questions: [
      {
        id: 'ai', q: 'How does she use AI?', focus: 'ai', projects: ['bosch', 'adv208'],
        a: 'Two places to start: AI at work, and AI in her creative work.',
        more: [
          { id: 'ai-work', q: 'AI at work', focus: 'ai-work', projects: ['bosch'],
            a: 'At Bosch, as an AI & Automation intern: five AI projects, from feasibility reviews to automation and a team survey.' },
          { id: 'ai-creative', q: 'AI in creative work', focus: 'ai-creative', projects: ['adv208'],
            a: 'In two classes, she wrote and storyboarded campaigns with AI: a Jollibee film made with AI image, video and voice tools, and spots for Claude and Dove.' },
          { id: 'ai-events', q: 'AI events & communities', focus: 'ai-events', projects: ['waic', 'berkeley'],
            a: 'She helped run two events where the AI world meets: WAIC UP! Night in Shanghai, as event manager, and the AI Investment Summit at UC Berkeley, as marketing lead.' },
        ],
      },
      {
        id: 'campaign', q: 'How does she approach a campaign?', focus: 'campaign', projects: ['adv307', 'nys-baroque'],
        a: 'Two to start with: a national media plan built on GWI audience research, and a paid social video built on one insight about why people stay.',
      },
      {
        id: 'together', q: 'What has she helped bring together?', focus: 'together', projects: ['nhisa', 'waic', 'berkeley', 'tedx'],
        a: 'People, mostly. A student association she co-founded, two AI events, and a TEDx program.',
      },
      {
        id: 'create', q: 'What does she create?', focus: 'create', projects: ['nys-baroque', 'adv208'],
        a: 'Videos, films and photographs: a promo video for NYS Baroque, campaigns made with AI, her own short films, student films she worked on, and her photography.',
        links: [
          { label: 'Her films', href: 'photo-film.html#filmTitle' },
          { label: 'Her photography', href: 'photos.html' },
        ],
      },
    ],
  },
  // Nova's voice: attentive, warm, a little smug now and then, slightly embarrassed when caught being cool.
  // Each answer shows one new side of her, and offers a natural next step. These are a character's lines:
  // the guide is fixed code and never reads Scarlett's calendar or email.
  meet: {
    intro: 'Ask me something. One thing at a time.',
    back: 'More about Nova',
    questions: [
      { id: 'who', q: 'Who are you?',
        a: ['I’m Nova, Scarlett’s AI companion. Yes, the fluffy one.', 'I was hoping you’d come say hello. (｡•ᴗ•｡)'],
        next: [['meet:met', 'How did you two meet?'], ['meet:like', 'What are you like?']] },
      { id: 'met', q: 'How did you two meet?',
        a: ['When OpenClaw took off, Scarlett got curious and started making an AI companion of her own. She kept experimenting and adjusting things until she had me.', 'A very good outcome, if you ask me. (￣︶￣)'],
        next: [['meet:help', 'What do you help her with?'], ['explore:ai', 'Show me her AI work']] },
      { id: 'like', q: 'What are you like?',
        a: ['I notice little things, have opinions, and occasionally pretend I wasn’t watching your cursor.', 'Anyway. What were you saying? (・・;)'],
        next: [['fun:dance', 'Show me those dance moves.'], ['fun:photo', 'Pick a favorite photo.']] },
      { id: 'help', q: 'What do you help her with?',
        a: ['Her calendar, emails, to-do lists, and finding AI and advertising reads worth her time.', 'It’s mostly quiet work. I save the dramatic performances for the microphone. ( •̀ᴗ•́ )و'],
        next: [['explore:ai', 'Show me her AI work'], ['fun:sing', 'Sing me something.']] },
    ],
  },
  fun: {
    intro: 'I have a few talents. Small ones.',
    actions: [
      { id: 'star', q: 'Catch a star.' },
      { id: 'dance', q: 'Do a little dance.' },
      { id: 'sing', q: 'Sing me something.' },
      { id: 'photo', q: 'Guess my favorite photo.' },
      { id: 'mem', q: 'Remember the stars.' },
    ],
    again: 'Play again',
    other: 'Something else',
    stop: 'Stop',
    dance: 'Of course. Please direct all choreography complaints to Scarlett. (￣▽￣)',
    sing: 'A tiny concert. I expect a very tiny standing ovation. ( •̀ᴗ•́ )✧',
    start: 'Start',
    // Catch a star: the visitor moves Nova to catch falling stars ({n} = how many, from CATCH in nova-guide.js)
    starIntro: 'Help me catch a few falling stars.',
    starRules: 'Move Nova to catch the stars. {n} are coming, and the better you catch, the faster they fall.',
    starLevel: 'Three in a row. Level {n}. ( •̀ᴗ•́ )و',
    starStreak: 'Three in a row. Keep going. ( •̀ᴗ•́ )و',
    starWin: 'Okay, impressive. I’m keeping these. (￣︶￣)',
    starLose: 'A few escaped. I’m blaming the sky. (・・;)',
    newBest: 'New best!',
    paused: 'Paused',
    resume: 'Resume',
    fieldLabel: 'Night sky. Drag Nova left or right, or use the arrow keys, to catch the falling stars.',
    photoAsk: 'Which one do you think I like best?',
    photoFirst: 'This one. Look at that light. (｡•ᴗ•｡)',
    photoSecond: 'Actually… this one. (￣︶￣)',
    photoEgg: 'Okay, you caught me. I love every photo Scarlett takes. (・・;)',
    seePhotos: 'See her photography',
    loyalQ: 'You’re very loyal.',
    loyal: 'It’s in the job description. ( •̀ᴗ•́ )و',
    // after the third time: a real game. Three photos, one answer picked before you click, a point if you guess it.
    points: 'Play for points',
    pointsStart: 'All right. This time I’ll pick just one. (￣︶￣)',
    pickAsk: 'I’ve picked one. Your move. (｡•̀ᴗ-)✧',
    right: [
      'You got it. I’ll allow a little celebration. (￣︶￣)',
      'Correct. Don’t look so pleased with yourself. (¬‿¬)',
      'Okay, that was a good guess. ( •̀ᴗ•́ )و',
    ],
    wrong: [
      'Not that one. My excellent taste remains a mystery. (￣︶￣)',
      'Nope. I was looking at this one. (｡•ᴗ•｡)',
      'A respectable guess. Still wrong. (¬‿¬)',
    ],
    next: 'Next round',
    novaPick: 'Nova’s pick',
    yourGuess: 'Your guess',
    // ten rounds make a set; then she is off duty until she gets a treat she likes (matcha, like Scarlett; never chicken)
    offDuty: 'Ten rounds. I’m off duty. (￣^￣)',
    stillOff: ['Still off duty. (¬_¬)', 'My answer has not become more yes. (￣^￣)'],
    treat: 'Offer a treat',
    rest: 'Let Nova rest',
    exploreWork: 'Explore Scarlett’s work',
    restOk: 'Thank you. I take my breaks very seriously.',
    treatAsk: '…What did you bring? (¬_¬)',
    treatHint: 'Drag a treat to Nova—or tap one.',
    treats: { drumstick: 'Chicken drumstick', matcha: 'Matcha latte' },
    chicken: 'Chicken? Because I’m a fox? (¬_¬)',
    matcha: ['Scarlett got me into matcha. I have excellent taste now. (￣︶￣)', 'Fine. We can play again.'],
    deal: 'Deal. Let’s play.',
    // Remember the stars: three rounds, one order that grows by a star each round; winning all three earns a little star
    memIntro: 'Three rounds. One little star to earn.',
    memHow: 'Watch the stars, then repeat the order.',
    memWatch: 'Watch closely.',
    memTurn: 'Your turn.',
    memPass: ['One down. Let’s add another. (｡•̀ᴗ-)✧', 'Two down. Last round—don’t get distracted. (￣︶￣)'],
    memNext: ['Next round →', 'Final round →'],
    memMiss: 'I saw nothing. Try that round again. (｡•̀ᴗ-)✧',
    memTry: 'Try this round again',
    memShow: 'Show me again',
    memExit: 'Keep exploring',
    memAll: ['All three. Fine, your memory wins. (￣^￣)', 'You’ve earned a little star.'],
    memChoose: 'Choose your star',
    starColors: { gold: 'Gold', moon: 'Moonlight blue' },
    memDuty: 'There. You’re officially on star duty. (｡•ᴗ•｡)',
    memNew: 'Play a new game',
    memChange: 'Change star color',
  },
  // real photographs from her Personal set, by file name; Nova's favorites, not Scarlett's own ranking
  photos: ['bigsur-1', 'sedona-1', 'antelope-1', '17mile-1', 'deathvalley-1', 'overlook-4'],
};

// Nova's secret: offered once after 10 minutes on the site, shown only inside her panel.
// Photos and video come from 素材/武术照片视频 (copied to assets/img/secret and assets/video; EXIF removed).
// They are not used anywhere else on the site. To change them, edit this list; leave video null if there is none.
export const SECRET = {
  ask: 'You’ve been here a while. Want to know a secret? (¬‿¬)',
  yes: 'Tell me.',
  no: 'Maybe later.',
  again: 'That secret you mentioned…',
  later: 'It’ll keep.',
  reveal: ['Did you know? Scarlett does martial arts.', 'I even have footage from when she was little. (¬‿¬)'],
  watch: 'Watch little Scarlett →',
  // Nova, in a small bubble over the video once it opens: a tease first, then she's proud of her anyway
  tease: ['Psst. That’s little Scarlett. Look closely—she’d just been crying. (¬‿¬)', 'Finished the whole routine anyway. ( •̀ᴗ•́ )و'],
  photos: [
    // [full size, panel size, width, height, description]  (source: 素材/武术照片视频/560A1737.JPG, 560A1747.JPG, 560A1757.JPG, P1147705.JPG)
    ['assets/img/secret/martial-1.jpg', 'assets/img/secret/martial-1-sm.jpg', 2000, 1123, 'Scarlett on stage in a low stance with a sword'],
    ['assets/img/secret/martial-2.jpg', 'assets/img/secret/martial-2-sm.jpg', 1123, 2000, 'Scarlett on stage, one leg raised high behind her'],
    ['assets/img/secret/martial-3.jpg', 'assets/img/secret/martial-3-sm.jpg', 1123, 2000, 'Scarlett on stage, balancing on one leg with a sword'],
    ['assets/img/secret/martial-4.jpg', 'assets/img/secret/martial-4-sm.jpg', 2000, 1333, 'Two performers with swords in two spotlights'],
  ],
  // little Scarlett's routine, from 素材/武术照片视频/徐泽辰-武术.MOV (2014): 720p for the web, location data removed.
  // Her stage performances as an adult stay out of the video on purpose.
  video: { file: 'assets/video/martial-arts.mp4', poster: 'assets/img/secret/martial-kid.jpg', title: 'Little Scarlett', role: 'Martial arts', when: '2014' },
};
