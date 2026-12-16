export interface SlideMeta {
  id: number
  title: string
  shortLabel: string
  pacing: string
  notes: string
}

export const SLIDES: readonly SlideMeta[] = [
  {
    id: 1,
    title: 'Title',
    shortLabel: 'One Dataset. A Thousand Possibilities.',
    pacing: '0:00 – 0:30',
    notes:
      "Hi everyone, and congratulations. You've made it to the last lecture. I'm Rufaro Mugabe from the Harare Institute of Technology. A year ago I was sitting exactly where you are now, in the September 2025 cohort, probably just as tired and just as unsure what all of this would lead to. Today I want to show you what it led to for me, and what it can lead to for you.",
  },
  {
    id: 2,
    title: "What I've been building",
    shortLabel: 'CTO, Afrainity Technologies',
    pacing: '0:30 – 1:00',
    notes:
      "After GCI, I became CTO of Afrainity Technologies. We build two products: Mutumwa AI, a customer service platform, and Dzidzo SMS, a school management system for schools in Zimbabwe. Today I'll focus on Dzidzo. We're now scaling, the schools keep growing, and the number of students in our system keeps rising.",
  },
  {
    id: 3,
    title: 'Experience with GCI World',
    shortLabel: '7,000+ participants. Employee Turnover.',
    pacing: '1:00 – 1:30',
    notes:
      'To explain how GCI shaped how we build, let me take you back to my cohort. More than 7,000 of us worked from the same dataset on employee turnover. Same rows, same columns. And yet we came back with completely different business proposals. Some of us looked at who leaves, some at why, and some at how to stop it before it happens.',
  },
  {
    id: 4,
    title: 'Key lesson',
    shortLabel: 'Same data, completely new ideas',
    pacing: '1:30 – 2:00',
    notes:
      "That was the moment it clicked for me. We can all share the same data and still come up with completely new ideas for our communities. The data doesn't decide the outcome. The questions you ask it do. And that's a skill you now have.",
  },
  {
    id: 5,
    title: 'Where GCI shows up',
    shortLabel: 'Clean → Ask → Decide',
    pacing: '2:00 – 2:30',
    notes:
      "Here's what surprised me. The things you've practised in this program, like cleaning data, asking sharp questions, and turning findings into a proposal, are exactly what I use at work every week. As our schools grew, we stopped guessing what to build next and started letting the data tell us.",
  },
  {
    id: 6,
    title: 'Our edge',
    shortLabel: 'We answer questions',
    pacing: '2:30 – 3:05',
    notes:
      "School management software is a crowded market in Zimbabwe. Most systems just store records and print reports. Our edge is that we analyse our clients' data and give them answers. How is this class doing compared with last term? Which students are at risk of dropping out? Why do some students not finish? Those are the same kinds of questions you've been answering here.",
  },
  {
    id: 7,
    title: 'Just like GCI',
    shortLabel: 'GCI ↔ Schools',
    pacing: '3:05 – 3:35',
    notes:
      "Think about it: GCI does this too. Every year it looks at its own data to understand why some participants don't finish and how to improve. We're doing the same thing for schools, and our clients can now see patterns in their own students that they never saw before.",
  },
  {
    id: 8,
    title: 'The new direction',
    shortLabel: 'Insight is the product',
    pacing: '3:35 – 4:05',
    notes:
      "In the AI era, building software that just saves and edits records isn't enough anymore. Anyone can build that. The value is in helping people understand what their data is telling them. That's where you come in, because that's exactly what you've just trained for.",
  },
  {
    id: 9,
    title: 'My ask to you',
    shortLabel: 'Pick one problem. Start.',
    pacing: '4:05 – 4:35',
    notes:
      "So here's my challenge to you. Don't let these skills stay in your notebooks. Look around your community, your school, your family's business, or a company you'd like to work for. Every one of them is sitting on data nobody is asking questions of. Pick one problem and start. It doesn't have to be big. Mine started with one dataset and one idea.",
  },
  {
    id: 10,
    title: 'Closing',
    shortLabel: 'Go find yours.',
    pacing: '4:35 – 5:00',
    notes:
      "One dataset can hold a thousand possibilities, and after today, you're one of the people who knows how to find them. I can't wait to see what you build. Thank you, and congratulations again.",
  },
] as const

export const TOTAL_SLIDES = SLIDES.length
