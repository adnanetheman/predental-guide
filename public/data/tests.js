// The Tests page: which school takes which test, plus study resources.

// ---------- tests page ----------
// How each school treats each test, from the school data above (Admissions test and Other steps).
// req: required. acc: accepted as one of the tests the school takes. no: not used or not accepted.
// ns: a DAT is required but the page doesn't say which. nm: not mentioned on the pages checked.
// Order: [Canadian DAT, American DAT, Casper].
const TT = {
  toronto:['acc','acc','req'], western:['acc','acc','req'], mcgill:['no','no','req'], montreal:['no','no','no'],
  laval:['req','nm','req'], dal:['ns','ns','nm'], manitoba:['req','no','nm'], sask:['req','nm','nm'], alberta:['req','no','req'], ubc:['acc','acc','nm'],
  tcd:['no','no','nm'], ucc:['no','no','nm'],
  adelaide:['nm','nm','nm'], griffith:['nm','nm','nm'], jcu:['nm','nm','nm'], latrobe:['nm','nm','nm'], uq:['nm','nm','nm'], otago:['nm','nm','nm'],
  melbourne:['acc','acc','nm'], sydney:['acc','acc','nm'], uwa:['acc','acc','nm'],
  bu:['acc','acc','nm'], columbia:['acc','acc','nm'], creighton:['acc','acc','nm'], harvard:['acc','acc','nm'], howard:['acc','acc','nm'], iowa:['acc','acc','nm'],
  llu:['acc','acc','nm'], marquette:['acc','acc','nm'], nyu:['acc','acc','nm'], pacific:['acc','acc','nm'], roseman:['acc','acc','nm'], temple:['acc','acc','nm'],
  tufts:['acc','acc','nm'], buffalo:['acc','acc','nm'], udm:['acc','acc','nm'], umn:['acc','acc','nm'], penn:['acc','acc','nm'], vcu:['acc','acc','nm']
};
const TKEYS = ['cdat','adat','casper'];
const ttOf = (s, k) => (TT[s.id]||[])[TKEYS.indexOf(k)] || 'nm';
const TESTS_CHECKED = 'December 20, 2026';
const CDA_GUIDE = ['CDA: DAT Candidate Guide (updated January 2026)','https://media.cda-adc.ca/legacy-assets/_files/becoming/dat/documents/DAT_Candidate_Guide.pdf'];
const CDA_FAQ = ['CDA: DAT questions and answers','https://www.cda-adc.ca/for-prospective-dentists/dat/faqs'];
const CDA_SCALE = ['CDA: DAT score scale','https://media.cda-adc.ca/legacy-assets/_files/becoming/dat/student_download/DAT-Score-Scale.pdf'];
const CDA_SCH = ['CDA: DAT information','https://www.cda-adc.ca/for-prospective-dentists/dat'];
const ADA_MAIN = ['ADA: Dental Admission Test','https://www.ada.org/education/testing/exams/dental-admission-test-dat'];
const ADA_GUIDE = ['ADA: 2026 DAT Candidate Guide','https://www.ada.org/-/media/project/ada-organization/ada/ada-org/files/education/2026_dat_candidate_guide.pdf'];
const AC_MAIN = ['Acuity Insights: Casper','https://acuityinsights.app/casper/'];
const AC_STEPS = ['Acuity Insights: Casper step by step (2026)','https://acuityinsights.app/wp-content/uploads/2026/11/Casper-Step-by-Step-2026.pdf'];
const AC_DATES = ['Acuity Insights: test dates and times','https://my.acuityinsights.app/dates-times'];
const AC_PREP = ['Acuity Insights: Casper test prep','https://acuityinsights.app/test-prep-casper/'];
// r: resource. g: official, free or paid. ty: kind. p: price as published, or why there is none. rec: "Recommended by students" tag, to add later from club feedback.
const TESTS = [
 {id:'casper', name:'Casper', by:'Acuity Insights', short:'Casper',
  rows:[
   ['What it is','An online test where you respond to everyday scenarios, by recording short videos for some and typing answers for others. Acuity Insights calls it an open-response situational judgment test.'],
   ['What it measures','Social intelligence and professionalism, according to Acuity Insights.'],
   ['Sections and format',['Video-response section: 4 scenarios, with 2 questions each and 1 minute to record each answer.','Typed-response section: 7 scenarios, with 2 questions each and 3.5 minutes to type both answers.','11 scenarios in all, with optional breaks.']],
   ['Length','About 65 to 85 minutes, including the optional breaks.'],
   ['Scoring','Human raters score your answers. Programs get your results about 2 to 3 weeks after the test, and you get yours as a quartile about 4 to 5 weeks after.'],
   ['When and where','Online, on a date and time you book, from your own computer with a webcam and microphone. You take it alone, and it\u2019s proctored. Acuity lists dates and times by country and test type.'],
   ['How to register','Make an Acuity Insights account, with a government-issued photo ID, and book at least 3 days before your test date. Acuity\u2019s 2026 step-by-step guide lists a $20 fee to reschedule.'],
   ['Cost','Not confirmed. Acuity shows its fees only after you sign in and choose your country and test, so they aren\u2019t listed here. Acuity says fees aren\u2019t refundable.'],
   ['How long results count','One admissions cycle, for one test type. You can take it once per test type in each cycle.']],
  src:[AC_MAIN, AC_STEPS, AC_DATES],
  res:[
   {n:'Casper practice test', u:AC_PREP[1], g:'official', ty:'Official practice', p:'Free', l:'An unscored practice test in your Acuity account that you can take as many times as you like.'},
   {n:'Your Essential Guide to Casper', u:AC_PREP[1], g:'official', ty:'Official guide', p:'Free', l:'Acuity\u2019s own guide to the test format and what to expect on test day.'}],
  resNote:'Acuity Insights says it isn\u2019t affiliated with any third-party prep company, doesn\u2019t endorse them, and that prep courses aren\u2019t needed. So only Acuity\u2019s own materials are listed here.'},
 {id:'cdat', name:'Canadian DAT', by:'the Canadian Dental Association (CDA)', short:'Canadian DAT',
  rows:[
   ['What it is','The Dental Aptitude Test from the Canadian Dental Association. It\u2019s offered in English and French.'],
   ['What it measures','Natural sciences (biology and general chemistry), perceptual ability and, on the English test, reading comprehension.'],
   ['Sections and format',['Survey of the Natural Sciences: 70 questions (Biology 40, General Chemistry 30), 60 minutes.','Perceptual Ability: 90 questions, 60 minutes.','Reading Comprehension: 50 questions, 60 minutes. The French DAT doesn\u2019t have this section.','The Manual Dexterity Test is suspended.','On a computer at a Prometric test centre. There\u2019s no paper version.']],
   ['Length','3 hours 50 minutes in all, including an optional tutorial, breaks and a survey.'],
   ['Scoring','Each section is scored from 1 to 30. The Academic Average is the average of Reading Comprehension, Biology and General Chemistry. Results usually come 3 to 4 weeks after the test.'],
   ['When and where','There are no set test dates. Once you\u2019re registered, you book a seat at a Prometric centre within your 6-month eligibility window. The CDA\u2019s DAT office is closed from December 25, 2026 to January 3, 2027.'],
   ['How to register','Online only, through the CDA\u2019s DAT pages.'],
   ['Cost','$585 CAD for 2026. The CDA doesn\u2019t say whether tax is added. It includes your own official transcript and up to 5 school transcripts. Rescheduling is paid to Prometric in US dollars: $40 at 30 or more days ahead, $70 at 5 to 29 days, and $150 at 1 to 4 days. If you miss the test, you lose the fee. A 45-day extension of your eligibility window is $175 CAD plus tax.'],
   ['Retakes','Wait at least 60 days between attempts. The CDA\u2019s FAQ says you can take it up to 3 times in any 12 months. After 3 or more attempts, the guide says you need proof that you meant to apply to dental school in the past 18 months, and then you can take it once every 12 months. Transcripts show your most recent result and how many times you\u2019ve taken it.'],
   ['How long scores count','The CDA doesn\u2019t say. Each school sets its own limit, and any limit a school publishes is in its text below.']],
  src:[CDA_GUIDE, CDA_FAQ, CDA_SCALE, CDA_SCH],
  res:[
   {n:'DAT Candidate Guide', u:CDA_GUIDE[1], g:'official', ty:'Official guide', p:'Free', l:'The CDA\u2019s own description of each section, the rules and test day.'},
   {n:'DAT Preparation Manual', u:CDA_GUIDE[1], g:'official', ty:'Official practice', p:'$30 (CDA Candidate Guide)', l:'The CDA\u2019s preparation manual for the Canadian DAT. Ordered through the CDA.'},
   {n:'DAT practice test (paper)', u:CDA_GUIDE[1], g:'official', ty:'Official practice', p:'Price not listed', l:'A paper practice test the CDA sells. The guide doesn\u2019t list its price.'},
   {n:'DATCrusher (Booster Prep)', u:'https://boosterprep.com/cdat/upgrade', g:'paid', ty:'Prep course and question bank', p:'$549 USD for 90 days, $899 USD for 180 days', l:'Booster Prep\u2019s plan for the Canadian DAT. Its PATBooster practice for Perceptual Ability is included.'},
   {n:'DAT Bootcamp', u:'https://bootcamp.com/dat/upgrade', g:'paid', ty:'Prep course and question bank', p:'$599 USD for 90 days (Pro), $999 USD for 180 days (Plus)', l:'Built for the American DAT. There\u2019s no Canadian plan, but its FAQ says Canadian DAT takers use it.'}],
  resNote:'Many resources made for the American DAT cover Biology, General Chemistry, Perceptual Ability and Reading Comprehension, which the Canadian DAT has too. It doesn\u2019t have Organic Chemistry or Quantitative Reasoning, so check that what you study matches.'},
 {id:'adat', name:'American DAT', by:'the American Dental Association (ADA)', short:'American DAT',
  rows:[
   ['What it is','The Dental Admission Test from the American Dental Association. All the US schools in this guide accept it, and so do several Canadian schools.'],
   ['What it measures','Natural sciences (biology, general chemistry and organic chemistry), perceptual ability, reading comprehension and quantitative reasoning (math).'],
   ['Sections and format',['Survey of the Natural Sciences: 100 questions (Biology 40, General Chemistry 30, Organic Chemistry 30), 90 minutes.','Perceptual Ability: 90 questions, 60 minutes.','Reading Comprehension: 50 questions, 60 minutes.','Quantitative Reasoning: 40 questions, 45 minutes.','On a computer at a Prometric test centre. The ADA\u2019s 2026 guide notes updated Organic Chemistry specifications from April 2026.']],
   ['Length','5 hours 15 minutes for the whole appointment.'],
   ['Scoring','Since March 1, 2025, scores run from 200 to 600 in steps of 10. There\u2019s no passing score. Results come 3 to 4 weeks after the test.'],
   ['When and where','Year-round at Prometric centres in the US, its territories and some Canadian locations. The ADA says it\u2019s no longer offered in Quebec.'],
   ['How to register','Get a DENTPIN (your ADA testing ID), then apply 6 to 8 weeks before the date you want. When your eligibility letter arrives, book your seat; the ADA recommends booking 60 to 90 days ahead because schedules fill up.'],
   ['Cost','$580 USD. An extra score report is $55, a score audit $105 and a 45-day extension $150. Rescheduling is $50 at 30 or more business days ahead, $70 at 5 to 29 days, and $150 at 1 to 4 days. The ADA offers 50% fee waivers: all of 2026\u2019s have been granted, and new ones open January 1, 2027.'],
   ['Retakes','Wait at least 60 days between attempts, and take it no more than 4 times in 12 months. After 3 or more attempts you need the ADA\u2019s permission, and after the 5th you can take it once a year.'],
   ['How long scores count','The ADA doesn\u2019t say. Each school sets its own limit, and any limit a school publishes is in its text below.']],
  src:[ADA_MAIN, ADA_GUIDE],
  res:[
   {n:'2026 DAT Candidate Guide', u:ADA_GUIDE[1], g:'official', ty:'Official guide', p:'Free', l:'The ADA\u2019s own description of each section, the fees, the rules and test day.'},
   {n:'DAT online sample test', u:ADA_MAIN[1], g:'official', ty:'Official practice', p:'Cost not stated', l:'An online sample test you open with your DENTPIN and can take at any time.'},
   {n:'DAT practice tests', u:ADA_MAIN[1], g:'official', ty:'Official practice', p:'Cost not stated', l:'The ADA says practice tests are available but doesn\u2019t give a price on its page.'},
   {n:'Kaplan: DAT Quantitative Reasoning Foundations', u:'https://www.kaptest.com/dat/courses/dat-courses', g:'free', ty:'Prep course', p:'Free', l:'Kaplan\u2019s free course on the Quantitative Reasoning section.'},
   {n:'Chad\u2019s Prep on YouTube', u:'https://www.youtube.com/@ChadsPrep', g:'free', ty:'YouTube channel', p:'Free', l:'Free science lessons from Chad\u2019s Prep.'},
   {n:'DAT Bootcamp on YouTube', u:'https://www.youtube.com/user/DATBootcamp', g:'free', ty:'YouTube channel', p:'Free', l:'DAT Bootcamp\u2019s free videos.'},
   {n:'DATBooster on YouTube', u:'https://www.youtube.com/@DATBooster', g:'free', ty:'YouTube channel', p:'Free', l:'Booster Prep\u2019s free videos.'},
   {n:'Chad\u2019s Prep: DAT Prep', u:'https://www.chadsprep.com/pricing/', g:'paid', ty:'Prep course', p:'$60 a month (the page doesn\u2019t name the currency)', l:'Video lessons for Biology, General Chemistry, Organic Chemistry and Quantitative Reasoning.'},
   {n:'Kaplan DAT courses', u:'https://www.kaptest.com/dat/courses/dat-courses', g:'paid', ty:'Prep course', p:'Price not listed on the page', l:'Kaplan\u2019s paid DAT prep courses.'},
   {n:'DAT Destroyer 2027 (Orgo Man)', u:'https://orgoman.com/products/dat-destroyer', g:'paid', ty:'Book', p:'$189.95 USD', l:'A book of 2,395 practice problems.'},
   {n:'DAT Bootcamp', u:'https://bootcamp.com/dat/upgrade', g:'paid', ty:'Prep course and question bank', p:'$599 USD for 90 days (Pro), $999 USD for 180 days (Plus)', l:'Online practice tests, question banks and video lessons.'},
   {n:'DATBooster (Booster Prep)', u:'https://boosterprep.com/dat/upgrade', g:'paid', ty:'Prep course and question bank', p:'$549 for 90 days (Premium), $899 for 180 days (Max); the page shows only $', l:'Online practice tests, question banks and video lessons.'}],
  resNote:''}
];
