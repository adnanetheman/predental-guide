// Practice questions for Casper, the DAT and MMI.

// ---------- practice (written for Predental Guide; not official or prep-company questions) ----------
const CASPER_Q = [
 {s:'You\u2019re in a group project due tomorrow. One teammate hasn\u2019t done their part, and when you ask, they tell you a family member has been ill.', q:['What would you do?','How would you balance fairness to the group with care for your teammate?'], k:'Thinks about the teammate\u2019s situation and the group\u2019s, is honest with the instructor if the deadline is at risk, and suggests a practical plan.'},
 {s:'While shadowing at a dental office, you see a staff member skip changing gloves between two patients.', q:['What would you do?','Who would you speak to, and how?'], k:'Puts patient safety first, avoids accusing anyone before knowing the facts, and raises it calmly with the right person.'},
 {s:'A friend asks for your notes from a course you took last year. They mention that you also kept a copy of last year\u2019s exam, and that the professor reuses questions.', q:['How would you respond?','What are the risks for each of you?'], k:'Helps with what\u2019s fair to share, says no to what isn\u2019t, explains why, and keeps the friendship in mind.'},
 {s:'You\u2019re leading a volunteer shift at a food bank. A new volunteer speaks rudely to a client.', q:['What would you do in the moment?','What would you do afterward?'], k:'Looks after the client first, speaks to the volunteer privately and respectfully, and helps them do better next time.'},
 {s:'You work at a clinic front desk. A patient who arrived 20 minutes late is angry that they can\u2019t be seen today, while another patient waits for their on-time appointment.', q:['How would you handle the late patient?','How do you stay fair to both patients?'], k:'Listens and stays calm, explains the policy honestly, offers real options like the next opening, and keeps the on-time patient\u2019s care on track.'},
 {s:'As treasurer of a student club, you notice the president paid for a personal dinner with club money. They say they\u2019ll pay it back next week.', q:['What would you do?','What would you say to the rest of the club, if anything?'], k:'Raises it directly, follows the club\u2019s rules, is open about the money, and gives the person a fair chance to fix it.'}
];
const CASPER_LOOK = ['Other people\u2019s perspectives: how each person involved might feel and why.', 'Fairness: treating everyone involved fairly, not only the person in front of you.', 'Honesty: being truthful, even when it\u2019s uncomfortable.', 'Next steps: what you would actually do, and what you\u2019d do if that didn\u2019t work.'];
// s: section. a: index of the right answer. e: one-line explanation.
const DAT_Q = {
 bio:[
  {q:'Which organelle makes most of a cell\u2019s ATP during aerobic respiration?', o:['Ribosome','Mitochondrion','Golgi apparatus','Lysosome'], a:1, e:'The Krebs cycle and the electron transport chain both run in the mitochondria.'},
  {q:'Two plants that are both heterozygous (Aa) for one gene are crossed. What fraction of offspring is expected to be aa?', o:['0','1/4','1/2','3/4'], a:1, e:'A Punnett square gives AA, Aa and aa in a 1:2:1 ratio, so 1 in 4 is aa.'},
  {q:'Which enzyme in saliva starts the digestion of starch?', o:['Pepsin','Lipase','Salivary amylase','Trypsin'], a:2, e:'Salivary amylase breaks starch into smaller sugars in the mouth.'},
  {q:'Which vessels carry blood away from the heart?', o:['Veins','Arteries','Venules','Lymph vessels'], a:1, e:'Arteries carry blood away from the heart; veins bring it back.'}],
 gc:[
  {q:'About how many moles are in 36 g of water (molar mass about 18 g/mol)?', o:['0.5','1','2','18'], a:2, e:'36 g divided by 18 g/mol is 2 mol.'},
  {q:'Compared with a solution at pH 5, a solution at pH 3 has a hydrogen ion concentration that is:', o:['2 times higher','100 times higher','100 times lower','2 times lower'], a:1, e:'pH is a log scale, so 2 pH units lower means 10\u00b2, or 100 times, more H\u207a.'},
  {q:'Which element is the most electronegative?', o:['Oxygen','Nitrogen','Fluorine','Chlorine'], a:2, e:'Fluorine has the highest electronegativity of all elements.'},
  {q:'At constant pressure, a fixed amount of gas is heated from 200 K to 400 K. Its volume:', o:['halves','stays the same','doubles','quadruples'], a:2, e:'Charles\u2019s law: volume is proportional to kelvin temperature, so doubling it doubles the volume.'}],
 oc:[
  {q:'Which functional group makes a molecule an alcohol?', o:['\u2013OH','\u2013COOH','\u2013NH\u2082','C=O'], a:0, e:'An alcohol has a hydroxyl group (\u2013OH) on a saturated carbon.'},
  {q:'How many carbon atoms does hexane have?', o:['4','5','6','8'], a:2, e:'The prefix hex- means six carbons.'},
  {q:'A carbon atom bonded to four different groups is called a:', o:['Chiral centre','Carbonyl carbon','Double-bond carbon','Ring carbon'], a:0, e:'Four different groups make the carbon a stereocentre, so its mirror images don\u2019t match.'}],
 pat:[
  {q:'A large cube is built from 27 small cubes (3 by 3 by 3) and painted on every outside face. How many small cubes have paint on exactly two faces?', o:['8','12','6','24'], a:1, e:'Two-face cubes sit in the middle of each edge: 12 edges with 1 each.'},
  {q:'A square sheet is folded in half top to bottom, then in half left to right. One hole is punched through the centre of the folded square. How many holes are there when it\u2019s unfolded?', o:['1','2','4','8'], a:2, e:'Two folds make four layers, so one punch makes four holes.'},
  {q:'A square sheet is folded once, left edge onto right edge. One hole is punched through the folded sheet. How many holes are there when it\u2019s unfolded?', o:['1','2','3','4'], a:1, e:'One fold makes two layers, so the punch goes through twice.'}],
 rc:[
  {q:'\u201cFluoride helps tooth enamel resist acid. Many towns add small amounts to drinking water, and researchers compare cavity rates in children with and without it.\u201d According to the passage, how does fluoride help teeth?', o:['It whitens enamel','It helps enamel resist acid','It removes plaque','It replaces lost enamel'], a:1, e:'The first sentence says fluoride helps enamel resist acid.'},
  {q:'\u201cEarly dental drills were turned by foot pedals. Electric motors later made drills faster and steadier, which shortened many procedures.\u201d What does the passage say electric motors improved?', o:['The cost of drills','How fast and steady drilling was','How quiet drills were','The size of dental offices'], a:1, e:'The passage says motors made drills faster and steadier.'}],
 qr:[
  {q:'A dental supply order costs $240 before a 15% discount. What does it cost after the discount?', o:['$36','$204','$225','$276'], a:1, e:'15% of 240 is 36, and 240 minus 36 is 204.'},
  {q:'If 3x + 5 = 20, what is x?', o:['3','5','7','25/3'], a:1, e:'Subtract 5 to get 3x = 15, then divide by 3.'},
  {q:'A clinic sees 18 patients in 6 hours. At the same rate, how many does it see in 8 hours?', o:['20','24','26','30'], a:1, e:'That\u2019s 3 patients an hour, and 3 times 8 is 24.'}]
};
const SECT = {bio:'Biology', gc:'General Chemistry', oc:'Organic Chemistry', pat:'Perceptual Ability', rc:'Reading Comprehension', qr:'Quantitative Reasoning'};
const DAT_SET = {cdat:{secs:['bio','gc','pat','rc'], n:6}, adat:{secs:['bio','gc','oc','pat','rc','qr'], n:8}};
const MMI_Q = [
 'A patient says no to the treatment their dentist recommends because of the cost. You\u2019re the student on the team. How would you approach the conversation?',
 'Some people want health warning labels on sugary drinks. Discuss the arguments for and against.',
 'Tell us about a time you disagreed with someone you worked with. What happened, and what did you learn?',
 'A classmate posts a photo from a clinic on social media, and a patient\u2019s face is visible. What do you do?',
 'A friend asks you to sign them in for a lab session they missed. What do you do?',
 'What do you think makes it hard for people in your community to get dental care, and what could help?'
];
const MMI_TIPS = ['Restate the issue in a sentence, so you\u2019re sure what\u2019s being asked.', 'Name the people involved and what each of them needs.', 'Weigh two or three options, with a pro and a con for each.', 'Choose one, say why, and say what you\u2019d do next.', 'Close with what you\u2019d do if it didn\u2019t work, or what you\u2019d learn from it.'];
