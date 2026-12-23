// All site copy and project data live here, so content can change without touching layout code.
// [brackets] = waiting for Scarlett's input.

// Work: one simple grid. Each tile shows a name; pointing at it gathers the dots into a photo.
// line = the one line under the tile. Order: strongest work first.
// tile = a cover for the home page grid only (the case page keeps img, until its content is settled).
// Every case page opens with the same four fields, like a résumé line: Role / When / Where / My Part.
// Pages without a case of their own build them from role, year, where and part.
export const PROJECTS = [
  {
    id: 'bosch', name: 'Bosch', line: 'AI & Automation Internship',
    title: 'AI & Automation at Bosch', sub: 'Bringing AI into everyday finance operations',
    role: 'AI & Automation Intern', year: 'May – August 2026', where: 'GS Accounting, Bosch China · Shanghai',
    part: 'AI Project Coordination, AI Adoption Research, Project Management & Knowledge Governance',
    facts: [['Scope', '5+ AI and automation projects'], ['Work', 'AI program coordination, AI adoption research, knowledge base']],
    img: null, tile: 'assets/img/work/bosch.jpg', // the Bosch logo (from 素材/05 Bosch), on its own white, centered
    // Every Bosch file is internal (marked Internal or "Copyright Robert Bosch GmbH, all rights reserved"), so the page
    // shows no files, screenshots, colleague names, survey results or system details. Claims follow her résumé lines
    // and the documents: she coordinated the programs between business and IT, wrote the ESM Agent design draft,
    // ran the adoption survey and interviews and wrote the report, built the Copilot guide and the Docupedia base.
    // The methods are redrawn in her own words; numbers are rounded.
    case: {
      cover: false,
      meta: [
        ['Role', 'AI & Automation Intern'],
        ['When', 'May – August 2026'],
        ['Where', 'GS Accounting, Bosch China · Shanghai'],
        ['My Part', 'AI Project Coordination, AI Adoption Research, Project Management & Knowledge Governance'],
      ],
      sections: [
        {
          h: 'Overview',
          p: [
            'Bosch’s GS Accounting team in Shanghai runs a large volume of SAP finance work, much of it repetitive and rule-based. I spent the summer as an AI & Automation intern, helping the team bring AI into those everyday processes.',
            'I coordinated more than five AI and automation projects between the finance team and IT, studied how the team actually uses AI, and helped keep the work traceable for whoever picks it up next.',
          ],
        },
      ],
      modules: [
        {
          // three programs: the problem in plain words, her part, the method as a line of steps, and one redrawn figure
          // (desensitized: no system names, codes, people or data)
          kind: 'programs', label: 'AI Programs',
          items: [
            {
              name: 'CDD Automation',
              problem: 'Large numbers of SAP records had to be checked and corrected by hand, one by one.',
              part: 'I worked between the finance team and IT: we captured how people did the work through screen recordings, narrowed the scope, and turned it into requirements for IT to build from.',
              steps: ['Screen recordings', 'Narrowed scope', 'Requirements', 'IT development'],
              // from her CDD Narrow Down document; the business team's own flowchart is not shown
              fig: {
                kind: 'checks',
                checks: [
                  ['Vendor master data', 'Does the vendor exist under the right company code, with the right accounting data?'],
                  ['Inbound output setup', 'Is the delivery type and receiving plant combination already set up?'],
                  ['Create what’s missing', 'If not, maintain the missing setup record.'],
                  ['Vendor–sales link', 'Link the vendor to the sales organization that invoices the end customer.'],
                ],
                note: 'The business team’s end-to-end flow ran to more than thirty steps across three teams. We narrowed the first automation to four checks, each ending in a clear decision: already maintained, move on; missing, create it.',
              },
            },
            {
              name: 'ESM Agent',
              problem: 'Service tickets often arrived missing details, such as a tax code or a confirmation number, and each one had to be routed to the right department.',
              part: 'I wrote the design for the agents that handle, document and analyze tickets, with automation added only once their suggestions prove reliable.',
              steps: ['Technical check', 'Core analysis engine (MVP)', 'Automated execution'],
              // the five-agent ticket journey from her ESM Agent draft; her design covers agents 3 to 5
              fig: {
                kind: 'agents', scope: [3, 4, 5], scopeLabel: 'My design draft',
                agents: [
                  ['Self-service', 'People look for an answer with the agent’s help.'],
                  ['Ticket creation', 'Tickets are created automatically.'],
                  ['Handling', 'Each ticket gets confirmed facts, a possible cause and a suggested action.'],
                  ['Documentation', 'Solved cases become part of the knowledge base.'],
                  ['Analysis', 'Feedback, error codes and KPIs turn into improvements.'],
                ],
                loop: 'What the agents learn flows back into self-service.',
              },
            },
            {
              name: 'PT Testing AI',
              problem: 'Every year, finance users ran SAP regression tests by hand, moving between several systems to finish a single scenario.',
              part: 'I helped coordinate a proposal to automate the most frequent test scenarios and use AI to track coverage and defects.',
              steps: ['Frequent scenarios', 'Automated tests', 'AI coverage tracking'],
              fig: {
                kind: 'shift', fromLabel: 'Today', toLabel: 'Proposed',
                from: ['Several systems open for a single test scenario', 'Manual data entry, checks and status updates', 'Reactive: problems found late'],
                to: ['Automated tests for the most frequent scenarios', 'AI analytics on test coverage and defects', 'Proactive, data-informed quality checks'],
              },
            },
          ],
        },
        {
          // her maturity ladder: the seven levels she defined for the report, without the team's results
          kind: 'ladder', label: 'AI Adoption Research',
          title: 'Where the team stands with AI, and what to do next.',
          text: 'I designed a team-wide survey and eleven one-on-one interviews, then wrote a report for management. At its center is a seven-level maturity ladder I defined, from first awareness to AI-native operations.',
          levels: [
            ['Awareness', 'Knows about AI but has little or no practical use.'],
            ['Basic Use', 'Uses AI for isolated tasks: search, writing, summaries.'],
            ['Active Exploration', 'Combines tools and experiments; quality is still judged by instinct.'],
            ['Trust Calibration', 'Checks outputs against reliable sources, matched to the task’s risk.'],
            ['Process Embedding', 'AI is a fixed step, with stable inputs, checks and human confirmation.'],
            ['Process Redesign', 'Human and AI roles, exceptions and accountability are redesigned end to end.'],
            ['AI-Native Operations', 'Capabilities scale across people and tasks, and keep improving.'],
          ],
        },
        {
          // two figures from the report, as she designed them (internal page references and brand bar cropped off)
          kind: 'photos', layout: 'pairs', captions: true,
          photos: [
            ['report-seven-steps', 1800, 672, 'Prompt with precision: seven steps from a vague task to a finished deliverable'],
            ['report-validation-cycle', 1800, 972, 'Validate before you scale: a loop for testing AI on a real task before it spreads'],
          ],
        },
        {
          // her Copilot guide: the two slides with no screenshots of internal pages (template footer cropped off)
          kind: 'photos', label: 'AI Tools Training', layout: 'pairs', captions: true,
          text: 'I built “AI Tools for Daily Work,” a Copilot guide for the team in English and Chinese, from setup to everyday prompts.',
          photos: [
            ['copilot-choose-tool', 1600, 805, 'How to choose the right AI tool'],
            ['copilot-outlook-prompts', 1600, 805, 'Useful prompts for Outlook Copilot'],
          ],
        },
        {
          kind: 'areas', label: 'Project Management & Knowledge',
          items: [
            ['Project Management', 'Drove meetings and tracked milestones and blockers across the programs.'],
            ['Knowledge Base', 'Built the team’s Docupedia knowledge base so the work could be traced and handed over.'],
          ],
        },
      ],
      credits: 'Diagrams are redrawn and figures cleaned of internal details. Names, data and system specifics are left out.',
    },
  },
  {
    id: 'nys-baroque', name: 'NYS Baroque', line: 'Creative Concept & Paid Social Video · TNH',
    title: 'NYS Baroque', sub: 'Early-music organization · Central New York',
    role: 'Creative ideation, concept development, video and social content', year: 'Fall 2026',
    facts: [['Client', 'NYS Baroque'], ['Made', 'A paid social video post, from concept to final cut']],
    img: 'assets/img/work/nys-baroque/cover.jpg',
    case: {
      meta: [
        // a value with a note: the note sits under it in smaller, dimmer type
        ['Role', { t: 'Creative Team Member', note: 'TNH Advertising Agency' }],
        ['When', 'Fall 2026'],
        ['Where', 'Syracuse, New York'],
        ['My Part', 'Creative Ideation, Concept Development, Video & Social Content Execution'],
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
      // Both awards went to the whole NYS Baroque team; names and wording follow the two certificates.
      awards: {
        label: 'Recognition', title: 'Best Overall Campaign at TNH, Fall 2026',
        text: 'At TNH’s end-of-semester final pitch, before clients, professors and agency members, our NYS Baroque team took home two awards, including the top honor for the campaign as a whole.',
        // the thumb is cropped in on the team; it opens the whole photo. [file, crop width, crop height, caption]
        photo: ['award-team', 2200, 1046, 'The NYS Baroque team with both certificates, TNH final pitch, Fall 2026'],
        // [award, the certificate's words, file, width, height]
        items: [
          ['Best Overall Campaign', 'In recognition of an exceptional campaign from start to finish.', 'award-campaign', 1026, 728],
          ['Best Creative Concepting', 'In recognition of bold, original, and inspired creative ideas.', 'award-concepting', 1402, 944],
        ],
      },
    },
  },
  {
    id: 'waic', name: 'WAIC UP! Night', line: 'Event Curation & Operations',
    title: 'WAIC UP! Night 2025', sub: 'The evening event of WAIC UP!, the conference’s publication',
    // WAIC = World Artificial Intelligence Conference; WAIC UP! is one of its four brands, the conference publication
    full: '[W]orld [A]rtificial [I]ntelligence [C]onference',
    role: 'Event Manager', year: 'May – Jul 2025', where: 'Shanghai, China',
    part: 'Rundown Planning, Materials Management, On-site Operations, Volunteer Management',
    facts: [['Team', '40 on-site volunteers'], ['Stage', '15 speakers'], ['Outside', '8 open spaces']],
    // tile: the home grid keeps the volunteer team. img: the case page opens on the theme wall.
    img: 'assets/img/work/waic/kv-stage.jpg', tile: 'assets/img/work/waic.jpg',
    // Sources: the team's working files (the night's cooperation proposal with its draft rundown and meeting agenda,
    // the 106-item materials list, the debate and Idea Café plans), official coverage (Shanghai Information Office,
    // CCTV, Xinwen Chenbao) and the event recap. Her part, in her words: she planned the rundown with the team, owned
    // materials (the agenda lists "完善与优化物料清单——泽辰"), ran the on-site rundown and execution, and followed the
    // whole project. Figures: 40 volunteers per her file; 15 speakers named in the recap. No official livestream
    // figure was found, so none is shown. Working files appear only as simplified recreations: no names, no prices.
    case: {
      meta: [
        ['Role', 'Event Manager'],
        ['When', { t: 'May – July 2025', note: 'The night: July 27, 2025' }],
        ['Where', 'Shanghai World Expo Exhibition Center'],
        ['My Part', 'Rundown Planning, Materials Management, On-site Operations & Volunteer Management'],
      ],
      sections: [
        {
          h: 'Overview',
          photo: ['main-stage', 1620, 1080, 'The main stage on the night'],
          p: [
            'WAIC UP! Night was the youth night of the 2025 World Artificial Intelligence Conference in Shanghai. Its theme, “AI有什么大不了” (roughly, “AI?! So what?”), set out to talk about AI without the hype.',
            'On the main stage, fifteen speakers gave talks and debated. Outside, eight open spaces, including TEDxXuhui Idea Café, kept the conversation going. The TEDxXuhui team planned and produced the night with WAIC.',
          ],
        },
        {
          h: 'My Role',
          photo: ['interview', 1706, 1279, 'Interviewing a speaker'],
          p: [
            'As Event Manager on the TEDxXuhui team, I followed the night from the first plan to the last cue. I planned the rundown with the team through version after version, then ran it on site. I owned the materials list and everything on it, and managed the volunteers who staffed the night.',
          ],
          list: { label: 'Key Responsibilities', items: ['Rundown Planning & On-site Run of Show', 'Materials List & Management', 'On-site Operations', 'Volunteer Recruitment & Management'] },
        },
      ],
      modules: [
        {
          // the two official films, played here on click (WAIC's own YouTube channel)
          kind: 'videos', label: 'The Night', text: 'Talks and a debate inside, open spaces outside, from dusk until late.',
          items: [
            ['E59KZYpYckQ', 'WAIC UP! Night: a new way to experience AI'],
            ['XKw3fpzXChw', 'If AI can do everything, what remains uniquely human?'],
          ],
          source: ['Films from the official WAIC channel', 'https://www.youtube.com/@DONGHAOLANSHENG'],
        },
        {
          // the working files, simplified: real segments, zones and items; no names, no prices
          kind: 'workfiles', label: 'Behind the Night', title: 'From the first plan to the last cue.',
          headNote: 'Simplified from the team’s working files. Names and prices are left out.',
          rundown: {
            title: 'Run of Show', sub: 'From the July 7 draft',
            rows: [['16:30', 'Doors & check-in'], ['17:00', 'Opening, then human + AI music'], ['17:14', 'Talks'], ['18:05', 'A dialogue across generations'], ['18:50', 'Break in the open spaces'], ['19:15', 'The debate']],
            milestones: [['Jul 1–10', 'Invitations'], ['Jul 10', 'Topics'], ['Jul 20', 'Content'], ['Jul 23', 'Slides'], ['Jul 24', 'Rehearsal'], ['Jul 27', 'Full run-through, 2 pm']],
          },
          materials: {
            title: 'Materials List', sub: '106 items, zone by zone',
            zones: [
              ['Entrance', [['Wayfinding signs', 4], ['Ticket scanners', 2], ['Walkie-talkies', 10]]],
              ['Check-in', [['Glow wristbands', 350], ['Badges', 100], ['Staff passes', 50]]],
              ['Main hall', [['Clickers', 2], ['Dialogue sofas', 8], ['Stage videos', null]]],
              ['Green room', [['Speaker gifts', 20], ['Speaker certificates', 14]]],
              ['Idea Café', [['Light sign', 1]]],
              ['Other', [['First-aid kits', 2], ['Countdown & speaker posters', null]]],
            ],
          },
          team: { photo: ['volunteer-team', 1600, 1067, 'The whole on-site volunteer team'], title: 'Volunteer Team', sub: '40 volunteers on site', text: 'Each matched to a role by interest, experience and personality.' },
        },
        {
          kind: 'links', label: 'Press',
          groups: [
            {
              label: 'Official media & government',
              items: [
                ['Shanghai Municipal Government Information Office', 'WAIC 2025 press conference announcing WAIC UP! Night · July 10, 2025', 'https://www.shio.gov.cn/TrueCMS/shxwbgs/2025n_7y_wdsl/content/366f5180-c662-48e6-b24a-5a89c2e89761.htm'],
                ['CCTV.com', 'WAIC 2025, day two: exhibits by day, WAIC UP! Night after dark · July 28, 2025', 'https://business.cctv.cn/2025/07/28/ARTI7rCKNnSoiLCEHGrrxoiO250728.shtml'],
                ['Xinwen Chenbao', 'Print preview of WAIC UP! Night (PDF) · July 18, 2025', 'https://ep.shxwcb.com/2025/07/18/img/020718.pdf#page=1'],
              ],
            },
            {
              label: 'Event recap',
              items: [
                ['DoNews', 'WAIC UP! Night: a starlit debate on AI and humanity’s future · July 29, 2025', 'https://www.donews.com/news/detail/4/5764940.html',
                  [['Sina Tech', 'https://finance.sina.com.cn/tech/it/2025-07-31/doc-infiipua9314048.shtml'], ['ifeng', 'https://i.ifeng.com/c/8lQzeqAiBbT'], ['C114', 'https://www.c114.com.cn/topic/6582/a1293975.html'], ['Gasgoo', 'https://auto.gasgoo.com/news/202507/29I70430189C108.shtml']]],
              ],
            },
          ],
        },
      ],
      credits: 'Event photography from the official WAIC UP! Night 2025 coverage. Films from the official WAIC channel.',
    },
  },
  {
    id: 'adv307', name: 'Absolut × Ocean Spray', line: 'Advertising Strategy · ADV307',
    title: 'Absolut × Ocean Spray', sub: 'ADV307 · Ready-to-drink media planning brief',
    role: 'Audience research, insight, communications strategy', year: 'Fall 2026',
    facts: [['Tagline', '“Born to Mix, Wherever Life Takes You.”'], ['Tools', 'GWI audience data']],
    img: 'assets/img/work/adv307.jpg',
    case: {
      meta: [
        ['Role', '[Your role on the team]'],
        ['When', 'Fall 2026'],
        ['Where', 'Syracuse University'],
        ['My Part', 'Audience Research, Consumer Insight, Communications Strategy'],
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
    id: 'berkeley', name: 'AI Investment Summit', line: 'Event Marketing & Operations',
    title: 'AI Investment Summit 2025 @ UC Berkeley', sub: 'Connecting Those Seeing Beyond the Noise', // the official slogan
    // the full name under the short tile name; [brackets] mark the part the tile shows
    full: '[AI Investment Summit] 2025 @ UC Berkeley',
    role: 'Marketing Lead', year: 'Sep – Nov 2025', where: 'Berkeley, California',
    part: 'Community Partnerships, Campaign Coordination, Creative Production & On-site Operations',
    facts: [['Checked in', '615 of 984 registered (Luma)'], ['Program', '12 sessions, 41 speakers and moderators'], ['Partners', '38 communities tracked']],
    // img: the official key visual (大会主素材/主视觉海报). tile: the home page cover (the team), unchanged.
    img: 'assets/img/work/berkeley/kv.jpg', tile: 'assets/img/work/berkeley.jpg',
    // Sources (Dec 2026): 素材/02 Berkeley AI Investment Summit (BTS photos, Luma dashboard, WeChat links) and
    // Scarlett_Xu_Portfolio_素材收集/04_UC_Berkeley_AI_Investment_Summit (key visual, logo, published program, partner deck,
    // Oct 31 agenda); the team's Google Sheets (XVector 材料汇总 for who owned what, the marketing timeline, the two
    // distribution trackers); Canva "Speaker 邀请函" (pages 1, 9, 10, 27); Luma, BEGIN and the official LinkedIn recap.
    // The Google Doc "议程与嘉宾" is an early draft with a wish list, so the program follows the Oct 31 agenda, the
    // published program graphic and the recap. Contacts, phone numbers and internal notes are never shown.
    case: {
      longTitle: true,
      coverCaption: 'The summit’s key visual',
      meta: [
        ['Role', 'Marketing Lead'],
        ['When', 'September – November 2025'],
        ['Where', 'UC Berkeley, California'],
        ['My Part', 'Community Partnerships, Campaign Coordination, Speaker & Event Operations'],
      ],
      sections: [
        {
          h: 'Overview',
          photo: ['team-desk', 1920, 1280, 'At the organizers’ desk on summit day'],
          p: [
            'AI Investment Summit 2025 was a student-led summit at UC Berkeley exploring the evolving AI landscape. Held at Pauley Ballroom on November 2, 2025, it brought together founders, investors, researchers, and students for a day of keynotes and panel discussions.',
            'Organized through a cross-university coalition, the summit created a platform for conversations across AI research, investment, infrastructure, and emerging applications.',
            // inline links: {text|url}
            'The event was listed on {Luma|https://luma.com/summit_berkeley} and {UC Berkeley BEGIN|https://begin.berkeley.edu/events/ai-investment-summit-2025-uc-berkeley}, with updates shared through the {official Summit LinkedIn page|https://www.linkedin.com/company/ai-investment-summit-2025-uc-berkeley/home/} and a {post-event recap|https://www.linkedin.com/posts/ai-investment-summit-2025-uc-berkeley_berkeley-ai-investment-activity-7391965038892417024-VtbX}.',
          ],
        },
      ],
      modules: [
        {
          kind: 'sec', h: 'My Role',
          photo: ['team-evening', 2000, 1333, 'With the organizing team on the evening of the summit'],
          p: ['As Marketing Lead, I coordinated community partnerships and cross-channel promotion, developed partner-facing copy and speaker communications, and worked with the design, speaker, and operations teams to bring campaign materials and event-day programming together.'],
        },
        {
          // campaign & community: two figures from the trackers (Marketing Connect Media Materials) and the six channels.
          // Each channel opens an archive of real posts (screenshots in archive/, captured from the public pages on
          // 2026-12-05; LinkedIn dates decoded from the post IDs) and, where nothing is public, the organizations the
          // trackers record as posted. A tracker status is not reach.
          kind: 'distribution', label: 'Campaign & Community', title: 'Connecting Communities Beyond the Campus',
          metrics: [['38', 'Partner communities in the outreach network'], ['6', 'Distribution channels']],
          channelsNote: 'Open a channel to see selected examples.',
          archiveNote: 'Selected examples from a broader multi-channel outreach effort. These materials offer a snapshot of how the Summit was promoted across partner and professional networks, rather than a complete record of every distribution touchpoint.',
          channels: [
            {
              id: 'instagram', name: 'Instagram', icon: 'instagram.svg', sub: 'Club and community feeds', tag: 'Internal records',
              intro: 'Partner clubs shared the summit on their own Instagram accounts. Those posts are not archived here, so the record comes from the team’s tracker.',
              internal: { orgs: ['HYSTA', 'AI101 Labs', 'BCAIA', 'SESE', 'BETA at Berkeley'] },
            },
            {
              // a curated showcase, not the whole campaign. The two Eli Al-Shamari links use the working "eli-alshamari"
              // address (the "eli-al-shamari" one returns 404). The Junfan Labs article was briefed as "Thinking Robots";
              // the page names Junfan Labs as its author. Organization homepages are not used in place of posts.
              id: 'linkedin', name: 'LinkedIn', icon: 'linkedin.png', sub: 'Coverage, partner and sponsor posts', tag: 'Public posts',
              intro: 'Independent coverage, and posts that co-hosts, speakers and a sponsor shared with their own networks.',
              linkText: 'View Original on LinkedIn',
              numbered: true,
              groups: [
                {
                  label: 'Independent Event Coverage',
                  records: [
                    { org: 'Swapnil Amin', type: 'Independent coverage · LinkedIn article', title: 'AI Investment Summit 2025 @ UC Berkeley', date: 'Nov 3, 2025', img: 'li-swapnil-amin', desc: 'A detailed recap of the keynotes, research, foundation models, infrastructure and investment themes, with candid notes on the event experience and logistics.', url: 'https://www.linkedin.com/pulse/ai-investment-summit-2025-uc-berkeley-swapnil-amin-zt6kc/' },
                    { org: 'Junfan Labs', type: 'Industry coverage · LinkedIn article', title: 'UC Berkeley AI Investment Summit: From the Future of Intelligence to the Next Compute Stack', date: 'Nov 3, 2025', img: 'li-junfan-labs', desc: 'An industry-focused recap: the future of intelligence, compute infrastructure, foundation models, AI-native products and startup ecosystems.', url: 'https://www.linkedin.com/pulse/uc-berkeley-ai-investment-summit-from-future-intelligence-next-compute-ogtuc/' },
                  ],
                },
                {
                  label: 'Partner & Network Amplification',
                  records: [
                    { org: 'Eli Al-Shamari · GLO', type: 'Co-host announcement', title: 'Pre-event announcement', date: 'Oct 29, 2025', img: 'li-glo-announce', desc: 'Introduces the summit, its speakers, its audience and the cross-university organizing coalition.', url: 'https://www.linkedin.com/posts/eli-alshamari_aiinvestmentsummit-berkeley-aiinnovation-activity-7389363263551168512-sweI' },
                    { org: 'Eli Al-Shamari · GLO', type: 'Co-host reflection', title: 'Post-event reflection', date: 'Nov 4, 2025', img: 'li-glo-recap', desc: 'On the speakers, the conversations and the AI community around the summit.', url: 'https://www.linkedin.com/posts/eli-alshamari_aiinvestmentsummit-ucberkeley-airevolution-activity-7391580014011662337-Ilcs' },
                    { org: 'Qian Chen · Co-Founder & COO, Valley101', type: 'Speaker post', title: 'On her fireside chat with Julia Villagra', date: 'Nov 24, 2025', img: 'li-qian-chen', desc: 'Her conversation with Julia Villagra about building organizations that drive innovation and breakthroughs.', url: 'https://www.linkedin.com/posts/qianchen_it-was-a-lovely-trip-driving-to-the-berkeley-activity-7398867877031809024-lfcu', profile: 'https://www.linkedin.com/in/qianchen/' },
                    { org: 'Gloria Zhang', type: 'Moderator post', title: 'Moderating the multimodality panel', date: 'Nov 7, 2025', img: 'li-gloria-zhang', desc: 'Takeaways from the panel on scaling multimodal AI from lab to billions.', url: 'https://www.linkedin.com/posts/gloriawzhang_had-an-incredible-time-moderating-the-multimodality-activity-7392557710753366016-GCuP' },
                    { org: 'Orbifold AI', type: 'Speaker’s company post', title: 'Scaling multimodal AI from lab to billions', date: 'Nov 5, 2025', img: 'li-orbifold', desc: 'The company on its CEO’s turn on the multimodal AI panel.', url: 'https://www.linkedin.com/posts/orbifold-ai_orbifoldai-ucb-multimodalai-activity-7391866891121823744-uDb_' },
                  ],
                },
                {
                  label: 'Sponsor Amplification',
                  records: [
                    { org: 'Atlas Cloud', type: 'Official sponsor post', title: 'Proud to sponsor AI Investment Summit 2025', date: 'Nov 1, 2025', img: 'li-atlas-cloud', desc: 'The sponsor announces its support and shares the summit’s positioning and registration details.', url: 'https://www.linkedin.com/posts/atlas-cloudai_ai-investment-summit-2025-uc-berkeley-activity-7390491664190193664-oAoV' },
                  ],
                },
              ],
              crossRef: ['The Summit’s own recap is linked in the Overview.', 'https://www.linkedin.com/posts/ai-investment-summit-2025-uc-berkeley_berkeley-ai-investment-activity-7391965038892417024-VtbX'],
              internal: { orgs: ['AGI 降临派', 'Berkeley SkyDeck', 'SESE', 'HVCC', 'Cred', 'Blackskies Investments'] },
            },
            {
              id: 'email', name: 'Email Lists', icon: 'email', sub: 'Partner newsletters and lists', tag: 'Public newsletter',
              intro: 'Partners sent the announcement to their mailing lists and newsletters. One newsletter is public on Substack; the rest are recorded in the tracker.',
              groups: [
                {
                  label: 'Newsletter',
                  records: [
                    { org: 'JJLake · Yifu Liu', type: 'Newsletter', label: 'Partner newsletter feature', date: 'Oct 19, 2025', img: 'substack-jjlake', desc: 'An announcement with the speakers, the summit’s positioning and the JJLake_15 code. A public Substack article; delivery to subscribers isn’t verified here.', url: 'https://jjlake.substack.com/p/ai-investment-summit-2025-uc-berkeley' },
                  ],
                },
              ],
              internal: { orgs: ['HYSTA', 'CBA', 'GPTDAO', 'JJLake', 'HVCC', 'Cred', 'Blackskies Investments', 'Founders Bay', 'VANTA'] },
            },
            {
              id: 'wechat', name: 'WeChat Official Accounts', icon: 'wechat.svg', sub: 'Co-host and partner articles', tag: 'Public articles',
              intro: 'Co-hosts published long-form articles on their official accounts, before and after the summit. More partner accounts are recorded in the tracker.',
              groups: [
                {
                  label: 'Before the summit',
                  records: [
                    { org: 'CEO', type: 'Pre-event promotion', label: 'Co-host announcement', date: 'Sep 5, 2025', img: 'wechat-ceo', desc: 'The co-hosts’ first announcement of the summit, its date and venue.', url: 'https://mp.weixin.qq.com/s/n51EuI3uuhtsOA8k4dh6SA' },
                    { org: 'Berkeley ACE', type: 'Pre-event promotion', label: 'Co-host announcement', date: 'Sep 5, 2025', img: 'wechat-ace', desc: 'The same announcement, published the same evening by another co-host.', url: 'https://mp.weixin.qq.com/s/uQd4D1RTL_OkWjezwu3Raw' },
                  ],
                },
                {
                  label: 'After the summit',
                  records: [
                    { org: 'Vanta TechLab', type: 'Post-event recap', label: 'Co-host recap', date: 'Nov 7, 2025', img: 'wechat-vanta', desc: 'A co-host’s recap of the day, with photos from the stage.', url: 'https://mp.weixin.qq.com/s/mFe9RERLrd5Wkoj5OzmQNQ' },
                  ],
                },
              ],
              internal: { orgs: ['HYSTA', 'Bay Area 创新活动汇总', 'Z Potential', 'UCD CSSA', 'GVALN', 'Berkeley China Summit', '信号漫游', 'BCSSA', 'CPU', 'SESE', 'MIT CHIEF', 'ACE Berkeley', 'VANTA', 'CEO', 'BETA at Berkeley'] },
            },
            {
              id: 'wechat-groups', name: 'WeChat Groups', icon: 'groups', sub: 'Private community groups', tag: 'Internal records',
              intro: 'Shared inside private WeChat groups. These have no public links, and screenshots would show private conversations, so only the record is shown.',
              internal: { private: true, orgs: ['AGI 降临派', 'Z Potential', 'AISA', '微调', 'GVALN', 'Berkeley China Summit', '信号漫游', 'AI101 Labs', 'BCSSA', 'CPU', 'SESE', 'MIT CHIEF', 'ACE Berkeley', 'VANTA', 'BETA at Berkeley'], more: 'and groups run by two individual organizers' },
            },
            {
              id: 'xiaohongshu', name: 'Xiaohongshu (RED)', icon: 'xiaohongshu.svg', sub: 'Campus community notes', tag: 'Internal records',
              intro: 'Three campus organizations posted on Xiaohongshu. The notes are not linked here; the record comes from the tracker.',
              internal: { orgs: ['SESE', 'ACE Berkeley', 'BETA at Berkeley'] },
            },
          ],
        },
        {
          // one curated gallery: selected creative, the program, and behind the scenes. Speaker posters from Canva
          // "Speaker 邀请函" (speakers who took part). She coordinated the design work; the design team designed it.
          kind: 'gallery', label: 'Selected Work', title: 'The Work Behind the Summit',
          text: 'From partner-ready campaign materials to speaker coordination and on-site execution, I worked across teams to help bring the Summit together.',
          headNote: 'Visual design by the Summit design team; creative production and partner coordination led by me.',
          // rows: a strip (scrolls sideways, a count, arrows), a single wide image, or a pair
          rows: [
            // every square speaker poster for speakers on the final program, in program order (Canva "Speaker 邀请函");
            // posters for invitees who did not appear on the program are left out
            { label: 'Speaker Posters', layout: 'strip', photos: [
              ['poster-tianfu-fu', 800, 799, 'Tianfu Fu'],
              ['poster-jenny-xiao', 800, 799, 'Jenny Xiao'],
              ['poster-jiantao-jiao', 800, 799, 'Jiantao Jiao'],
              ['poster-shao', 800, 799, 'Sophia Shao'],
              ['poster-raghu-prabhakar', 800, 799, 'Raghu Prabhakar'],
              ['poster-cloris', 800, 799, 'Cloris, MC'],
              ['poster-socher', 800, 799, 'Richard Socher'],
              ['poster-matt-white', 800, 799, 'Matt White'],
              ['poster-irving-hsu', 800, 799, 'Irving Hsu'],
              ['poster-ashish-agrawal', 800, 799, 'Ashish Agrawal'],
              ['poster-shannon-mcclenaghan', 800, 799, 'Shannon McClenaghan'],
              ['poster-khalil-fuller', 800, 799, 'Khalil Fuller'],
              ['poster-sanjay-velappan', 800, 799, 'Sanjay Velappan'],
              ['poster-julia-villagra', 800, 799, 'Julia Villagra'],
              ['poster-qian-chen', 800, 799, 'Qian Chen'],
              ['poster-martin-beraja', 800, 799, 'Martin Beraja'],
              ['poster-fei-wang', 800, 799, 'Fei Wang'],
              ['poster-le-cong', 800, 799, 'Le Cong'],
              ['poster-lu-zhang', 800, 799, 'Lu Zhang'],
              ['poster-hyunjoon-jung', 800, 799, 'HyunJoon Jung'],
              ['poster-yong-jae-lee', 800, 799, 'Yong Jae Lee'],
              ['poster-nemil-dalal', 800, 799, 'Nemil Dalal'],
              ['poster-kun-p', 800, 799, 'Kun P.'],
              ['poster-buhler', 800, 799, 'Konstantine Buhler'],
              ['poster-tang', 800, 799, 'Chon Tang'],
              ['poster-david-hefter', 800, 799, 'David Hefter'],
              ['poster-grace-gong', 800, 799, 'Grace Gong'],
            ] },
            // the printed program: the morning panel (agenda, speakers) and the afternoon panel (agenda, sponsors) belong together
            { label: 'Program', layout: 'stack', photos: [
              ['program-spread', 3200, 1236, 'The printed program: morning and afternoon, speakers, sponsors and partners'],
            ] },
            // campaign and partner materials from the team's Canva files and the partner deck (Summary 10.6)
            { label: 'Campaign & Partner Materials', layout: 'strip', photos: [
              ['campaign-social', 800, 450, 'Social post: featured speakers and registration'],
              ['campaign-vertical', 560, 792, 'Promotional poster'],
              ['deck-about', 1600, 900, 'Partner deck: who comes'],
              ['deck-communities', 1600, 900, 'Partner deck: the communities we expected to reach'],
              ['deck-partners', 1600, 900, 'Partner deck: partners'],
              ['speaker-invitation', 600, 777, 'Speaker invitation letter'],
              ['vip-lunch-menu', 560, 792, 'VIP lunch menu'],
            ] },
            // the two photos are different moments: one by day, one in the evening
            { label: 'Behind the Scenes', layout: 'pairs', photos: [
              ['backstage-speaker', 1440, 1080, 'Backstage with a speaker'],
              ['dinner-2', 2000, 1333, 'The team and guests that evening'],
            ] },
          ],
        },
        {
          kind: 'metrics', label: 'Outcomes',
          items: [
            ['615', 'Checked in on site'],
            ['12', 'Sessions'],
            ['40+', 'Speakers and moderators'],
          ],
          note: 'Attendance figures from the Luma event dashboard; program figures from the published agenda and official Summit recap.',
        },
      ],
      credits: 'Produced by a cross-university student organizing team, with contributions from marketing, design, speaker, and operations teams.',
    },
  },
  {
    id: 'nhisa', name: 'NHISA', line: 'Organization & Community Building',
    title: 'NHISA', sub: 'Building a System That Connects Generations',
    // the full name under the short one; [brackets] mark the letters that make the acronym
    full: '[N]ew[h]ouse [I]nternational [S]tudent [A]ssociation',
    role: 'Co-Founder & President', year: 'Spring 2026 – Present', where: 'S.I. Newhouse School, Syracuse University',
    part: 'Strategy, Research & Program Development',
    facts: [['Built', 'Strategy, Knowledge Hub research, career resources, Coffee Chat framework']],
    img: 'assets/img/work/nhisa.jpg',
    // An early-stage organization-building case study, not a report on a running organization. Only what is
    // confirmed appears: the initial website is published (built by teammates; content still evolving) and Coffee Chat
    // is a designed framework, still in development. Proposed events, internal documents, screenshots and counts stay
    // in the team's own files. Status words: published ≠ complete, designed ≠ launched, planned ≠ implemented.
    case: {
      cover: false,
      // the live homepage in place of a cover (never a screenshot, so it stays current as the site changes)
      site: { url: 'carlton0209.github.io/NHISA', href: 'https://carlton0209.github.io/NHISA/', caption: 'The NHISA website, live. Its content is still evolving.' },
      meta: [
        ['Role', 'Co-Founder & President'],
        ['When', 'Spring 2026 – Present'],
        ['Where', 'S.I. Newhouse School, Syracuse University'],
        ['My Part', 'Strategy, Research & Program Development'],
      ],
      sections: [
        {
          h: 'Overview',
          p: [
            'NHISA, the Newhouse International Student Association, is an existing student organization that a small team of us began rebuilding in 2026.',
            'International students often depend on informal networks to find opportunities, navigate academic and professional life, and learn from those who came before. The question we started from: how to make those connections and that knowledge more accessible, and make them last.',
          ],
        },
      ],
      modules: [
        {
          // the one diagram: three generations, the two pillars between them, and where each initiative stands.
          // done = completed and public; dev = still being built
          kind: 'strategy', label: 'Strategy & Current Progress',
          title: 'Making connections easier to build, knowledge easier to access, and experience easier to pass on.',
          // read top to bottom: each generation, then what passes to the next. done = built and public (solid line);
          // dev = still being built (dashed line)
          flow: [
            { gen: 'Alumni' },
            { n: '01', name: 'Connect', initiative: 'Coffee Chat', state: 'dev', status: 'In development',
              purpose: 'Create opportunities for professional connections and experience sharing.' },
            { gen: 'Current Students' },
            { n: '02', name: 'Preserve', initiative: 'Knowledge Hub', state: 'done', status: 'Initial website published, content still evolving',
              purpose: 'Organize and preserve useful knowledge and resources for future generations.' },
            { gen: 'Future Students' },
          ],
        },
        {
          kind: 'areas', label: 'My Contribution',
          items: [
            ['Vision & Strategy', 'Helped establish the founding narrative, organizational vision, and strategic direction.'],
            ['Research & Knowledge Architecture', 'Researched student needs and developed the initial content structure for the Knowledge Hub.'],
            ['Resource Development', 'Developed career-related resources and practical student guides.'],
            ['Program & Organizational Planning', 'Designed the initial Coffee Chat framework and contributed to organizational planning and continuity documentation.'],
          ],
        },
        {
          kind: 'closing',
          text: 'NHISA is still early, and most of the work is ahead. The aim is a student community that stays connected, and keeps what it learns, long after any one of us graduates.',
        },
      ],
      credits: 'The initial website was designed and built by teammates on the Knowledge Hub team.',
    },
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
          // a photo in the column under the label: [file in assets/img/work/<id>/, width, height, caption]
          photo: ['day-speakers', 2000, 1334, 'The speakers and organizers on stage'],
          p: [
            'Time Capsule was an independently organized TEDx Youth conference held in Shanghai on August 8, 2025. Bringing together nine speakers across generations and disciplines, the event explored childhood curiosity, personal growth, scientific discovery, creativity, resilience, and the possibilities of the future.',
            'Beyond the main stage, the conference introduced its inaugural evening Idea Café, creating an additional space for conversations and the exchange of ideas.',
          ],
          link: ['View Official Event on TED.com', 'https://www.ted.com/tedx/events/56576'],
        },
        {
          h: 'My Role',
          photo: ['bts-on-site', 1767, 1178, 'On site at the venue during the conference'],
          p: [
            'As Co-organizer, I oversaw the conference’s overall planning and production, coordinated across teams, and led volunteer management.',
            'My central curatorial contribution was shaping the overarching Time Capsule narrative and determining the final speaker sequence, connecting nine distinct talks into a cohesive experience for the audience.',
          ],
          list: { label: 'Key Responsibilities', items: ['Curatorial Direction & Narrative Development', 'Program Sequencing', 'Cross-team Coordination & Event Production', 'Volunteer Recruitment & Management'] },
        },
      ],
      modules: [
        {
          // the two parts of the day, side by side, so the evening session is not missed below the talks
          kind: 'stages', label: 'The Event',
          items: [
            {
              when: 'Day', title: 'The Conference',
              photo: ['day-audience', 2000, 1334, 'Speakers, audience and team at the conference'],
              text: 'Nine talks on the main stage, from a young AI creator to an 89-year-old retired educator.',
              link: ['Watch the talks', '#talks'],
            },
            {
              when: 'Evening', title: 'Idea Café — After Dark',
              photo: ['idea-cafe', 2000, 1334, 'Idea Café, the evening session'],
              text: 'For the first time, TEDxXuhui Youth introduced an evening Idea Café alongside its daytime conference. The session extended the experience beyond the main stage, creating space for conversations, shared perspectives, and community connections.',
            },
          ],
        },
        {
          kind: 'talks', id: 'talks', label: 'Speakers & Talks', text: 'Nine perspectives across generations, connected through a single curatorial narrative.',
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
          // the volunteer system, from the team's 志愿者管理体系 mind map and the volunteer interview sheet (its tabs
          // only: interviews, confirmed list, schedules; no personal details used)
          kind: 'flow', label: 'Volunteer System', text: 'Volunteers joined through one process and worked in ten teams.',
          steps: [
            ['Recruit', 'Posters and sign-up forms on WeChat, Xiaohongshu, Weibo and Douyin'],
            ['Screen & Interview', 'Applications screened by several people, then video interviews with two or more interviewers'],
            ['Meet & Confirm', 'An in-person meeting with the core curation team before each place was confirmed'],
            ['Assign', 'Every volunteer placed in one of ten teams, from stage crew to check-in'],
            ['Train & Recognize', 'Modular training, a points system for every event, certificates and showcases'],
          ],
          chipsLabel: 'Ten teams',
          channels: ['Control', 'Stage Crew', 'Speaker Assistants', 'Materials', 'Wayfinding', 'Check-in & Tickets', 'Partnerships', 'Photo & Video', 'Communications', 'Floaters'],
        },
        {
          // BTS: four photos in a 2 × 2 grid, none larger. The two posed shots in front of the TEDx letters
          // (core team, with Mengjia) sit on a diagonal, so they never stand side by side.
          kind: 'photos', label: 'Behind the Scenes', layout: 'pairs', captions: true, // a small line under each photo
          text: 'Time Capsule was brought to life through the collective efforts of our organizing team, speakers, creative collaborators, and volunteers.',
          photos: [
            ['bts-core-team', 2000, 1334, 'The core organizing team behind Time Capsule'],
            ['day-team', 2000, 1334, 'The full organizing team and volunteers on stage at the end of the conference day'],
            ['bts-certificates', 2000, 1334, 'Presenting certificates to the speakers at the close of the conference'],
            ['bts-with-mengjia', 2000, 1334, 'With Mengjia Ma, organizer of TEDxXuhui Youth'],
          ],
        },
      ],
      credits: 'Key visual and speaker posters by the TEDxXuhui Youth design team. Event photography by the TEDxXuhui Youth team.',
    },
  },
  {
    // ads made with AI in class (Scarlett: "课堂尝试"): films, stills and storyboards. "Ad creative" is the growth-marketing
    // word for those assets. One block per class (ADV208, ADV206, VIS207); no cover at the top of the page, the Jollibee
    // film opens its block.
    id: 'adv208', name: 'AI Ad Creative', line: 'AI Script & Film',
    title: 'AI Ad Creative', sub: 'Jollibee · Claude · Social & Web Design',
    role: 'AI script, storyboard and film', year: 'Spring – Fall 2026',
    facts: [['Classes', 'ADV208 · ADV206 · VIS207'], ['Made with', 'AI image, video and voice tools']],
    img: 'assets/img/work/ai/jollibee-cover.jpg',
    case: {
      meta: [
        ['Role', '[Role, e.g. AI Filmmaker]'],
        ['When', ['ADV208 · Spring 2026', 'ADV206 · Fall 2026', 'VIS207 · Fall 2026']],
        ['Where', 'Syracuse University'],
        ['My Part', 'Prompting, AI Keyframes, Animation & Editing, AI Voiceover'],
      ],
      cover: false, // no picture or film at the top of this page
      sections: [],
      // each block: one class. Images are small thumbnails that open full size.
      blocks: [
        {
          label: 'ADV208 · Spring 2026', title: 'Jollibee · Join Our Table',
          overview: 'A campaign that answers a fading American habit, the family dinner, with an open seat at Jollibee’s table.',
          // the film: the team found the idea and insight together; Scarlett made the film alone. The workflow says so in
          // one line. Tools (confirmed by Scarlett): prompts in ChatGPT, keyframes in Gemini, motion in Luma Dream Machine
          // (clips from app.lumalabs.ai), voice in ElevenLabs.
          film: {
            file: 'assets/video/jollibee.mp4', poster: 'assets/img/work/ai/jollibee-cover.jpg', // the doubtful dad
            stepsLabel: 'Workflow',
            stepsLead: 'The idea was ours. Turning it into a film was my part.', // Scarlett's choice
            // each step: what, the tool, its logo (assets/img/tools/, official marks as the brands give them, unaltered:
            // OpenAI's white Blossom from openai-logos.zip, after Scarlett agreed to OpenAI's Marks usage terms on 2026-12-05;
            // Gemini and ElevenLabs from Simple Icons; Luma's white symbol from its media kit). Credited at the page's foot.
            steps: [
              ['Idea', 'With the team'],
              ['Prompts', 'ChatGPT', 'chatgpt.svg'],
              ['Keyframes', 'Gemini', 'gemini.svg'],
              ['Motion', 'Luma Dream Machine', 'luma.svg'],
              ['Voice', 'ElevenLabs', 'elevenlabs.svg'],
            ],
          },
          // every keyframe, in a strip that scrolls sideways: the first five tell the story at a glance (car, door, the
          // doubtful dad, the teen, the table), the rest follow in story order (制作过程 1–19, then the later ones)
          galleryLabel: 'Keyframes, made with Gemini',
          strip: true,
          gallery: [['jollibee-kf-01', 1376, 768], ['jollibee-kf-04', 1376, 768], ['jollibee-kf-07', 1377, 768], ['jollibee-kf-15', 1377, 768], ['jollibee-kf-18', 1600, 900], ['jollibee-kf-02', 1376, 768], ['jollibee-kf-03', 1376, 768], ['jollibee-kf-05', 1376, 768], ['jollibee-kf-06', 1376, 768], ['jollibee-kf-08', 1377, 768], ['jollibee-kf-09', 1376, 768], ['jollibee-kf-10', 1377, 768], ['jollibee-kf-11', 1377, 768], ['jollibee-kf-12', 1377, 768], ['jollibee-kf-13', 1377, 768], ['jollibee-kf-14', 1376, 768], ['jollibee-kf-16', 1377, 768], ['jollibee-kf-17', 1600, 900], ['jollibee-kf-19', 1600, 899], ['jollibee-kf-20', 1600, 900], ['jollibee-kf-21', 1600, 900], ['jollibee-kf-22', 1600, 900], ['jollibee-kf-23', 1600, 900], ['jollibee-kf-24', 1600, 900], ['jollibee-kf-25', 1600, 900], ['jollibee-kf-26', 1600, 900], ['jollibee-kf-27', 1600, 900], ['jollibee-kf-28', 1600, 900]],
          // the strategy, from the team's deck ("Join Our Table"), named the way growth and product marketers name it:
          // insight, positioning, message, channels
          campaign: { label: 'Strategy', result: 'Highest grade in the class · ADV208' }, // result: a small line at the end of the block
          points: [
            ['Insight', 'Family dinners are rarer than ever: only 30–50% of American families eat dinner together regularly.'],
            ['Positioning', 'Jollibee is here for you, even when you’re away from home.'],
            ['Message', '“You’re always welcome at our table.”'],
          ],
          list: {
            label: 'Channels',
            items: [
              'Out of home: four billboards for moments everyone knows, from politics at dinner to grandma asking when you’re getting married. Each one ends: “You’re still invited to our table.”',
              'Social: family creators like the Dougherty Dozen.',
              'Film, made with AI: a daughter brings Jollibee home, and the most doubtful person at the table comes around.',
            ],
          },
          // three pages from the deck: [file, width, height, caption]. The insight is deck page 16 (a screen capture of the
          // read-only Canva view, 800 px wide). No page that shows the team's names: her class name differs from the site's.
          figs: [['jollibee-key', 1916, 1076, 'Key visual'], ['jollibee-ooh', 1536, 1024, 'Out of home: billboard, bus stop, food court, airport'], ['jollibee-insight', 800, 450, 'The insight, from the deck']],
          note: 'The pitch opened with a game, Jollibee Feud: the five worst and five best things that happen at a family dinner.',
        },
        {
          // the idea is Claude's own Super Bowl LX campaign (Feb 2026: four spots, people playing AI assistants who turn
          // advice into a pitch); Scarlett remade it on her own, with new scripts, all made with AI. Four different spots,
          // so four numbered groups.
          label: 'ADV206 · Fall 2026', title: 'Claude',
          text: 'Claude’s Super Bowl LX campaign cast actors as AI assistants who turn honest advice into a sales pitch. I kept the idea and made four new spots with AI, scripts included.',
          line: '“Ads are coming to AI. But not to Claude.”',
          // each spot: the moment, what the "assistant" sells, its frames (three stills, or one storyboard)
          spots: [
            { title: 'Homework help', pitch: 'GHOST Energy Drinks', frames: [['claude-1', 1600, 985], ['claude-3', 1600, 985], ['claude-4', 1600, 985]] },
            { title: 'Career advice', pitch: 'Colgate Whitening Pro', frames: [['claude-5', 1600, 985], ['claude-7', 1600, 985], ['claude-8', 1600, 985]] },
            { title: 'The train home', pitch: 'Red date cakes, then an electric car', frames: [['claude-board-1', 2000, 1121]] },
            { title: 'The mahjong table', pitch: 'An electric wheelchair', frames: [['claude-board-2', 2000, 1123]] },
          ],
        },
        {
          // VIS207 (Intro to Graphic Design), project 2, Social Media Design: a cover and six carousel slides for a real
          // event, one of them a data infographic, the last a call to action; built in Photoshop, animated in Adobe Express.
          // Audience and idea from her rationale (GPA/VIS 207/WK9/交pj2/03_SOCIAL_Xu_RATIONALE). Her words on AI: it
          // "helped me explore compositions, which I then revised". The Alamy goat in her brainstorm folder is watermarked
          // stock and stays out. Images only, as little text as possible (Scarlett, 2026-12-07).
          label: 'VIS207 · Fall 2026', title: 'Social & Web Design', // named after the class's two assignments
          // a piece: one assignment inside a project, under a small heading (what it is · its name). The carousel sits
          // beside its notes (audience, idea, process) so the whole piece stays about one screen tall. Her logo (project 1)
          // was taken off this page (Scarlett, 2026-12-17).
          social: {
            label: 'Instagram carousel', count: '7 slides', name: 'Make Some Room!',
            file: 'assets/video/make-some-room.mp4', poster: 'assets/img/work/ai/vis207-slide-1.jpg',
            slides: [['vis207-slide-1', 1600, 1599, 'Make Some Room!'], ['vis207-slide-2', 1600, 1599, 'Look Around!'], ['vis207-slide-3', 1600, 1599, 'Pick Your Lucky Dish'], ['vis207-slide-4', 1600, 1599, 'More Than One Way to Celebrate'], ['vis207-slide-5', 1600, 1599, 'Pass It On'], ['vis207-slide-6', 1600, 1599, 'Beyond the Front Door'], ['vis207-slide-7', 1600, 1599, 'Make It Yours']],
            notes: [
              ['Audience', 'Asian and international students who celebrate Lunar New Year, and students curious to join.'],
              ['Idea', 'A red plastic stool. At home, extra stools came out whenever guests arrived.'],
              ['Process', 'Sketches by hand → drafts in ChatGPT → collage in Photoshop → motion in Adobe Express.'],
            ],
            // small pictures under the process line; each opens full size
            process: [['vis207-sketchbook', 2000, 1500, 'Sketchbook'], ['vis207-draft-1', 1122, 1402, 'Draft · ChatGPT'], ['vis207-draft-2', 1024, 1536, 'Draft · ChatGPT'], ['vis207-draft-3', 1024, 1536, 'Draft · ChatGPT'], ['vis207-draft-4', 1573, 1000, 'Draft · ChatGPT']],
          },
          // VIS207 project 3, Interactive Story Design: the scroll story "What We Make of This Place". Shown as the working
          // site itself, embedded, so visitors scroll and play with it (Scarlett wants it playable, not a recording,
          // 2026-12-17). site: the built copy in work/what-we-make/, copied unchanged from her React/Vite project's dist
          // (26Fall/社团/NHISA/Project/网站/网站; the Figma file was captured from it). The interactions named in the
          // text are the ones her rationale describes.
          web: {
            label: 'Scroll-story website', count: 'Live site', name: 'What We Make of This Place',
            bar: 'What We Make of This Place — NHISA',
            site: 'work/what-we-make/index.html',
            poster: 'assets/img/work/ai/vis207-web-poster.jpg',
            text: 'A one-page scroll story for Newhouse international students, written and designed for VIS207. The interactions follow the story: snow on hover, lines that connect people, a night that turns into day.',
          },
        },
      ],
      credits: 'Tool logos belong to their owners: ChatGPT and the Blossom to OpenAI, Gemini to Google, Luma Dream Machine to Luma AI, ElevenLabs to ElevenLabs.',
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
    role: 'Director · Camera Operator · Editor', by: 'Made alone, in my first year at Newhouse as a Television, Radio & Film student',
    line: 'A promotional video for Syracuse University’s 2025 International Food Festival, a celebration of the university’s diverse global community through traditional foods, cultural exhibits, artistic presentations, and performances.',
    poster: 'assets/img/film/food-festival.jpg', file: 'assets/video/food-festival.mp4',
  },
  {
    kind: 'own', id: 'documentary', title: 'A Melody of Hearts and Buddha’s Whisper', when: 'Summer 2021',
    role: 'Director · Editor · Interviewer', by: 'An observational documentary, made the summer before high school',
    line: 'An observational documentary about a Tibetan community in Danba, Sichuan, where plans for a local museum and the migration of younger generations raise urgent questions about preserving historic monasteries, Tibetan Buddhist traditions, and a way of life rooted in nature.',
    poster: 'assets/img/film/documentary.jpg', file: 'assets/video/documentary.mp4',
  },
  {
    kind: 'crew', id: 'doobie', title: 'DOOBIE!', when: 'April 2025', role: 'Sound Recordist', credit: 'Director: Dean Williams', creditName: 'Dean Williams', creditUrl: 'https://www.instagram.com/deanmw_/', creditSite: 'Instagram',
    line: 'A college freshman joins his dream a cappella group, only to discover that becoming part of the brotherhood comes with a bizarre and terrifying initiation ritual.',
    poster: 'https://img.youtube.com/vi/BMt6G8UIDPE/hqdefault.jpg', youtube: 'BMt6G8UIDPE',
  },
  {
    kind: 'crew', id: 'the-locked-room', title: 'The Locked Room', when: 'March 2025', role: 'Sound Recordist', credit: 'Director: Shaquana Tucker',
    line: 'An aspiring content creator lands her dream brand partnership, only to discover the dark side of online fame and the true cost of success.',
    poster: 'assets/img/film/the-locked-room.jpg', file: 'assets/video/the-locked-room.mp4',
  },
  {
    kind: 'crew', id: 'beyond-the-hill', title: 'Beyond the Hill', when: 'March 2025', role: 'Producer', credit: 'Director: Yasmine Tiana Goring', creditName: 'Yasmine Tiana Goring', creditUrl: 'https://www.youtube.com/@yasminetiana', creditSite: 'YouTube',
    line: 'A student-led series that takes Syracuse University students beyond campus to explore the people, local businesses, culture, and challenges shaping the greater Syracuse community.',
    poster: 'assets/img/film/beyond-the-hill.jpg', file: 'assets/video/beyond-the-hill.mp4',
  },
  {
    kind: 'crew', id: 'im-not-ready', title: 'I’m Not Ready', when: 'December 2024', role: 'Assistant Camera · Grip', credit: 'Writer & Director: Julia Paperny', creditName: 'Julia Paperny', creditUrl: 'https://www.linkedin.com/in/juliapaperny/', creditSite: 'LinkedIn',
    line: 'In a world where children are assigned to families, Lyra discovers an unassigned child hiding in her building and unexpectedly grows attached to him.',
    shot: 'Shot on Sony FX6 with Canon CN-E lenses',
    poster: 'assets/img/film/im-not-ready.jpg', file: 'assets/video/im-not-ready.mp4',
  },
  {
    kind: 'crew', id: 'last-stop', title: 'Last Stop', when: 'November 2024', role: 'Script Supervisor · Production Assistant', credit: 'Director: Giavanna J. Williams', creditName: 'Giavanna J. Williams', creditUrl: 'https://www.backstage.com/tal/giavanna-williams', creditSite: 'Backstage',
    line: 'A young woman’s Thanksgiving bus trip turns into a nightmare as a series of unsettling encounters reveals a sinister human-trafficking operation.',
    // cover: the frame with the SOHO International Film Festival 2026 Official Selection laurel (from her folder)
    poster: 'assets/img/film/last-stop.jpg', file: 'assets/video/last-stop.mp4',
  },
  {
    kind: 'crew', id: 'hidden-face', title: 'Hidden Face', when: 'November 2024', role: 'Assistant Producer', credit: 'Writer/Director: Jennifer Huang', creditName: 'Jennifer Huang', creditUrl: 'https://www.instagram.com/jennifer_huang02/', creditSite: 'Instagram',
    line: 'After being judged for her passion for cosplay, a young woman begins to embrace her true self through an unexpected friendship with her new roommate.',
    shot: 'Shot on Sony A7S III with Rokinon XEEN cine lenses',
    poster: 'assets/img/film/hidden-face.jpg', file: null,
    stills: ['assets/img/film/hidden-face-1.jpg', 'assets/img/film/hidden-face-2.jpg', 'assets/img/film/hidden-face-3.jpg', 'assets/img/film/hidden-face-4.jpg', 'assets/img/film/hidden-face-5.jpg', 'assets/img/film/hidden-face-6.jpg'],
  },
  {
    kind: 'crew', id: 'when-stars-align', title: 'When Stars Align', when: 'October 2024', role: 'Behind-the-Scenes Photographer · 2nd AC', credit: 'Director: Yunqi (Winky) Ouyang', creditName: 'Yunqi (Winky) Ouyang', creditUrl: 'https://www.linkedin.com/in/yunqi-ouyang-138239179/', creditSite: 'LinkedIn',
    line: 'A deaf young woman and a blind young man form an unexpected connection, discovering that love and understanding can transcend words, sight, and sound.',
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
  'ai': { label: 'AI', line: 'Applying AI at work and in creative production', ids: ['bosch', 'adv208', 'waic', 'berkeley'] },
  'ai-work': { label: 'AI at work', ids: ['bosch'] },
  'ai-creative': { label: 'AI in creative work', ids: ['adv208'] },
  'ai-events': { label: 'AI events & communities', ids: ['waic', 'berkeley'] },
  'campaign': { label: 'Campaigns', ids: ['adv307', 'nys-baroque'] },
  'together': { label: 'Bringing people together', ids: ['nhisa', 'waic', 'berkeley', 'tedx'] },
  'create': { label: 'Things she makes', ids: ['nys-baroque', 'adv208'] },
  'advertising': { label: 'Advertising & Campaigns', line: 'Strategy and creative for brands', ids: ['adv307', 'nys-baroque', 'adv208'] },
  'leadership': { label: 'Leadership & Community', line: 'Organizations and events I helped build', ids: ['nhisa', 'waic', 'berkeley', 'tedx'] },
  'creative': { label: 'Creative', line: 'Films and visual concepts', ids: ['nys-baroque', 'adv208'] },
};
// the Work menu: these four, in this order
export const WORK_MENU = ['ai', 'advertising', 'leadership', 'creative'];
// the role a project card shows: exactly the Role on its case page (the line stands in while that role is a placeholder)
export const roleOf = (p) => {
  let r = ((p.case && p.case.meta) || []).find(([k]) => k === 'Role')?.[1] || p.role;
  if (r && typeof r === 'object' && !Array.isArray(r)) r = r.t; // { t, note }: the role itself, without its note
  return typeof r === 'string' && r && !r.startsWith('[') ? r : p.line;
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
            a: 'In three classes, she made campaigns with AI: a Jollibee film made with AI image, video and voice tools, four spots for Claude, and a Lunar New Year carousel for Instagram.' },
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
        a: 'Videos, films and photographs: a promo video for NYS Baroque, ad creative made with AI, her own short films, student films she worked on, and her photography.',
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
