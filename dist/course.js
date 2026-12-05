// Course definition: Distributed Systems
window.COURSE = {
  id: 'dist',
  name: 'Distributed Systems',
  brand: ['Distributed', 'Systems'],
  units: [
    { t: 'Why It Is Hard', l: [['rpc', 'RPC & Serialization'], ['failures', 'Failures & Partitions'], ['clocks', 'Time, Clocks & Ordering']] },
    { t: 'Agreement', l: [['replication', 'Replication & Consistency'], ['raft', 'Consensus with Raft'], ['leases', 'Leader Election, Leases & Fencing'], ['txns', 'Distributed Transactions: 2PC & Sagas'], ['crdts', 'CRDTs: Conflict-Free Data'], ['byzantine', 'Byzantine Faults & Blockchains']] },
    { t: 'At Scale', l: [['sharding', 'Sharding & Consistent Hashing'], ['gossip', 'Gossip & Membership'], ['caching', 'Distributed Caching'], ['streams', 'Logs, Queues & Exactly-Once'], ['mapreduce', 'Batch & Stream Processing']] },
    { t: 'In Production', l: [['chaos', 'Testing & Chaos Engineering'], ['design', 'Designing a Real System']] },
  ],
};
