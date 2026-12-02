export type LineSlug = 'tecnologia' | 'crecimiento-personal' | 'idiomas'

export type Line = {
  slug: LineSlug
  name: string
  description: string
}

export type ArticleBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'ul'; items: string[] }

export type Article = {
  slug: string
  title: string
  excerpt: string
  body: ArticleBlock[]
  line: LineSlug
  date: string
  image: string
  imageAlt: string
}

export type Work = {
  slug: string
  title: string
  summary: string
  year: string
  image: string
  imageAlt: string
  body: string[]
  points: string[]
}

export const lines: Line[] = [
  {
    slug: 'tecnologia',
    name: 'Technology',
    description: 'Networks, automation, data, and the craft.',
  },
  {
    slug: 'crecimiento-personal',
    name: 'Personal growth',
    description: 'Habits, judgment, and how the work gets done.',
  },
  {
    slug: 'idiomas',
    name: 'Languages',
    description: 'Learning another language and keeping it.',
  },
]

export const articles: Article[] = [
  {
    slug: 'scatman-the-flaw-that-became-the-voice',
    title: 'Scatman: the flaw that became the voice',
    excerpt: 'John Larkin stuttered his whole life. At 52, the stutter was the reason the world listened.',
    body: [
      { type: 'p', text: 'John Paul Larkin stuttered since childhood. It was not something he could hide with practice or effort. When he spoke, the words got stuck, and the silence that followed weighed more than the attempt. For decades he lived with it as a burden, looking for ways to compensate for what he could not control.' },
      { type: 'p', text: 'What he did with that burden is what makes his story worth telling.' },
      { type: 'h2', text: 'The way out he found' },
      { type: 'p', text: 'Jazz gave him a path. Scat, the vocal technique where the voice mimics instruments with syllables that carry no fixed meaning, does not require words to arrive in order. Larkin stuttered when he spoke, but when he sang the syllables came out. He found that in music the flaw did not block anything — it was the style. He spent years playing small clubs, unknown outside those rooms. It was not a meteoric career. It was decades of work before anyone outside the bar heard him.' },
      { type: 'h2', text: 'At 52' },
      { type: 'p', text: 'In 1994 he released "Scatman (Ski-Ba-Bop-Ba-Dop-Bop)". He was 52. The song used exactly what had embarrassed him: the broken syllables, the interrupted rhythm, the sound of someone who does not finish the word. Only this time it was intentional, it was music, and it was heard around the world.' },
      { type: 'ul', items: ['He stuttered since childhood and carried it for decades as shame.', 'He found in scat a way of singing that did not block him.', 'He spent years in obscurity before his first wide release.', 'He was 52 when the world heard him for the first time.'] },
      { type: 'p', text: 'His story does not say that every flaw becomes a virtue with enough optimism. It says something more concrete: that it is worth looking for the place where what costs you fits in a way no one else can quite do. Larkin found it on stage. Not despite the stutter. With it.' },
    ],
    line: 'crecimiento-personal',
    date: 'December 1, 2026',
    image: '/covers/cover-scatman.jpg',
    imageAlt: 'A microphone on a stand against a light background, with a terracotta cable coiled at its base.',
  },
  {
    slug: 'habitos-para-una-vida-mejor',
    title: 'Habits for a better life',
    excerpt: 'A small habit, repeated, changes more than a plan that does not hold.',
    body: [
      { type: 'p', text: 'A habit that fits a real day lasts longer than a plan written for a perfect week. The plan is written on Sunday. The habit has to fit on Tuesday, when the day is already full.' },
      { type: 'p', text: 'Pick one, make it visible, and repeat it until it stops asking for a decision. If it still needs motivation every time, it is not a habit yet. It is a negotiation.' },
      { type: 'h2', text: 'What fits in a day' },
      { type: 'p', text: 'Size matters more than ambition. Ten minutes that happen fit. An ideal hour almost never does. Place matters too: the cup, the notebook, and the chair already set out save the first stumble.' },
      { type: 'ul', items: ['One gesture, not a list.', 'The same hour, or the same trigger.', 'Something you can see was done or not.', 'Seven days before adding another.'] },
      { type: 'p', text: 'When that gesture no longer asks permission, add the next one. Before that, adding is a polite way to quit.' },
    ],
    line: 'crecimiento-personal',
    date: 'October 10, 2026',
    image: '/covers/cover-habitos.jpg',
    imageAlt: 'A light desk with a cup, a closed notebook, and a terracotta pencil.',
  },
  {
    slug: 'automatizacion-de-redes',
    title: 'Network automation: ideas and tools',
    excerpt: 'The tool comes after naming the task that repeats.',
    body: [
      { type: 'p', text: 'Automation is useful when a task repeats, has a clear result, and doing it by hand is costly when it goes wrong. If it happens once a year, a checklist is enough. If it happens every morning, the flow pays for itself.' },
      { type: 'p', text: 'The first step is not the tool. It is naming the task in one sentence someone else could carry out without asking.' },
      { type: 'h2', text: 'Before choosing the tool' },
      { type: 'p', text: 'See what comes in, what goes out, and what happens if something fails. Without that, the script hides the mess instead of removing it.' },
      { type: 'ul', items: ['The task, said in one sentence.', 'The input and the output, concrete.', 'The case where you stop and tell someone.', 'Who looks at the result the next day.'] },
      { type: 'p', text: 'The tool comes after. It can be a script, a queue, or a scheduled message. The name does not matter if the path was already clear on a page.' },
    ],
    line: 'tecnologia',
    date: 'November 28, 2026',
    image: '/covers/cover-redes.jpg',
    imageAlt: 'Neat network cables and a dark switch with a terracotta tie.',
  },
  {
    slug: 'dejar-escrito-lo-resuelto',
    title: 'Write down what was fixed',
    excerpt: 'A short note, written when you finish, keeps you from repeating the same diagnosis.',
    body: [
      { type: 'p', text: 'The fix is not done when the service comes back. It is done when what failed and what was done are written down. Without that note, the next shift starts from zero and loses the same hour.' },
      { type: 'p', text: 'It does not need a report. It needs someone who was not there to follow the thread.' },
      { type: 'h2', text: 'Three lines' },
      { type: 'p', text: 'Symptom, cause, and change. If it does not fit in those three, the cause is not clear yet and the case should not be closed.' },
      { type: 'ul', items: ['Symptom: what the person saw, with the time.', 'Cause: what produced it, not what was suspected.', 'Change: what was touched and how it was checked.', 'Left open: what remains for later, if anything.'] },
      { type: 'p', text: 'Write the note when you finish, not the next day. By the next day it has mixed with another incident and the fine detail is gone.' },
    ],
    line: 'tecnologia',
    date: 'November 20, 2026',
    image: '/covers/cover-notas.jpg',
    imageAlt: 'A closed notebook and a pen on a light desk.',
  },
  {
    slug: 'una-hora-que-cabe',
    title: 'An hour that fits',
    excerpt: 'A real hour, at the same time, does more than a block that never starts.',
    body: [
      { type: 'p', text: 'The gap has to fit the day that already exists. An imaginary hour, placed after everything else, never arrives. An hour defended, at the same time, does.' },
      { type: 'p', text: 'This is not about doing more. It is about that hour not being negotiated every morning.' },
      { type: 'h2', text: 'How to defend it' },
      { type: 'p', text: 'Same time, same place, one task. The phone stays out. Everything else waits, even if it looks urgent. If the hour splits into three, there was no hour.' },
      { type: 'ul', items: ['Pick the time on a normal day, not a free one.', 'Write the task down before you start.', 'Stop when you finish, even if time is left.', 'Do not use the gap to catch up.'] },
      { type: 'p', text: 'After a few weeks you can see which work only moves there. That is the work the hour is for. The rest can live at the edges of the day.' },
    ],
    line: 'crecimiento-personal',
    date: 'November 12, 2026',
    image: '/covers/cover-hora.jpg',
    imageAlt: 'A chair by a window and a terracotta cup on the sill.',
  },
  {
    slug: 'el-puerto-que-falla',
    title: 'The port that fails',
    excerpt: 'Before replacing the equipment, look at the port, the cable, and the light.',
    body: [
      { type: 'p', text: 'A dark light does not yet say what broke. It can be the port, the cable, the far end, or the device that has not powered on. Replacing the whole unit is the expensive way out, and sometimes the wrong one.' },
      { type: 'p', text: 'Order saves the spare part. First, what you can look at without taking it apart.' },
      { type: 'h2', text: 'The order that avoids a useless swap' },
      { type: 'p', text: 'Port, cable, and far end. Try another port on the same device. If it lights there, the original port is the one. If not, change the cable. If that fails too, look at the other end.' },
      { type: 'ul', items: ['The port light: on, off, or blinking.', 'Another port on the same switch, with the same cable.', 'A cable known to be good.', 'The remote end, before asking for new equipment.'] },
      { type: 'p', text: 'When all four checks agree, then the device is the suspect. Until then, the fault is usually in the cheaper stretch.' },
    ],
    line: 'tecnologia',
    date: 'November 6, 2026',
    image: '/covers/cover-puerto.jpg',
    imageAlt: 'A switch port with a black cable half connected.',
  },
  {
    slug: 'un-diagrama-antes-del-comando',
    title: 'A diagram before the command',
    excerpt: 'If the flow does not fit on one page, it is not ready to automate.',
    body: [
      { type: 'p', text: 'Drawing the path forces you to see what comes in, what goes out, and where it stops. On the page the mess is visible. In the command, it hides behind a line that looks correct.' },
      { type: 'p', text: 'If the flow does not fit on one page, it is not ready. It does not need a formal diagram. Boxes and arrows that another person can read are enough.' },
      { type: 'h2', text: 'What the page has to show' },
      { type: 'p', text: 'The start, each decision, and the output. Also the place where you have to stop. A flow with no stop automates the mistake with the same discipline as the success.' },
      { type: 'ul', items: ['One box per step, with a verb.', 'The arrow for what comes in and what goes out.', 'The branch where a person is told.', 'The name of who confirms it came out right.'] },
      { type: 'p', text: 'The command comes after, copying the page. If writing it turns up a step that was not drawn, go back to the paper. Do not improvise in the terminal.' },
    ],
    line: 'tecnologia',
    date: 'November 2, 2026',
    image: '/covers/cover-diagrama.jpg',
    imageAlt: 'A page with a sketch of circles and lines, a pen, and a terracotta ruler.',
  },
  {
    slug: 'aprender-idiomas-online',
    title: 'Learning languages online',
    excerpt: 'A short session, with a sentence actually used, does more than a long list.',
    body: [
      { type: 'p', text: 'Short consistency and material you will actually open the next day. A long word list feels like study and is forgotten by Thursday. A sentence used in a real conversation stays.' },
      { type: 'p', text: 'A course helps if it has audio and a place to repeat. Reading the translation in the margin is not enough.' },
      { type: 'h2', text: 'A session that holds' },
      { type: 'p', text: 'Fifteen minutes are enough if they happen. Listen, repeat out loud, and use the sentence the same day, even in a note. What is not said is not learned.' },
      { type: 'ul', items: ['A short audio, not a whole lesson.', 'One sentence, repeated until it comes out on its own.', 'Use it that day, written or spoken.', 'The next day, the same sentence before the new one.'] },
      { type: 'p', text: 'Loose vocabulary can wait. First the ear and the full sentence. When that sentence comes out without looking, add another. Not before.' },
    ],
    line: 'idiomas',
    date: 'October 15, 2026',
    image: '/covers/cover-idiomas.jpg',
    imageAlt: 'An open notebook, a pencil, and headphones on a light desk.',
  },
  {
    slug: 'escuchar-antes-de-traducir',
    title: 'Listen before translating',
    excerpt: 'A sentence heard and repeated teaches more than a list translated in the margin.',
    body: [
      { type: 'p', text: 'Sound first. Then the sentence, said out loud. Translating word by word leaves the language on the page: you understand the text and cannot say anything when someone speaks.' },
      { type: 'p', text: 'Listening is not playing audio in the background. It is stopping on a sentence, repeating it, and only then looking at what it meant.' },
      { type: 'h2', text: 'The order of the sentence' },
      { type: 'p', text: 'Hear it whole. Mark where the ear hesitates. Repeat that part. The translation comes at the end, to confirm, not to replace the sound.' },
      { type: 'ul', items: ['One sentence, not a paragraph.', 'Repeat it without reading.', 'Write down only the word that did not come out.', 'Say it again when you close the session.'] },
      { type: 'p', text: 'If you can say the sentence without the page when you finish, the session worked. If you can only explain it in your usual language, it needed more ear and less dictionary.' },
    ],
    line: 'idiomas',
    date: 'September 20, 2026',
    image: '/covers/cover-escucha.jpg',
    imageAlt: 'Headphones on a closed book, next to a terracotta cup.',
  },
]

export const works: Work[] = [
  {
    slug: 'descubrasul',
    title: 'DescubraSul',
    summary: 'A web showcase. Each listing has its own page, its own text, and its own SEO.',
    year: '2026',
    image: '/works/work-descubrasul.jpg',
    imageAlt: 'A paper map on a table and a terracotta pin.',
    body: [
      'DescubraSul is a web showcase. Each place gets a page of its own, with the text written for that place.',
      'The other half of the work is the SEO of that page. The title and the description belong to the listing, and they say what the place actually is.',
    ],
    points: ['A web showcase', 'One page per place', 'Text written for that listing', 'SEO of its own: title and description'],
  },
  {
    slug: 'mikai',
    title: 'mikai.blog',
    summary: 'This site: a place to publish, moderated comments, and an archive meant to be read.',
    year: '2026',
    image: '/works/work-mikai.jpg',
    imageAlt: 'An open computer on a light desk, with a notebook and a pencil.',
    body: [
      'mikai.blog is this site. The texts are published here, a comment waits for review before it appears, and the archive is laid out to be read.',
      'Each published text has its own address. A draft stays on the writing side until it is published.',
    ],
    points: ['A page for each published text', 'Comments start as pending', 'An archive you can read through'],
  },
  {
    slug: 'automatizacion',
    title: 'Automation',
    summary: 'Flows for the tasks that repeat: the message goes out on its own once the step is named.',
    year: '2026',
    image: '/works/work-automatizacion.jpg',
    imageAlt: 'Cards in a row joined by a thread, the last one terracotta.',
    body: [
      'This is the work of naming a task that repeats. Once the step has a name, the message goes out on its own.',
      'The person sets the step, and the send happens from that name.',
    ],
    points: ['A repeated task, named', 'The next step runs from that name', 'The message goes out on its own'],
  },
  {
    slug: 'tablero',
    title: 'Data board',
    summary: 'A plain reading of what already happened, without a panel you have to decipher.',
    year: '2026',
    image: '/works/work-tablero.jpg',
    imageAlt: 'A page with bars drawn in pencil and a ruler on the desk.',
    body: [
      'A plain reading of what already happened. The figures stay in the order of the work, on a page you can read at a glance.',
      'The count that is already there is the page. The reading comes first.',
    ],
    points: ['What already happened', 'Figures in the order of the work', 'A page you can read at a glance'],
  },
  {
    slug: 'red',
    title: 'Network',
    summary: 'Cabling, switches, and a LAN or WLAN you can follow from end to end.',
    year: '2026',
    image: '/works/work-redes.jpg',
    imageAlt: 'A network panel with black cables and one terracotta cable.',
    body: [
      'Cabling, switches, and a LAN or WLAN you can follow from one end to the other.',
      'The path is the work: where the cable starts, which switch it meets, and where it arrives. The equipment includes Cisco, Mikrotik, and Alcatel-Lucent.',
    ],
    points: ['Cable and switch', 'LAN and WLAN', 'A path you can follow from end to end'],
  },
  {
    slug: 'servidores',
    title: 'Servers',
    summary: 'Windows servers and the care that keeps the environment standing.',
    year: '2026',
    image: '/works/work-servidores.jpg',
    imageAlt: 'A dark rack aisle with one warm light among the white ones.',
    body: [
      'Windows servers, and the care that keeps the environment standing.',
      'The work is knowing what is running, what needs an update, and what has to answer when someone asks for it.',
    ],
    points: ['Windows servers', 'What is running', 'An environment kept standing'],
  },
]

export function lineBySlug(slug: string) {
  return lines.find((line) => line.slug === slug)
}

export function articleBySlug(slug: string) {
  return articles.find((article) => article.slug === slug)
}

export function workBySlug(slug: string) {
  return works.find((work) => work.slug === slug)
}

export function articlesByLine(slug: string) {
  return articles.filter((article) => article.line === slug)
}

const months = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
]

function articleTimestamp(date: string) {
  const match = /^([A-Za-z]+) (\d{1,2}), (\d{4})$/.exec(date)
  if (!match) return 0
  return new Date(Number(match[3]), months.indexOf(match[1].toLowerCase()), Number(match[2])).getTime()
}

export function articlesByDate() {
  return [...articles].sort((a, b) => articleTimestamp(b.date) - articleTimestamp(a.date))
}
