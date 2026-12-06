// Course definition: How Programming Languages Work
window.COURSE = {
  id: 'lang',
  name: 'How Programming Languages Work',
  brand: ['Language', 'Internals'],
  units: [
    { t: 'Foundations', l: [['whatis', 'What Is a Programming Language?'], ['values', 'Values, Variables & Memory'], ['control', 'Control Flow & the Call Stack']] },
    { t: 'Running Code', l: [['interp', 'Interpreters: Walking the Tree'], ['bytecode', 'Bytecode & Virtual Machines'], ['jit', 'JITs, Inline Caches & Warm-up']] },
    { t: 'Types & Abstractions', l: [['typesys', 'Type Systems: Static, Dynamic, Strong, Weak'], ['generics', 'Generics, Polymorphism & Dispatch'], ['oop', 'Objects, Classes & Inheritance'], ['closures', 'Closures & Functions as Values']] },
    { t: 'Memory & Safety', l: [['gc', 'Garbage Collection in Real Languages'], ['ownership', 'Ownership & Borrowing'], ['errors', 'Errors, Exceptions & Results']] },
    { t: 'Concurrency & Ecosystem', l: [['concurrency', 'Concurrency Models'], ['modules', 'Modules, Packages & Dependencies'], ['design', 'Designing a Language']] },
  ],
};
