/* Site settings: areas, exam dates and mock blueprints ([areas, marks per question, count]) */
var SITE = (function () {
  const areas = [
    { id: 'prob', name: 'Probability and Statistics' },
    { id: 'la', name: 'Linear Algebra' },
    { id: 'calc', name: 'Calculus and Optimization' },
    { id: 'dsa', name: 'Programming, Data Structures and Algorithms' },
    { id: 'db', name: 'Database Management and Warehousing' },
    { id: 'ml', name: 'Machine Learning' },
    { id: 'ai', name: 'Artificial Intelligence' }
  ];
  // Topic → numbered section of the notes (see js/articles.js)
  const refs = { 'p-count': '1.1', 'p-bayes': '1.2', 'p-rv': '1.3', 'p-dist': '1.4', 'p-inf': '1.5', 'l-space': '2.2', 'l-sys': '2.3', 'l-eig': '2.5', 'l-spec': '2.6', 'l-svd': '2.10', 'c-lim': '3.1', 'c-taylor': '3.4', 'c-opt': '3.5', 'd-py': '4.1', 'd-ds': '4.3', 'd-tree': '4.6', 'd-hash': '4.7', 'd-sort': '4.9', 'd-graph': '4.11', 'b-er': '5.1', 'b-ra': '5.3', 'b-sql': '5.5', 'b-nf': '5.6', 'b-idx': '5.7', 'b-dw': '5.9', 'm-reg': '6.2', 'm-cls': '6.5', 'm-svm': '6.9', 'm-tree': '6.10', 'm-bv': '6.11', 'm-nn': '6.13', 'm-clu': '6.14', 'm-pca': '6.15', 'a-search': '7.2', 'a-game': '7.4', 'a-logic': '7.5', 'a-bn': '7.7' };
  // Full mock: 55 subject questions, 25 × 1 mark + 30 × 2 marks = 85 marks, spread by typical section weight
  const full = [['prob', 4, 5], ['la', 4, 4], ['calc', 2, 2], ['dsa', 4, 5], ['db', 4, 4], ['ml', 5, 6], ['ai', 2, 4]];
  const mocks = [{ id: 'full', name: 'Full DA subject mock', min: 150, parts: full.flatMap(([a, one, two]) => [[[a], 1, one], [[a], 2, two]]) }]
    .concat(areas.map(a => ({ id: 'sec-' + a.id, area: a.id, name: a.name, min: 27, parts: [[[a.id], 1, 5], [[a.id], 2, 5]] })));
  return {
    key: 'gate-da-v1', exams: ['2027-02-06', '2027-02-07', '2027-02-13', '2027-02-14', '2027-02-20', '2027-02-21'], areas, mocks, refs, pick: null,
    mockIntro: 'The full mock has the 55 subject questions of the DA paper (85 marks) in 150 minutes, leaving the rest of the real 3 hours for General Aptitude. Section tests have 10 questions (15 marks) in 27 minutes.'
  };
})();
if (typeof module !== 'undefined') module.exports = SITE;
