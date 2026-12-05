// Course definition: Databases
window.COURSE = {
  id: 'db',
  name: 'Databases',
  brand: ['Data', 'bases'],
  units: [
    { t: 'Foundations', l: [['tables', 'Tables & SQL'], ['indexes', 'Pages, Indexes & B-Trees']] },
    { t: 'The Engine', l: [['queries', 'Query Planning & Execution'], ['transactions', 'Transactions & Isolation'], ['recovery', 'Crash Recovery & the WAL']] },
    { t: 'At Scale', l: [['scaling', 'Replication & Sharding']] },
  ],
};
