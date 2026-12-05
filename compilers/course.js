// Course definition: Compiler Craft
window.COURSE = {
  id: 'compilers',
  name: 'Compiler Craft',
  brand: ['Compiler', 'Craft'],
  units: [
    { t: 'The Front End', l: [['overview', 'What a Compiler Does'], ['lexing', 'Lexing: Text to Tokens'], ['automata', 'Regular Expressions & Automata'], ['grammars', 'Grammars'], ['parsing', 'Recursive-Descent Parsing'], ['lrparsing', 'Bottom-Up (LR) Parsing']] },
    { t: 'Meaning', l: [['ast', 'Abstract Syntax Trees'], ['scopes', 'Names, Scopes & Symbol Tables'], ['types', 'Type Checking'], ['inference', 'Type Inference']] },
    { t: 'The Middle End', l: [['ir', 'Intermediate Representation'], ['ssa', 'Control Flow & SSA'], ['optimize', 'Classic Optimizations'], ['dataflow', 'Dataflow Analysis']] },
    { t: 'The Back End', l: [['isel', 'Instruction Selection'], ['regalloc', 'Register Allocation'], ['codegen', 'Calling Conventions & Code Generation'], ['runtime', 'Runtimes, GC & JITs']] },
    { t: 'Advanced Topics', l: [['linking', 'Linkers & Loaders'], ['llvm', 'Inside LLVM'], ['loops', 'Loop Optimizations & Vectorization'], ['pgo', 'LTO & Profile-Guided Optimization'], ['debuginfo', 'Debug Info & Debuggers']] },
  ],
};
