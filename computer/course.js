// Course definition: The Machine Inside
window.COURSE = {
  id: 'computer',
  name: 'The Machine Inside',
  brand: ['The Machine', 'Inside'],
  units: [
    { t: 'Information', l: [['bits', 'Bits & Switches'], ['text', 'Text & Pictures'], ['numbers', 'Negative Numbers & Hex'], ['floats', 'Fractions & Floating Point']] },
    { t: 'Logic', l: [['transistors', 'Transistors'], ['gates', 'Logic Gates'], ['adders', 'Building an Adder'], ['latches', 'Remembering a Bit'], ['clock', 'The Clock']] },
    { t: 'The CPU', l: [['alu', 'Registers & the ALU'], ['fetch', 'Fetch, Decode, Execute'], ['assembly', 'Machine Code & Assembly'], ['branches', 'Jumps & Loops'], ['stack', 'The Stack & Function Calls'], ['pipeline', 'Pipelining'], ['modern', 'Modern CPU Tricks']] },
    { t: 'Memory & Storage', l: [['ram', 'RAM & Addresses'], ['cache', 'Caches'], ['vm', 'Virtual Memory'], ['storage', 'SSDs & Hard Drives']] },
    { t: 'Input & Output', l: [['bus', 'Buses & Devices'], ['interrupts', 'Interrupts'], ['display', 'Pixels on a Screen']] },
    { t: 'Software', l: [['boot', 'Booting Up'], ['os', 'The Operating System'], ['processes', 'Processes & Threads'], ['scheduling', 'Scheduling'], ['files', 'File Systems'], ['compilers', 'From Code to Machine']] },
    { t: 'Networking', l: [['network', 'Packets & IP'], ['tcp', 'TCP: Reliable Delivery'], ['web', 'Loading a Web Page']] },
    { t: 'The Big Picture', l: [['gpu', 'GPUs & Parallelism'], ['security', 'Security & Exploits'], ['keypress', 'One Keypress, End to End']] },
    { t: 'Going Deeper', l: [['coherence', 'Multicore & Cache Coherence'], ['dram', 'Inside DRAM'], ['isa', 'Instruction Sets: x86, ARM, RISC-V'], ['hdl', 'Designing Hardware: Verilog & FPGAs'], ['chips', 'How Chips Are Made']] },
  ],
};
