// What the engine knows about behaviours. Pure data: no wording here is generated.
// place: where it happens. energy: 0 (none) to 1 (hard). hard: how much longer than a simple
// habit it takes to become automatic (Lally 2010 found about 1.5x for exercise).

const T = (verb, mins, tiny, unit = 'for {n} minutes') => ({
  tiny: { t: tiny, m: 1 },
  steps: mins.map(n => ({ t: `${verb} ${unit.replace('{n}', n)}`, m: n, n })),
  make: n => ({ t: `${verb} ${unit.replace('{n}', n)}`, m: n, n }), unit: 'min',
});
const C = (fmt, counts, per, tiny) => ({
  tiny: { t: tiny || fmt.replace('{n}', counts[0]), m: Math.max(1, Math.round(counts[0] * per)) },
  steps: (tiny ? counts : counts.slice(1)).map(n => ({ t: fmt.replace('{n}', n), m: Math.max(1, Math.round(n * per)), n })),
  make: n => ({ t: fmt.replace('{n}', n), m: Math.max(1, Math.round(n * per)), n }), unit: 'count',
});
const L = (...pairs) => ({
  tiny: { t: pairs[0][0], m: pairs[0][1] },
  steps: pairs.slice(1).map(([t, m]) => ({ t, m })), unit: null,
});

const B = [
  // Moving
  ['walk', 'Walk', 'move', 'walk|walking|steps|stroll|10k steps|step count', T('walk', [5, 10, 20, 30, 45], 'put on my shoes and step outside'),
    { place: 'out', energy: .35, hard: 1.5, audio: 1, prep: 'Leave your walking shoes beside the door', why: 'Needs no kit, no booking and no skill, so few things can stop it.' }],
  ['run', 'Run', 'move', 'run|running|jog|jogging|marathon|5k|10k run|couch to 5k', T('run', [5, 10, 20, 30, 45], 'put on my running shoes and step outside'),
    { place: 'out', energy: .8, hard: 1.5, audio: 1, prep: 'Set out your running clothes and shoes the night before', why: 'A direct route to stamina, but it asks for energy at the moment you start.' }],
  ['strength', 'Strength training at home', 'move', 'strength|push ups|pushups|push-ups|squats|bodyweight|muscle|stronger|dumbbells|calisthenics|pull ups|plank', C('do {n} push-ups or squats', [2, 5, 10, 20, 40], .15),
    { place: 'home', energy: .7, hard: 1.5, audio: 1, prep: 'Clear the patch of floor you will use and leave a mat on it', why: 'Happens where you already are, so there is no journey to talk yourself out of.' }],
  ['gym', 'Go to the gym', 'move', 'gym|weights|lift weights|lifting|workout|work out|training session', L(['put on my gym clothes', 2], ['go to the gym and do one exercise', 25], ['do a 30-minute gym session', 50], ['do a 45-minute gym session', 70], ['do a full hour at the gym', 90]),
    { place: 'gym', energy: .8, hard: 1.5, audio: 1, prep: 'Pack your gym bag and leave it by the door', why: 'Strong results, but travel and kit give it more places to fail.' }],
  ['yoga', 'Yoga or stretching', 'move', 'yoga|stretch|stretching|flexible|flexibility|mobility|back pain|surya namaskar|pilates', T('stretch', [5, 10, 20, 30], 'do one long stretch'),
    { place: 'home', energy: .35, hard: 1.2, prep: 'Leave the mat unrolled where you will see it', why: 'Gentle enough to survive a tired day.' }],
  ['cycle', 'Cycle', 'move', 'cycle|cycling|bike|biking', T('cycle', [10, 20, 30, 45], 'get the bike out and ride to the end of the road'),
    { place: 'out', energy: .65, hard: 1.5, prep: 'Pump the tyres and leave the helmet on the handlebars', why: 'Can replace a trip you already make.' }],
  ['sport', 'Play a sport', 'move', 'sport|cricket|football|badminton|tennis|basketball|swim|swimming|volleyball|climbing|boxing|dance|dancing', L(['get my sports kit on', 3], ['practise for 10 minutes', 10], ['practise for 30 minutes', 30], ['play for an hour', 60]),
    { place: 'out', energy: .75, hard: 1.5, prep: 'Pack your kit the night before', why: 'Enjoyment and other people both help a habit last.' }],
  ['breaks', 'Stand up and move during work', 'move', 'sit too much|sitting|posture|desk breaks|stand up|stand more|sedentary', L(['stand up once', 1], ['stand and move for 2 minutes', 2], ['walk around for 5 minutes', 5]),
    { place: 'desk', energy: .1, hard: 1, anchors: ['lunch', 'deskstart', 'workend', 'breakfast', 'coffee'], prep: 'Keep your water bottle out of reach so you must stand to get it', why: 'Very small, so it is easy to repeat.' }],
  // Eating and drinking
  ['water', 'Drink more water', 'eat', 'water|hydrate|hydrated|hydration|drink more', L(['take three sips of water', 1], ['drink one glass of water', 1], ['drink two glasses of water', 2]),
    { place: 'any', energy: .02, hard: .8, prep: 'Leave a filled glass or bottle where you will be standing', why: 'The simplest habit on this list. Simple habits set fastest.' }],
  ['fruitveg', 'Eat vegetables or fruit', 'eat', 'vegetables|veggies|veg|fruit|fruits|salad|eat healthy|healthier|eat better|greens|healthy food|diet|nutrition', L(['eat one bite of fruit or veg first', 1], ['eat one portion of fruit or veg first', 4], ['fill half the plate with veg', 8]),
    { place: 'kitchen', energy: .1, hard: 1, anchors: ['breakfast', 'lunch', 'dinner'], sit: 1, prep: 'Wash and cut it ahead, and keep it at eye level', why: 'Adds something instead of forbidding something, and rides on a meal you eat anyway.' }],
  ['cook', 'Cook at home', 'eat', 'cook|cooking|meal prep|home food|home cooked|eating out less', L(['put one ingredient on the counter', 1], ['cook one simple dish', 20], ['cook a full meal', 40]),
    { place: 'kitchen', energy: .5, hard: 1.4, audio: 1, win: [16, 21], prep: 'Pick the dish and check the ingredients in the morning', why: 'Decides several food choices at once.' }],
  ['breakfast', 'Eat a proper breakfast', 'eat', 'breakfast|skip breakfast|protein', L(['eat one thing with protein', 3], ['eat a sit-down breakfast', 12]),
    { place: 'kitchen', energy: .1, hard: 1, anchors: ['wake', 'brusham', 'shower', 'coffee'], prep: 'Put the bowl and spoon out the night before', why: 'Happens at one fixed time in one fixed place.' }],
  // Sleep
  ['winddown', 'Start winding down on time', 'sleep', 'sleep|sleep better|insomnia|tired|sleep early|bed earlier|bedtime|rest|sleep schedule|fall asleep', L(['dim the lights', 1], ['dim the lights and put screens away 15 minutes before bed', 15], ['put screens away 30 minutes before bed', 30], ['put screens away an hour before bed', 60]),
    { place: 'home', energy: .1, hard: 1.2, anchors: ['dinner', 'dishes', 'brushpm', 'prayerpm'], prep: 'Put the charger in another room', why: 'You cannot order yourself to sleep, but you can control what happens just before it.' }],
  ['wakefixed', 'Get up at the same time', 'sleep', 'wake up|wake early|waking up|get up early|morning person|5am|6am|early riser|snooze|oversleep', L(['put both feet on the floor', 1], ['get up and open the curtains', 2], ['get up and stand in daylight for 5 minutes', 5]),
    { place: 'bed', energy: .3, hard: 1.2, anchors: ['alarm'], prep: 'Put the alarm across the room', why: 'A fixed wake time is easier to control than a fixed sleep time.' }],
  // Mind
  ['meditate', 'Meditate', 'mind', 'meditate|meditation|mindfulness|mindful|calm|headspace', T('meditate', [2, 5, 10, 20], 'sit down and take three slow breaths'),
    { place: 'home', energy: .15, hard: 1.1, prep: 'Leave the cushion or chair in position', why: 'Short sessions still count as practice.' }],
  ['breathe', 'Slow breathing', 'mind', 'stress|stressed|anxious|anxiety|panic|breathing|relax|overwhelmed|pranayama', L(['take three slow breaths', 1], ['breathe slowly for 2 minutes', 2], ['breathe slowly for 5 minutes', 5]),
    { place: 'any', energy: .02, hard: .9, prep: 'Pick the chair you will sit in', why: 'Works anywhere and takes a minute, so it is there when you need it.' }],
  ['journal', 'Write a journal', 'mind', 'journal|journaling|diary|reflect|reflection|mental health|feelings', L(['write one sentence', 1], ['write for 5 minutes', 5], ['write one page', 12]),
    { place: 'home', energy: .2, hard: 1, prep: 'Leave the notebook open with the pen on it', why: 'One sentence is a real entry, so a bad day does not break it.' }],
  ['gratitude', 'Note something good', 'mind', 'gratitude|grateful|thankful|happier|happy|positive|appreciate', L(['name one good thing from today', 1], ['write down three good things', 3]),
    { place: 'any', energy: .05, hard: .9, prep: 'Keep a notepad where you will be', why: 'Quick, and often pleasant in itself, which helps it repeat.' }],
  // Learning and work
  ['read', 'Read', 'learn', 'read|reading|books|book|novel|more books', C('read {n} pages', [2, 5, 10, 20, 30], 1.6),
    { place: 'home', energy: .25, hard: 1, prep: 'Leave the book on your pillow or chair, open at your page', why: 'Two pages often turn into ten, and two still count.' }],
  ['study', 'Study', 'learn', 'study|studying|exam|exams|grades|marks|revision|revise|homework|jee|neet|upsc|gate|cat exam|syllabus|gpa|college work|thesis|dissertation|procrastinating studying', T('study', [10, 25, 45, 60, 90], 'open my notes and read one line'),
    { place: 'desk', energy: .6, hard: 1.4, prep: 'Before you stop, leave the next page open and the phone in another room', why: 'Starting is the hard part, so the plan is built around starting.' }],
  ['recall', 'Test yourself on what you learned', 'learn', 'memorise|memorize|flashcards|anki|remember more|recall|quiz myself', C('answer {n} flashcards', [3, 10, 20, 40], .35),
    { place: 'any', energy: .4, hard: 1.1, prep: 'Put the flashcard app on your first screen', why: 'Short and countable, so you always know when you are done.' }],
  ['language', 'Practise a language', 'learn', 'language|spanish|french|german|japanese|hindi|kannada|tamil|english|korean|mandarin|sanskrit|duolingo|vocabulary', T('practise the language', [5, 10, 20, 30], 'say one sentence in the language'),
    { place: 'any', energy: .35, hard: 1.1, prep: 'Leave the lesson open for tomorrow', why: 'Frequent short practice fits a daily cue well.' }],
  ['code', 'Practise coding', 'learn', 'code|coding|programming|leetcode|python|javascript|developer|side project|dsa', T('code', [10, 25, 45, 60], 'open the project and write one line'),
    { place: 'desk', energy: .6, hard: 1.3, prep: 'End each session by writing a note on the very next step', why: 'A clear next step removes the slow start.' }],
  ['write', 'Write', 'make', 'write|writing|novel writing|blog|essay|screenplay|author|newsletter|article', C('write {n} words', [30, 100, 250, 500, 1000], .05, 'open the draft and write one sentence'),
    { place: 'desk', energy: .55, hard: 1.3, prep: 'Stop mid-sentence so tomorrow has an easy start', why: 'A word count tells you when you are allowed to stop.' }],
  ['music', 'Practise music', 'make', 'guitar|piano|music|instrument|violin|drums|singing|sing|tabla|flute|keyboard practice|practice music', T('practise', [5, 10, 20, 30, 45], 'pick up the instrument and play one phrase'),
    { place: 'home', energy: .4, hard: 1.2, prep: 'Keep the instrument on a stand, out of its case', why: 'An instrument in view is its own reminder.' }],
  ['art', 'Draw or make something', 'make', 'draw|drawing|paint|painting|sketch|creative|art|craft|photography|design practice', T('draw', [5, 10, 20, 30], 'make one mark on the page'),
    { place: 'home', energy: .3, hard: 1.1, prep: 'Leave the sketchbook open with a pencil on it', why: 'Enjoyable, and enjoyment is linked with stronger habits.' }],
  ['firsttask', 'Start with the most important task', 'work', 'productive|productivity|focus|focused|deep work|procrastinate|procrastination|procrastinating|concentrate|distracted|discipline|disciplined|lazy|motivated', T('work on my most important task', [5, 15, 25, 50, 90], 'write down my most important task'),
    { place: 'desk', energy: .6, hard: 1.3, win: [6, 14], prep: 'Write tomorrow’s first task on paper before you stop today', why: 'One decision, made the day before, replaces a morning of deciding.' }],
  ['plan', 'Plan the day', 'work', 'plan my day|planning|organised|organized|organise|to-do|todo|time management|schedule', L(['write down one thing that matters today', 1], ['write my three priorities', 3], ['plan the whole day', 10]),
    { place: 'desk', energy: .15, hard: 1, prep: 'Keep one notebook for this and leave it open', why: 'Takes three minutes and shapes the rest of the day.' }],
  ['apply', 'Work on job applications', 'work', 'job|job applications|internship|apply for jobs|resume|career|networking|placement', L(['open one job listing', 2], ['improve one part of one application', 15], ['finish one application', 40]),
    { place: 'desk', energy: .6, hard: 1.4, prep: 'Save tomorrow’s listing in an open tab', why: 'Measures what you control, which is the sending and not the reply.' }],
  // Body care and home
  ['floss', 'Floss', 'care', 'floss|flossing|teeth|dental|gums', L(['floss one tooth', 1], ['floss all my teeth', 2]),
    { place: 'bath', energy: .03, hard: .9, anchors: ['brushpm', 'brusham'], prep: 'Put the floss on top of your toothbrush', why: 'In one trial, flossing after brushing tended to form a stronger habit than flossing before.' }],
  ['skincare', 'Skincare', 'care', 'skincare|skin care|sunscreen|moisturiser|moisturizer|acne|face wash', L(['put sunscreen or moisturiser on', 1], ['do my full skincare routine', 5]),
    { place: 'bath', energy: .05, hard: .9, anchors: ['brushpm', 'brusham', 'shower'], prep: 'Keep the products beside your toothbrush', why: 'Sits next to something you already do at the sink.' }],
  ['meds', 'Take a prescribed medicine or supplement', 'care', 'medicine|medication|meds|tablet|tablets|pill|pills|vitamin|vitamins|supplement|supplements|insulin|inhaler', L(['take it exactly as prescribed', 1]),
    { place: 'any', energy: 0, hard: .8, whole: 1, anchors: ['breakfast', 'brusham', 'dinner', 'brushpm', 'coffee', 'lunch'], prep: 'Use a pill box with the days marked, kept where the cue happens', why: 'The dose never shrinks or grows. Only the cue and reminders change.' }],
  ['tidy', 'Tidy up', 'home', 'tidy|clean|cleaning|declutter|messy|clutter|laundry|dishes|room clean|make my bed', T('tidy', [5, 10, 20], 'put one thing away'),
    { place: 'home', energy: .3, hard: 1.1, audio: 1, prep: 'Put a basket where the clutter collects', why: 'You can see the result at once, which is its own reward.' }],
  // People and money
  ['call', 'Keep in touch with someone', 'people', 'call my|family|parents|mom|mum|dad|friends|lonely|keep in touch|social|relationships|relationship|grandparents', L(['send one message to someone I care about', 1], ['call one person for 5 minutes', 5], ['have a proper catch-up call', 20]),
    { place: 'any', energy: .25, hard: 1.1, prep: 'Decide who tomorrow’s person is today', why: 'A message is enough to keep the thread going.' }],
  ['spend', 'Track spending', 'money', 'money|save money|saving|savings|budget|budgeting|spending|expenses|finance|finances|broke|invest', L(['write down my last purchase', 1], ['log everything I spent today', 3], ['log today and check the week’s total', 6]),
    { place: 'any', energy: .1, hard: 1, win: [18, 23], prep: 'Put the notes app or budget sheet on your first screen', why: 'Tracking progress is one of the better supported ways to move a goal.' }],
  ['pray', 'Prayer or spiritual practice', 'mind', 'pray|prayer|puja|spiritual|namaz|gita|bible|quran|scripture|chant', L(['say one line of prayer', 1], ['pray for 5 minutes', 5], ['do my full practice', 15]),
    { place: 'home', energy: .1, hard: 1, prep: 'Keep the space ready the night before', why: 'Often tied to a fixed time and place already.' }],
];
export const BEHAVIOURS = B.map(([id, name, domain, kw, ladder, o]) => ({ id, name, domain, kw: kw.split('|'), ladder, kind: 'build', ...o }));

// Habits to replace. fn = what the habit tends to give people, best guess first.
const K = [
  ['scroll', 'Scrolling on the phone', 'scroll|scrolling|phone|instagram|tiktok|reels|shorts|social media|screen time|twitter|doomscrolling|doomscroll|reddit|facebook|snapchat', ['stimulation', 'escape', 'winding'], ['bored', 'inbed', 'wakingup', 'tasks', 'stress'],
    ['Log out of the app and delete it from the phone, keeping it on a computer only', 'Charge the phone in another room']],
  ['video', 'Watching too much video', 'youtube|netflix|binge|binge watching|tv|television|series|anime|streaming', ['stimulation', 'escape', 'winding'], ['bored', 'afterdinner', 'tasks', 'homealone'],
    ['Turn off autoplay and sign out after each use', 'Keep the remote or laptop in a closed cupboard']],
  ['game', 'Gaming too long', 'gaming|video games|games|bgmi|pubg|valorant|playstation|xbox', ['stimulation', 'escape', 'connection'], ['bored', 'gethome', 'tasks', 'stress'],
    ['Unplug the console and put the controller away after each session', 'Uninstall the game you open without thinking']],
  ['snack', 'Snacking when not hungry', 'snack|snacking|junk food|junk|chips|sweets|sugar|chocolate|candy|overeating|emotional eating|late night eating|midnight snack', ['comfort', 'stimulation', 'mouth'], ['bored', 'stress', 'afterdinner', 'seeit'],
    ['Move the snacks out of sight, in a high cupboard and a sealed box', 'Buy single portions, not large packs']],
  ['order', 'Ordering food in', 'ordering food|order in|swiggy|zomato|takeaway|takeout|fast food|uber eats|doordash', ['comfort', 'energy'], ['gethome', 'tired', 'stress'],
    ['Delete the saved card and the app', 'Keep two easy meals ready in the freezer']],
  ['soda', 'Sugary drinks', 'soda|coke|cola|soft drinks|soft drink|energy drinks|energy drink|red bull|sugary drinks|pepsi', ['mouth', 'energy'], ['seeit', 'tasks', 'afterdinner'],
    ['Stop keeping it at home, so having one means going out', 'Keep cold sparkling water where the soda was']],
  ['smoke', 'Smoking', 'smoke|smoking|cigarettes|cigarette|cigs|tobacco|gutka', ['mouth', 'escape', 'hands'], ['coffee', 'stress', 'friends', 'afterdinner'],
    ['Get rid of lighters and packs from your bag, car and home', 'Take breaks somewhere you have never smoked'], { care: 'nicotine' }],
  ['vape', 'Vaping', 'vape|vaping|juul|e-cigarette|nicotine|hookah', ['mouth', 'escape', 'hands'], ['bored', 'stress', 'friends', 'tasks'],
    ['Leave the vape in another room or give it to someone', 'Stop carrying it outside'], { care: 'nicotine' }],
  ['alcohol', 'Drinking alcohol', 'alcohol|drinking|beer|wine|drunk|whisky|booze|drink less', ['escape', 'connection', 'winding'], ['gethome', 'friends', 'stress', 'afterdinner'],
    ['Stop keeping it at home', 'Choose your first drink before you go out, and make it alcohol-free'], { care: 'alcohol' }],
  ['caffeine', 'Late caffeine', 'caffeine|coffee|too much coffee|chai|too much tea', ['energy', 'comfort'], ['tasks', 'tired', 'lunchdone'],
    ['Put the coffee away after lunch and leave decaf or herbal tea out', 'Carry water to the places where you usually get coffee']],
  ['nails', 'Biting nails or picking', 'nail biting|bite my nails|biting nails|nails|skin picking|picking|hair pulling|fidget', ['hands', 'escape'], ['stress', 'bored', 'tasks', 'tv'],
    ['Keep nails short and use a bitter polish', 'Keep something to hold in every place you do it']],
  ['latebed', 'Staying up too late', 'stay up late|staying up|sleep late|late nights|sleeping late|up late|revenge bedtime', ['winding', 'escape', 'stimulation'], ['inbed', 'onemore', 'tv'],
    ['Set the lights or router to switch off at a fixed time', 'Charge the phone outside the bedroom']],
  ['buy', 'Impulse buying', 'impulse buying|impulse buy|shopping|online shopping|buying things|overspending|spending too much|amazon', ['stimulation', 'comfort'], ['bored', 'stress', 'seeit', 'inbed'],
    ['Remove saved cards and turn off one-tap checkout', 'Unsubscribe from sale emails']],
  ['porn', 'Watching porn', 'porn|pornography|nsfw', ['escape', 'stimulation', 'winding'], ['inbed', 'homealone', 'bored', 'stress'],
    ['Keep the phone and laptop out of the bedroom', 'Turn on a site blocker and let someone else hold the code']],
  ['snoozing', 'Hitting snooze', 'hitting snooze|hit snooze', ['energy'], ['alarm'],
    ['Put the alarm across the room', 'Leave the curtains slightly open']],
  ['negative', 'Harsh self-talk', 'overthinking|overthink|negative thoughts|self talk|self-talk|complaining|worrying|worry', ['escape', 'comfort'], ['stress', 'inbed', 'homealone'],
    ['Keep a notepad where it usually happens, so the thought has somewhere to go', 'Set one ten-minute worry slot in the afternoon']],
];
const REPLACE = {
  stimulation: ['stand up and walk to the nearest window for one minute', 'read two pages of the book beside me', 'do ten squats'],
  comfort: ['make a hot drink and sit with it', 'put on one song I love and only listen', 'take six slow breaths'],
  escape: ['write down the one thing on my mind', 'take six slow breaths', 'walk outside for two minutes'],
  connection: ['send a voice note to one friend', 'ask someone a question and listen', 'call one person'],
  mouth: ['drink a glass of cold water', 'chew a piece of gum', 'eat a few nuts or a piece of fruit'],
  hands: ['hold a smooth stone or pen', 'press my palms together for ten seconds', 'squeeze a stress ball ten times'],
  energy: ['step outside into the light for two minutes', 'drink a glass of cold water', 'splash cold water on my face'],
  winding: ['read two pages of a paper book', 'put on quiet music and dim the lights', 'stretch on the floor for two minutes'],
};
export const FUNCTIONS = {
  stimulation: 'It gives me something to do', comfort: 'It comforts me', escape: 'It takes my mind off things', connection: 'It connects me to people',
  mouth: 'I like the taste or the feel', hands: 'It keeps my hands busy', energy: 'It wakes me up', winding: 'It helps me switch off',
};
export { REPLACE };
export const BREAKS = K.map(([id, name, kw, fn, cues, barriers, o]) => ({ id, name, kw: kw.split('|'), fn, cues, barriers, kind: 'break', domain: 'replace', place: 'any', energy: .2, hard: 1.3, ...(o || {}) }));

export const BREAK_CUES = {
  bored: ['I notice I am bored', 'When I am bored'], stress: ['I notice I am tense or upset', 'When I am stressed or upset'], inbed: ['I get into bed', 'In bed at night'],
  wakingup: ['I wake up', 'Right after waking'], tasks: ['I stop between two tasks', 'Between tasks'], afterdinner: ['I have just finished dinner', 'After dinner'],
  lunchdone: ['I have just finished lunch', 'After lunch'], gethome: ['I walk in through my front door', 'When I get home'], homealone: ['I find myself home alone with nothing on', 'When I am home alone'],
  seeit: ['I see it in front of me', 'When I see it'], coffee: ['I have a coffee or tea in my hand', 'With coffee or tea'], friends: ['someone offers me one', 'When others are doing it'],
  tired: ['I feel drained', 'When I am worn out'], tv: ['I sit down in front of a screen', 'In front of a screen'], onemore: ['I hear myself think “just one more”', 'When I think “one more”'],
  alarm: ['my alarm goes off', 'When the alarm rings'],
};

// Moments in a day that can hold a new habit. end = clear finish (the best attachment point).
export const ANCHORS = [
  ['alarm', 'Alarm rings', 'my alarm goes off', 'bed', '06:55', 1],
  ['wake', 'Get out of bed', 'I have just got out of bed', 'bed', '07:00', .8],
  ['brusham', 'Brush teeth (morning)', 'I have just finished brushing my teeth in the morning', 'bath', '07:15', 1],
  ['coffee', 'Morning tea or coffee', 'I have just finished my morning tea or coffee', 'kitchen', '07:30', .9],
  ['shower', 'Shower', 'I have just stepped out of the shower', 'bath', '07:45', .9],
  ['prayeram', 'Morning prayer', 'I have just finished my morning prayer', 'home', '07:40', 1],
  ['breakfast', 'Breakfast', 'I have just finished breakfast', 'kitchen', '08:15', .9],
  ['leave', 'Leave home', 'I have just locked my front door', 'out', '09:00', .8],
  ['deskstart', 'Sit down to work or study', 'I have just sat down at my desk', 'desk', '09:30', .8],
  ['lunch', 'Lunch', 'I have just finished lunch', 'any', '13:00', .9],
  ['workend', 'Finish work or classes', 'I have just packed up for the day', 'desk', '17:30', .9],
  ['gethome', 'Arrive home', 'I have just walked in through my front door', 'home', '18:30', .9],
  ['dinner', 'Dinner', 'I have just finished dinner', 'kitchen', '20:30', .9],
  ['dishes', 'Wash up after dinner', 'I have just put the last dish away', 'kitchen', '21:00', 1],
  ['prayerpm', 'Evening prayer', 'I have just finished my evening prayer', 'home', '19:30', 1],
  ['brushpm', 'Brush teeth (night)', 'I have just finished brushing my teeth at night', 'bath', '22:30', 1],
  ['bed', 'Get into bed', 'I have just got into bed', 'bed', '23:00', .8],
].map(([id, label, clause, place, time, end]) => ({ id, label, clause, place, time, end }));
const AFTER = { alarm: 'your alarm', wake: 'getting out of bed', brusham: 'brushing your teeth in the morning', coffee: 'your morning tea or coffee', shower: 'your shower', prayeram: 'morning prayer', breakfast: 'breakfast', leave: 'leaving home', deskstart: 'sitting down at your desk', lunch: 'lunch', workend: 'packing up for the day', gethome: 'arriving home', dinner: 'dinner', dishes: 'washing up', prayerpm: 'evening prayer', brushpm: 'brushing your teeth at night', bed: 'getting into bed' };
export const after = (id, me) => me ? (AFTER[id] || 'your next cue').replace(/\byour\b/g, 'my') : AFTER[id] || 'your next cue';
export const DEFAULT_ANCHORS = ['wake', 'brusham', 'breakfast', 'lunch', 'gethome', 'dinner', 'brushpm'];
export const SIT = { breakfast: 'I sit down to breakfast', lunch: 'I sit down to lunch', dinner: 'I sit down to dinner' };

// Vague or outcome goals, turned into behaviours a person can actually do.
export const OUTCOMES = [
  ['get fit|fitness|fit|healthy|healthier|be healthier|exercise|exercise more|active|in shape|stamina|get healthy|health', ['walk', 'strength', 'run', 'gym', 'yoga'], 'Fitness is a result. These are the actions that produce it.'],
  ['lose weight|weight|fat|belly|slim|kg|kilos|pounds|lbs|skinny|abs', ['walk', 'fruitveg', 'strength', 'cook', 'water'], 'Weight is a result you cannot do on a Tuesday. These are actions you can. None of them asks you to eat less.'],
  ['gain weight|bulk|build muscle|gain muscle', ['strength', 'gym', 'breakfast', 'cook'], 'Muscle is a result. These are the actions behind it.'],
  ['sleep|sleep better|insomnia|tired|rest|exhausted|energy|more energy', ['winddown', 'wakefixed', 'walk', 'caffeine'], 'Sleep cannot be forced, so these work on what comes before it.'],
  ['grades|marks|exam|exams|topper|rank|pass|gpa', ['study', 'recall', 'firsttask'], 'A grade is a result. These are the sessions that earn it.'],
  ['stress|stressed|anxious|anxiety|calm|overwhelmed|burnout|burnt out', ['breathe', 'walk', 'journal', 'meditate'], 'These are small, repeatable ways to bring the pressure down.'],
  ['happy|happier|mood|positive|better person|better life|improve myself|self improvement|glow up|better', ['walk', 'call', 'gratitude', 'journal', 'read'], 'That is a wide goal, so pick the one action you would be glad to repeat.'],
  ['productive|productivity|discipline|disciplined|focus|lazy|procrastinate|procrastinating|procrastination|procrastinator', ['firsttask', 'plan', 'study', 'scroll'], 'Discipline is mostly a good cue and an easy start. These give you both.'],
  ['save money|money|savings|rich|broke|debt', ['spend', 'buy', 'cook', 'order'], 'Money grows from repeated small choices. These are the ones that repeat most.'],
  ['confident|confidence|social skills|shy|lonely|friends', ['call', 'sport', 'journal'], 'Confidence tends to follow practice. These give you practice.'],
  ['learn|smarter|skill|knowledge|intelligent', ['read', 'recall', 'language', 'code'], 'Pick the one closest to what you want to know.'],
].map(([kw, ids, why]) => ({ kw: kw.split('|'), ids, why }));

const ALL = new Map([...BEHAVIOURS, ...BREAKS].map(b => [b.id, b]));
export const byId = id => ALL.get(id);
export const anchorById = id => ANCHORS.find(a => a.id === id);
export { T, C, L };
