// Grade conversion table, and how each Canadian school calculates GPA.

// OUAC undergraduate grade conversion table, scale 7, which OUAC lists for Ottawa. Read on ouac.on.ca on 2026-12-19.
const OUAC7 = {'A+':4, 'A':3.9, 'A-':3.7, 'B+':3.3, 'B':3, 'C+':2.3, 'C':2, 'D+':1.3, 'D':1, 'E':0, 'F':0};
const OUAC_URL = 'https://www.ouac.on.ca/guide/undergraduate-grade-conversion-table/';
const GPA_CHECKED = 'December 19, 2026';
// How each school calculates GPA, from its own pages. calc:1 only where the school publishes a method that can be applied to uOttawa grades.
const GM = {
 toronto:{calc:1, short:'Toronto', scale:'OMSAS scale', drop:1,
  how:'Toronto converts each grade with the OMSAS scale (OUAC\u2019s table, scale 7 for uOttawa) and counts all university courses, including summer, graduate and online courses. With four or more years of university, it drops your one lowest year, as long as it isn\u2019t your most recent year. A year runs from September to the end of August.',
  here:'Toronto\u2019s page doesn\u2019t say how pass/fail, withdrawn or repeated courses are treated. Here, courses with no letter grade are left out, and both attempts of a repeated course count, since Toronto says all courses are included. Courses are weighted by their units.',
  src:[['How Toronto calculates GPA','https://www.dentistry.utoronto.ca/node/2263'],['OUAC conversion table',OUAC_URL]]},
 western:{calc:1, short:'Western', scale:'OUAC scale',
  how:'Western converts grades with the OUAC scale (scale 7 for uOttawa) and averages all undergraduate courses, weighted by course weight, including spring and summer courses. Graduate courses don\u2019t count. Both attempts of a repeated course count; a repeat doesn\u2019t replace the first grade. Withdrawals are allowed and carry no grade.',
  here:'Pass/fail courses are allowed (up to 1.0 credit a year), but the page doesn\u2019t say they enter the GPA, so they\u2019re left out here. Western includes courses in progress; here they count once you add a grade.',
  src:[['Admission requirements','https://www.schulich.uwo.ca/med-dent-admissions/dentistry/admission-requirements.html'],['Dentistry FAQ','https://www.schulich.uwo.ca/med-dent-admissions/dentistry/frequently-asked-questions.html'],['OUAC conversion table',OUAC_URL]]},
 mcgill:{how:'McGill uses your undergraduate CGPA from the bachelor\u2019s degree used for admission, and leaves out graduate courses. It doesn\u2019t publish how it converts grades from other universities.',
  src:[['Selection process','https://www.mcgill.ca/dentistry/4-year-dmd-program/selection-process']]},
 montreal:{how:'Montr\u00e9al weighs your university record by how many university credits you have, but doesn\u2019t publish how it converts grades from other universities.',
  src:[['Admission et exigences','https://admission.umontreal.ca/programmes/doctorat-de-1er-cycle-en-medecine-dentaire/']]},
 laval:{how:'Laval uses its own cote, calculated on your university credits, but doesn\u2019t publish how it converts grades from other universities.',
  src:[['Doctorat en m\u00e9decine dentaire','https://www.ulaval.ca/etudes/programmes/doctorat-en-medecine-dentaire']]},
 dal:{how:'Dalhousie uses your average over the last 60 credit hours, on a 4.3 scale, plus a separate average for biochemistry, microbiology and human physiology. Only courses from the last 10 years count. Its calendar doesn\u2019t publish how grades from other universities are converted.',
  src:[['DDS admissions (calendar)','https://academiccalendar.dal.ca/Catalog/ViewCatalog.aspx?pageid=viewcatalog&catalogid=143&chapterid=10613&topicgroupid=45264&loaduseredits=False']]},
 manitoba:{how:'Manitoba ranks on an adjusted GPA: twice your core-course average, plus three times your best year, plus each other full year, with your lowest year left out once you have three or more years. Pass/fail courses are left out, and for up to 6 credit hours of repeated core courses only the higher grade counts. It doesn\u2019t publish how it converts grades from other universities.',
  src:[['DMD program page','https://umanitoba.ca/explore/programs-of-study/dentistry-dmd'],['Academic calendar: DMD admission','https://catalog.umanitoba.ca/undergraduate-studies/health-sciences/dentistry/dental-medicine-dmd/']]},
 sask:{how:'Saskatchewan uses the weighted average of your two best academic years (September to April, at least 30 credit units each), as a percentage. Courses from the year you apply don\u2019t count. It doesn\u2019t publish how letter grades from other universities convert to percentages.',
  src:[['Dentistry admissions','https://admissions.usask.ca/dentistry.php']]},
 alberta:{how:'Alberta uses a GPA on all transferable courses taken while studying full time, and drops your lowest year once you have four or more years, unless it\u2019s your most recent. It\u2019s used only to check the 3.3 minimum. It doesn\u2019t publish how grades from other universities are converted.',
  src:[['DDS program page','https://www.ualberta.ca/en/school-of-dentistry/programs-and-admissions/dentistry/dds-doctor-of-dental-surgery.html']]},
 ubc:{how:'UBC averages all university-transferable courses since high school, failed courses included, and drops your worst year (September to August) once you have four or more years, unless it\u2019s your most recent. It doesn\u2019t publish how letter grades from other universities convert to its scale.',
  src:[['DMD admissions procedures','https://www.dentistry.ubc.ca/education/dmd/dmd-admission-procedures/']]}
};
