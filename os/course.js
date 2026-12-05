// Course definition: Operating Systems
window.COURSE = {
  id: 'os',
  name: 'Operating Systems',
  brand: ['Operating', 'Systems'],
  units: [
    { t: 'Foundations', l: [['what-os', 'What an OS Is'], ['boot', 'Booting the Kernel'], ['syscalls', 'Kernel Mode & System Calls']] },
    { t: 'Processes & Concurrency', l: [['processes', 'Processes'], ['threads', 'Threads'], ['scheduling', 'CPU Scheduling'], ['sync', 'Locks & Synchronization'], ['deadlock', 'Deadlock']] },
    { t: 'Memory', l: [['addrspace', 'Address Spaces'], ['paging', 'Paging & Page Tables'], ['replacement', 'Page Replacement'], ['malloc', 'Memory Allocators']] },
    { t: 'Storage & Devices', l: [['devices', 'Devices, Drivers & Interrupts'], ['filesystems', 'File Systems'], ['journaling', 'Crash Consistency']] },
    { t: 'Advanced', l: [['ipc', 'Pipes, Signals & Sockets'], ['isolation', 'Protection & Isolation'], ['virtualization', 'Containers & Virtual Machines']] },
    { t: 'Kernel Internals', l: [['modules', 'Kernel Modules & Drivers'], ['ebpf', 'eBPF: Programming the Kernel'], ['netstack', 'The Network Stack'], ['rcu', 'Lock-Free & RCU'], ['perf', 'Performance Tools & Tracing']] },
  ],
};
