// OpenManifesto: the courses, in the order they are listed. Colours: [light theme, dark theme, flag].
{
  const f = window.OM_LESSONS;
  window.OM_COURSES = [
    { id: 'found', t: 'Foundations', d: 'The main ideas of the left, side by side', c: ['#c4161c', '#c4161c', 'linear-gradient(#c4161c,#c4161c)'], u: [
      { t: 'First ideas', d: 'Class, profit, history and the case against rulers', l: f.slice(0, 4) },
      { t: 'The wider picture', d: 'Acceleration, reform, liberation and the record', l: f.slice(4) },
    ] },
    { id: 'anar', t: 'Anarchism', d: 'Life without rulers: thinkers, history and hard questions', c: ['#2b2522', '#574c47', 'linear-gradient(#17120f,#17120f)'], u: window.OM_ANARCHISM },
    { id: 'accl', t: 'Accelerationism', d: 'Through technology and out the other side? Four camps and their critics', c: ['#0b6a92', '#0b6a92', 'linear-gradient(#0b6a92,#0b6a92)'], u: window.OM_ACCELERATIONISM },
  ];
  window.OM_LESSONS = window.OM_COURSES.flatMap(c => c.u.flatMap(u => u.l));
}
