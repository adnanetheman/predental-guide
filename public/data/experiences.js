// What each school says about experiences, plus student advice.

// ---------- experiences ----------
// What each school's official pages say about experiences, checked December 22, 2026 (UBC: December 19, 2026).
// t: type. lv: req (required), rec (recommended), val (valued or considered), nr (not required). h: hours named by the school. x: what the page says, in plain words.
const EXP_CHECKED = 'December 22, 2026';
const EXT = {shadow:'Dental shadowing', vol:'Volunteering', res:'Research', work:'Work', lead:'Leadership', dex:'Manual dexterity', other:'Other'};
const EXT_KEYS = ['shadow','vol','res','work','lead','dex','other'];
const EXLV = {req:'Required', rec:'Recommended', val:'Valued', nr:'Not required'};
const DAL_CAL = 'https://academiccalendar.dal.ca/Catalog/ViewCatalog.aspx?pageid=viewcatalog&catalogid=143&chapterid=10613&topicgroupid=45264&loaduseredits=False';
const EXP = {
 toronto:{src:[['DDS program page','https://www.dentistry.utoronto.ca/prospective-students/undergraduate/DDS']], items:[], note:'The DDS page asks for an essay on your greatest accomplishment and Casper, but doesn\u2019t name experience types or hours.'},
 western:{src:[['Admission requirements','https://www.schulich.uwo.ca/med-dent-admissions/dentistry/admission-requirements.html'],['FAQ','https://www.schulich.uwo.ca/med-dent-admissions/dentistry/frequently-asked-questions.html']], items:[], note:'Western\u2019s autobiographical sketch asks you to tell your story beyond grades and test scores, and it counts toward interview invitations. It doesn\u2019t name experience types or hours.'},
 mcgill:{src:[['Selection process','https://www.mcgill.ca/dentistry/4-year-dmd-program/selection-process']], items:[], note:'McGill scores your CV and Casper as the non-academic part, and considers \u201chuman and social skills as important as academic performance.\u201d It doesn\u2019t name experience types or hours.'},
 montreal:{src:[['Admission et exigences','https://admission.umontreal.ca/programmes/doctorat-de-1er-cycle-en-medecine-dentaire/']], items:[], note:'Montr\u00e9al uses a motivation questionnaire, which can eliminate applicants. It doesn\u2019t name experience types or hours.'},
 laval:{src:[['Doctorat en m\u00e9decine dentaire','https://www.ulaval.ca/etudes/programmes/doctorat-en-medecine-dentaire']], items:[
   {t:'dex', lv:'val', x:'The program page describes it as for people with manual dexterity (\u201cposs\u00e9dant de la dext\u00e9rit\u00e9 manuelle\u201d).'}]},
 dal:{src:[['DDS admissions (calendar)',DAL_CAL]], items:[
   {t:'shadow', lv:'rec', h:30, x:'Strongly encourages time in dental offices and recommends \u201cat least 30 hours\u201d of job shadowing.'},
   {t:'work', lv:'val', x:'Your CV should list work and volunteer experience, group activities and accomplishments.'},
   {t:'vol', lv:'val', x:'Your CV should list volunteer experience, and a reference can come from someone you volunteered with.'}]},
 manitoba:{src:[['DMD program page','https://umanitoba.ca/explore/programs-of-study/dentistry-dmd'],['Academic calendar: DMD admission','https://catalog.umanitoba.ca/undergraduate-studies/health-sciences/dentistry/dental-medicine-dmd/']], items:[], note:'Recent health-related work experience is one way into the Individual Applicant Category (4 seats). Otherwise the page doesn\u2019t name experience types or hours.'},
 sask:{src:[['Dentistry admissions','https://admissions.usask.ca/dentistry.php']], items:[], note:'Selection uses academics, the DAT and an MMI. The page doesn\u2019t name experience types or hours.'},
 alberta:{src:[['DDS program page','https://www.ualberta.ca/en/school-of-dentistry/programs-and-admissions/dentistry/dds-doctor-of-dental-surgery.html']], items:[
   {t:'work', lv:'val', x:'The scored Personal Experiences form has an Employment section (up to 3 entries, each confirmed by a contact).'},
   {t:'lead', lv:'val', x:'The form has a Leadership and Volunteer section (up to 3 entries, each confirmed by a contact).'},
   {t:'vol', lv:'val', x:'Volunteer roles go in the same Leadership and Volunteer section.'},
   {t:'res', lv:'val', x:'Research is one example given for the Life Experiences and Achievements section.'},
   {t:'dex', lv:'val', x:'Arts and music are examples given for achievements and activities.'}], note:'Alberta says leaving a section of the form empty scores zero for that section.'},
 ubc:{chk:'December 19, 2026', partial:1, src:[['DMD admissions procedures','https://www.dentistry.ubc.ca/education/dmd/dmd-admission-procedures/']], items:[
   {t:'shadow', lv:'rec', h:30, x:'Highly recommends 30 or more hours of shadowing.'}], note:'UBC\u2019s page showed a browser check on December 22, so this is from the December 19 check, and other experience types weren\u2019t rechecked.'},
 tcd:{src:[['Atlantic Bridge: dentistry FAQ','https://www.atlanticbridge.com/dentistry/faq'],['Trinity: international dental students','https://www.tcd.ie/dental/international/essential-information/']], items:[], note:'Selection is on your degree and grades, with no interview. No experience types are named.'},
 ucc:{src:[['Atlantic Bridge: dentistry FAQ','https://www.atlanticbridge.com/dentistry/faq']], items:[], note:'Selection is on your degree and grades, plus an online interview. No experience types are named.'},
 adelaide:{src:[['Bachelor of Dental Surgery','https://adelaide.edu.au/study/degrees/bachelor-of-dental-surgery/']], items:[], note:'Selection is on UCAT ANZ and an interview. No experience types are named.'},
 griffith:{src:[['Bachelor of Dental Health Science','https://www.griffith.edu.au/study/degrees/bachelor-of-dental-health-science-1577']], items:[], note:'The page doesn\u2019t name experience types or hours.'},
 jcu:{src:[['Bachelor of Dental Surgery','https://www.jcu.edu.au/courses/bachelor-of-dental-surgery']], items:[], note:'The page doesn\u2019t name experience types or hours.'},
 latrobe:{unclear:1, src:[['Bachelor of Dental Science (Honours)','https://www.latrobe.edu.au/courses/bachelor-of-dental-science-honours']], items:[], note:'La Trobe\u2019s site couldn\u2019t be opened here, so this isn\u2019t confirmed.'},
 melbourne:{src:[['DDS entry requirements','https://study.unimelb.edu.au/find/courses/graduate/doctor-of-dental-surgery/entry-requirements/']], items:[], note:'Selection is on grades, study background and a test. No experience types are named.'},
 uq:{src:[['Doctor of Dental Medicine','https://study.uq.edu.au/study-options/programs/doctor-dental-medicine-5763']], items:[], note:'Ranking is 70% GAMSAT and 30% a situational judgment test. No experience types are named.'},
 sydney:{src:[['DMD international admissions guide','https://www.sydney.edu.au/content/dam/corporate/documents/faculty-of-medicine-and-health/md-dmd/dmd-international-admissions-guide.pdf']], items:[
   {t:'work', lv:'val', x:'You can include relevant work experience in the Admissions Portfolio, which is required and used, with test results, to choose who is interviewed.'}]},
 uwa:{src:[['International health admissions guide','https://www.uwa.edu.au/study/-/media/documents/admissions-guides/2026-2027-international-health-admissions-guide_web.pdf']], items:[], note:'Selection is on GPA, a test and an interview. No experience types are named.'},
 otago:{src:[['Dentistry admissions','https://www.otago.ac.nz/healthsciences/students/professional/dentistry']], items:[], note:'Life skills and experience count only in the alternative entry category. No experience types are named for other applicants.'},
 bu:{src:[['DMD application','https://www.bu.edu/dental/admissions/dmd/application/'],['Admissions FAQ','https://www.bu.edu/dental/admissions/faq/']], items:[
   {t:'shadow', lv:'rec', x:'Sets no hours, but expects competitive applicants to have \u201cexperience with a general dentist.\u201d Only in-person experience counts.'},
   {t:'lead', lv:'val', x:'Leadership is one of the non-cognitive attributes it looks at.'},
   {t:'vol', lv:'val', x:'\u201cCommitment to service\u201d is one of the attributes it looks at.'}]},
 columbia:{src:[['DDS FAQ','https://www.dental.columbia.edu/education/dds-program/faq']], items:[
   {t:'lead', lv:'val', x:'Seeks \u201cleadership and collaboration skills\u201d and well-rounded experiences.'},
   {t:'vol', lv:'val', x:'Considers community service.'},
   {t:'work', lv:'nr', x:'Dental office work experience is not required.'}]},
 creighton:{src:[['Admissions requirements','https://www.creighton.edu/dentistry/future-students/dentistry-admissions-requirements']], items:[
   {t:'shadow', lv:'req', h:65, x:'Requires \u201ca minimum of 65 hours\u201d of shadowing, with general dentists or specialists.'},
   {t:'lead', lv:'val', x:'Leadership ability is part of the review.'},
   {t:'vol', lv:'val', x:'Service activities are part of the review.'}]},
 harvard:{src:[['DMD prerequisites','https://www.hsdm.harvard.edu/dmd-admissions-prerequisites']], items:[], note:'The pages checked don\u2019t name experience types or hours.'},
 howard:{src:[['DDS program','https://dentistry.howard.edu/education/programs-and-admissions/predoctoral-programs/doctor-dental-surgery']], items:[
   {t:'shadow', lv:'rec', h:100, x:'Says applicants \u201cshould generally present\u201d at least 100 shadowing hours in a general dentistry practice.'},
   {t:'vol', lv:'val', x:'Community service and service to underserved communities are selection criteria.'},
   {t:'work', lv:'val', x:'Dental-related work experience is a selection criterion.'},
   {t:'lead', lv:'val', x:'Leadership experience is a selection criterion.'},
   {t:'dex', lv:'val', x:'Looks for hobbies that show some technical, hands-on skill.'}]},
 iowa:{src:[['DDS program FAQ','https://dentistry.uiowa.edu/education/dds-program/admissions/dds-program-faq']], items:[
   {t:'shadow', lv:'rec', x:'Advises contacting local dentists about shadowing. No hours are set.'},
   {t:'vol', lv:'val', x:'Volunteer work is one of the experiences it suggests.'},
   {t:'work', lv:'val', x:'Employment is one of the experiences it suggests.'},
   {t:'lead', lv:'val', x:'Leadership is one of the experiences it suggests.'},
   {t:'res', lv:'nr', x:'\u201cResearch experience is not a requirement.\u201d'}]},
 llu:{src:[['DDS admissions','https://dentistry.llu.edu/admissions/dentistry-dds-program']], items:[
   {t:'shadow', lv:'req', h:50, rh:100, x:'Requires at least 50 hours of dental observation or shadowing, and recommends 100.'},
   {t:'work', lv:'rec', x:'Recommends dental assisting experience before applying.'}]},
 marquette:{src:[['Class profile, Class of 2029','https://www.marquette.edu/dentistry/admissions/documents/class-profle-2029.pdf']], items:[
   {t:'lead', lv:'val', x:'Lists \u201cExtracurricular/leadership/service background\u201d among its admission criteria.'},
   {t:'vol', lv:'val', x:'Service background is among its admission criteria.'}]},
 nyu:{src:[['DDS admission requirements','https://dental.nyu.edu/education/dds-program/admission-requirements.html']], items:[
   {t:'shadow', lv:'rec', h:100, x:'\u201cA minimum of 100 hours of dental shadowing is recommended.\u201d'}]},
 pacific:{src:[['DDS admissions requirements','https://www.pacific.edu/dental/academic-programs/doctor-of-dental-surgery/dds-admissions-requirements']], items:[
   {t:'shadow', lv:'req', h:40, x:'Requires at least 40 hours of shadowing with a general dentist. Dental assisting doesn\u2019t count toward it.'},
   {t:'res', lv:'rec', x:'Research isn\u2019t required but is \u201chighly recommended.\u201d'}]},
 roseman:{src:[['DMD admissions','https://www.roseman.edu/academic-programs/college-of-dental-medicine/doctor-of-dental-medicine-dmd/dmd-admissions/']], items:[
   {t:'shadow', lv:'req', h:50, x:'Requires 50 hours of shadowing. Paid work as a dental hygienist or assistant counts.'}]},
 temple:{src:[['DMD admissions','https://www.temple.edu/academics/degree-programs/dentistry-dmd-dn-dent-dmd/admissions']], items:[
   {t:'work', lv:'val', x:'The committee considers previous work experience.'},
   {t:'other', lv:'val', x:'A supplementary application asks about clinical and humanistic experiences.'}]},
 tufts:{src:[['DMD admissions','https://dental.tufts.edu/admissions/dmd-admissions']], items:[
   {t:'shadow', lv:'req', h:75, x:'Requires at least 75 hours of shadowing, with at least 40 with a general dentist.'},
   {t:'res', lv:'val', x:'Says applicants can also take part in dental research.'},
   {t:'vol', lv:'val', x:'Says applicants can also take part in community service.'}]},
 buffalo:{src:[['Admissions FAQ','https://dental.buffalo.edu/education/dds-program1/admissions-info.admissions-faq.html']], items:[], note:'The FAQ mentions shadowing and community service only as things students do in a gap year. No requirements or hours are named.'},
 udm:{src:[['DDS FAQ','https://dental.udmercy.edu/programs/dental/dds/faqs.php']], items:[
   {t:'shadow', lv:'req', x:'One required letter must come from a general dentist you shadowed. No hours are set, but it asks for \u201csufficient time\u201d in a dental office.'}]},
 umn:{src:[['Preparing to apply','https://dentistry.umn.edu/doctor-dental-surgery/preparing-apply']], items:[
   {t:'shadow', lv:'req', h:40, x:'Requires 40 hours of in-person exposure by the time you start, and strongly encourages more. Dental assistant, hygienist or therapist work counts. Virtual hours and hours with relatives don\u2019t.'},
   {t:'vol', lv:'val', x:'Reviews volunteer experience and service.'},
   {t:'res', lv:'val', x:'Reviews research experience.'},
   {t:'work', lv:'val', x:'Reviews paid work.'},
   {t:'lead', lv:'val', x:'Reviews leadership and organizational involvement.'}]},
 penn:{src:[['DMD admissions','https://www.dental.upenn.edu/admissions-academics/dmd-program/admissions/']], items:[
   {t:'shadow', lv:'req', h:100, x:'Requires at least 100 hours of dental observation before you apply, with 50 in general practice. Volunteering and club activities don\u2019t count toward it.'},
   {t:'vol', lv:'val', x:'Values community service.'},
   {t:'res', lv:'val', x:'Values research experience.'},
   {t:'lead', lv:'val', x:'Values leadership shown through activities and service.'},
   {t:'dex', lv:'val', x:'Mentions participation in the arts among experiences it values.'}]},
 vcu:{src:[['DDS FAQ','https://dentistry.vcu.edu/programs/doctor-of-dental-surgery/frequently-asked-questions/']], items:[
   {t:'shadow', lv:'rec', h:100, x:'\u201cStrongly encourage\u201d 100 to 150 hours of general practice shadowing.'}]}
};
// Student advice: unofficial, from blogs, forums and dental school Q&As. Read December 22, 2026.
const ADV_SRC = {
 kos:['ADEA GoDental blog: a dental student on building your application (2021)','https://www.adea.org/godental/discover-dentistry/dental-blogs/tips-from-current-d.d.s.-d.h.students/tips-from-current-d.d.s.-and-dental-hygiene-students/2021/09/28/building-your-application--shadowing-and-beyond'],
 pre:['ADEA GoDental blog: start thinking now about shadowing','https://www.adea.org/For-Sorting/GoDentalDental-BlogsBloggers/Predent-Perspective-Start-Thinking-Now-About-Shadowing-in-Dentistry-42996'],
 wu:['Western University of Health Sciences blog (2023)','https://www.westernu.edu/blogs/advice-every-potential-dentist-should-hear/'],
 sdnmd:['Student Doctor Network forum: manual dexterity question (2023)','https://forums.studentdoctor.net/threads/manual-dexterity-question.1487585'],
 sdnec:['Student Doctor Network forum: impressive extracurriculars (2007)','https://forums.studentdoctor.net/threads/impressive-extracurriculars.383974/'],
 sdnart:['Student Doctor Network: finding extracurricular activities (2022)','https://www.studentdoctor.net/2022/01/31/finding-extracurricular-activities-in-2022/']
};
const ADVICE = [
 ['Many applicants recommend shadowing more than one dentist, including a few specialists, while spending most of your time with general dentists.', ['pre','kos']],
 ['Ask your own dentist first, and start looking early.', ['pre']],
 ['Ask questions while you shadow, and get to know one dentist over time, since they may later write you a letter.', ['kos','wu']],
 ['Keep a journal of what you see, and log dates and hours as you go, so the application is easier to fill in.', ['kos','sdnart']],
 ['Free dental care events and volunteering with underserved communities are often suggested ways to serve and see dentistry at the same time.', ['kos','wu']],
 ['For manual dexterity, list hands-on hobbies you actually do, like painting, carving, an instrument or cooking, and be ready to describe one in detail.', ['sdnmd']],
 ['Forum posters often favour a few activities you care about over a long list of half-hearted ones.', ['sdnec','sdnart']]
];
const EXP_TIPS = [
 ['Stay involved over time.', 'Iowa looks for \u201cpersonal growth by engaging in a variety of experiences,\u201d and Minnesota strongly encourages shadowing more than one dentist in different settings.', [['Iowa FAQ','https://dentistry.uiowa.edu/education/dds-program/admissions/dds-program-faq'],['Minnesota','https://dentistry.umn.edu/doctor-dental-surgery/preparing-apply']]],
 ['Know what you learned.', 'Alberta asks how an experience \u201cimpacted your life values, skills and/or perspectives,\u201d and Western\u2019s sketch asks you to reflect on your journey to applying.', [['Alberta','https://www.ualberta.ca/en/school-of-dentistry/programs-and-admissions/dentistry/dds-doctor-of-dental-surgery.html'],['Western','https://www.schulich.uwo.ca/med-dent-admissions/dentistry/frequently-asked-questions.html']]],
 ['Show why it matters for dentistry.', 'Detroit Mercy wants to see that your career choice was made \u201con the basis of sufficient exposure,\u201d and Dalhousie\u2019s interview looks at integrity, communication and conscientiousness.', [['Detroit Mercy FAQ','https://dental.udmercy.edu/programs/dental/dds/faqs.php'],['Dalhousie',DAL_CAL]]],
 ['Keep records someone can confirm.', 'Alberta confirms employment and volunteer entries with a contact, so note a supervisor for each one.', [['Alberta','https://www.ualberta.ca/en/school-of-dentistry/programs-and-admissions/dentistry/dds-doctor-of-dental-surgery.html']]]
];
const EXDESC = {
 shadow:'Watching a dentist at work, to see what the job is really like. It\u2019s the experience schools name most often.',
 vol:'Unpaid service to others, in health care or anywhere in your community.',
 res:'Helping with a lab or research project.',
 work:'Paid jobs, including work in a dental office.',
 lead:'Roles where you organize or guide others, like running a club or team.',
 dex:'Hands-on activities like art, music or crafts that use fine hand skills.'
};
