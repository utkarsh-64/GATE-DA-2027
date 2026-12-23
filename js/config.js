/* Site settings: areas, exam dates and mock blueprints ([areas, marks per question, count]) */
var SITE = (function () {
  const R = 'https://github.com/utkarsh-64/GATE-DA-2027/blob/main/';
  const areas = [
    { id: 'prob', name: 'Probability and Statistics', link: R + '01_Probability_Statistics.md' },
    { id: 'la', name: 'Linear Algebra', link: R + '02_Linear_Algebra.md' },
    { id: 'calc', name: 'Calculus and Optimization', link: R + '03_Calculus_Optimization.md' },
    { id: 'dsa', name: 'Programming, Data Structures and Algorithms', link: R + '04_Programming_DSA.md' },
    { id: 'db', name: 'Database Management and Warehousing', link: R + '05_DBMS_Warehousing.md' },
    { id: 'ml', name: 'Machine Learning', link: R + '06_Machine_Learning.md' },
    { id: 'ai', name: 'Artificial Intelligence', link: R + '07_Artificial_Intelligence.md' }
  ];
  // Full mock: 55 subject questions, 25 × 1 mark + 30 × 2 marks = 85 marks, spread by typical section weight
  const full = [['prob', 4, 5], ['la', 4, 4], ['calc', 2, 2], ['dsa', 4, 5], ['db', 4, 4], ['ml', 5, 6], ['ai', 2, 4]];
  const mocks = [{ id: 'full', name: 'Full DA subject mock', min: 150, parts: full.flatMap(([a, one, two]) => [[[a], 1, one], [[a], 2, two]]) }]
    .concat(areas.map(a => ({ id: 'sec-' + a.id, area: a.id, name: a.name, min: 27, parts: [[[a.id], 1, 5], [[a.id], 2, 5]] })));
  return {
    key: 'gate-da-v1', exams: ['2027-02-06', '2027-02-07', '2027-02-13', '2027-02-14', '2027-02-20', '2027-02-21'], areas, mocks, pick: null,
    mockIntro: 'The full mock has the 55 subject questions of the DA paper (85 marks) in 150 minutes, leaving the rest of the real 3 hours for General Aptitude. Section tests have 10 questions (15 marks) in 27 minutes.'
  };
})();
if (typeof module !== 'undefined') module.exports = SITE;
