// Course definition: Distributed Systems
window.COURSE = {
  id: 'dist',
  name: 'Distributed Systems',
  brand: ['Distributed', 'Systems'],
  units: [
    { t: 'Why It Is Hard', l: [['failures', 'Failures & Partitions'], ['clocks', 'Time, Clocks & Ordering']] },
    { t: 'Agreement', l: [['replication', 'Replication & Consistency'], ['raft', 'Consensus with Raft']] },
    { t: 'At Scale', l: [['sharding', 'Sharding & Consistent Hashing'], ['streams', 'Logs, Queues & Exactly-Once']] },
  ],
};
