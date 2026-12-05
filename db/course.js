// Course definition: Databases
window.COURSE = {
  id: 'db',
  name: 'Databases',
  brand: ['Data', 'bases'],
  units: [
    { t: 'Foundations', l: [['tables', 'Tables & SQL'], ['advsql', 'Advanced SQL: Subqueries, CTEs & Windows'], ['modeling', 'Schema Design & Constraints']] },
    { t: 'Storage', l: [['indexes', 'Pages, Indexes & B-Trees'], ['buffer', 'The Buffer Pool'], ['lsm', 'LSM-Trees & Write-Optimized Storage'], ['columnar', 'Column Stores & Analytics']] },
    { t: 'The Engine', l: [['queries', 'Query Planning & Execution'], ['optimizer', 'The Query Optimizer'], ['transactions', 'Transactions & Isolation'], ['recovery', 'Crash Recovery & the WAL']] },
    { t: 'At Scale', l: [['scaling', 'Replication & Sharding'], ['nosql', 'NoSQL: Documents, Key-Value & Wide-Column'], ['search', 'Full-Text Search & Inverted Indexes'], ['vector', 'Vector Databases'], ['ops', 'Running Databases in Production']] },
  ],
};
