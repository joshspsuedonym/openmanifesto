// OpenManifesto: learning paths. Each is a short route through lessons from any course: id, title, description, lesson ids in order.
window.OM_PATHS = [
  { id: 'new', t: 'New to all this', d: 'The big questions first, with no background needed.', l: 'class surplus u-why paths anarchism wider record r-sum' },
  { id: 'marx', t: 'Marx in a week', d: 'One lesson a day: the life, the main ideas and the case against.', l: 'm-karl m-alien m-hist m-spec m-surp m-after m-crit' },
  { id: 'splits', t: 'Why the left splits', d: 'The arguments that divided socialists, communists and anarchists.', l: 'paths a-paris a-auth r-bern r-lux n-party n-rule a-ukr a-spain l-class' },
  { id: 'wrong', t: 'When it went wrong', d: 'Terror, famine and censorship under governments that called themselves socialist.', l: 'n-rule v-bol n-stal n-terr n-china i-cambo k-derg t-send e-soviet v-dis n-1991' },
  { id: 'work', t: 'Work and pay', d: 'Why people form unions, how they win, and how to judge a pay deal.', l: 'surplus m-day u-why u-tolp u-fair u-flint u-econ u-gig u-realpay u-output' },
  { id: 'women', t: 'Women and the left', d: 'Thinkers and organisers, and what they told their own side.', l: 'l-woll n-mass a-fem i-heyin u-jones n-koll l-jones k-women t-madres l-comb' },
  { id: 'usa', t: 'The American left in a week', d: 'One lesson a day, from the Civil War to City Hall.', l: 'd-recon d-debs d-ala d-rust d-hamp d-harr d-now' },
  { id: 'songs', t: 'Songs of struggle', d: 'Seven stories of music, from the Commune to punk.', l: 's-inter u-iww s-guth s-fruit s-jara s-fela f-rock' },
  { id: 'empire', t: 'Empire and freedom', d: 'Conquest, independence, and what came after the flags changed.', l: 't-haiti n-imp k-congo l-band l-fanon l-cabral i-ho k-alg l-neo k-debt' },
  { id: 'plan', t: 'Can planning work?', d: 'The case against it, how it was tried, and newer models.', l: 'r-calc o-nep o-gos o-mind o-short o-kant c-plan o-feas' },
  { id: 'next', t: 'What could come next?', d: 'Plans for a different economy, and the problems each must solve.', l: 'r-calc r-mond r-own a-dec a-goods c-plan c-work e-gnd e-deg e-win' },
].map(p => ({ ...p, l: p.l.split(' ') }));
