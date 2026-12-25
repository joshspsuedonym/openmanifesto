// OpenManifesto: the courses, in the order they are listed. Colours: [light theme, dark theme, flag].
{
  const f = window.OM_LESSONS;
  window.OM_COURSES = [
    { id: 'found', t: 'Foundations', d: 'The main ideas of the left, side by side', c: ['#c4161c', '#c4161c', 'linear-gradient(#c4161c,#c4161c)'], u: [
      { t: 'First ideas', d: 'Class, profit, history and the case against rulers', l: f.slice(0, 4) },
      { t: 'The wider picture', d: 'Acceleration, reform, liberation and the record', l: f.slice(4) },
    ] },
    { id: 'marx', t: 'Marx and Engels', d: 'Philosophy, the Manifesto, Capital and the critics', c: ['#8a1538', '#a02a50', 'linear-gradient(#8a1538,#8a1538)'], u: window.OM_MARX },
    { id: 'after', t: 'Marxism after Marx', d: 'From Lenin and Luxemburg to Gramsci, Mao and 1991', c: ['#b03a0c', '#b03a0c', 'linear-gradient(#b03a0c,#b03a0c)'], u: window.OM_AFTER },
    { id: 'reform', t: 'Socialism by reform', d: 'Co-operatives, votes, welfare states and their limits', c: ['#b0266a', '#b0266a', 'linear-gradient(#b0266a,#b0266a)'], u: window.OM_REFORM },
    { id: 'anar', t: 'Anarchism', d: 'Life without rulers: thinkers, history and hard questions', c: ['#2b2522', '#574c47', 'linear-gradient(#17120f,#17120f)'], u: window.OM_ANARCHISM },
    { id: 'accl', t: 'Accelerationism', d: 'Through technology and out the other side? Four camps and their critics', c: ['#0b6a92', '#0b6a92', 'linear-gradient(#0b6a92,#0b6a92)'], u: window.OM_ACCELERATIONISM },
    { id: 'lib', t: 'Liberation movements', d: 'Feminist, Black radical, anti-colonial, queer and disability thought', c: ['#6d3bb0', '#6d3bb0', 'linear-gradient(#6d3bb0,#6d3bb0)'], u: window.OM_LIBERATION },
    { id: 'eco', t: 'Ecology', d: 'Soil, commons, climate and the green left', c: ['#2f7d32', '#2f7d32', 'linear-gradient(#2f7d32,#2f7d32)'], u: window.OM_ECOLOGY },
    { id: 'union', t: 'Unions and strikes', d: 'From Tolpuddle to the app: how workers combine, win and lose', c: ['#8a5a00', '#8a5a00', 'linear-gradient(#8a5a00,#8a5a00)'], u: window.OM_UNIONS },
    { id: 'antifa', t: 'Fascism and antifascism', d: 'What fascism is, how it won, and who fought back', c: ['#4a4f57', '#4a4f57', 'linear-gradient(#4a4f57,#4a4f57)'], u: window.OM_ANTIFASCISM },
    { id: 'latin', t: 'Latin America', d: 'From Haiti to the pink tide: revolutions, coups and movements', c: ['#0f766e', '#0f766e', 'linear-gradient(#0f766e,#0f766e)'], u: window.OM_LATIN },
    { id: 'civil', t: 'Civil liberties', d: 'Free speech, fair trials and protest: who won them and who broke them', c: ['#1d5fb4', '#1d5fb4', 'linear-gradient(#1d5fb4,#1d5fb4)'], u: window.OM_LIBERTIES },
    { id: 'africa', t: 'Africa', d: 'Conquest, independence, apartheid and the squares: a continent’s left', c: ['#9a4a12', '#9a4a12', 'linear-gradient(#9a4a12,#9a4a12)'], u: window.OM_AFRICA },
    { id: 'asia', t: 'Asia', d: 'Rebels, parties and crowds from Tehran to Tokyo', c: ['#5f6b00', '#5f6b00', 'linear-gradient(#5f6b00,#5f6b00)'], u: window.OM_ASIA },
    { id: 'mideast', t: 'Middle East', d: 'From secret maps and Suez to Rojava and Gaza', c: ['#00695c', '#00695c', 'linear-gradient(#00695c,#00695c)'], u: window.OM_MIDEAST },
    { id: 'economics', t: 'Economics', d: 'Money, planning, co-ops and who gets what', c: ['#8a4b08', '#8a4b08', 'linear-gradient(#8a4b08,#8a4b08)'], u: window.OM_ECONOMICS },
    { id: 'america', t: 'The American left', d: 'From Reconstruction and Debs to the DSA', c: ['#1f3a7a', '#1f3a7a', 'linear-gradient(#1f3a7a,#1f3a7a)'], u: window.OM_AMERICA },
    { id: 'art', t: 'Art and culture', d: 'What art is for, and who pays for it', c: ['#9c2f6f', '#9c2f6f', 'linear-gradient(#9c2f6f,#9c2f6f)'], u: window.OM_ART },
  ];
  window.OM_LESSONS = window.OM_COURSES.flatMap(c => c.u.flatMap(u => u.l));
}
