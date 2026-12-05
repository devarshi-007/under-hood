// Course definition: AI Engineering
window.COURSE = {
  id: 'ai',
  name: 'AI Engineering',
  brand: ['AI', 'Engineering'],
  units: [
    { t: 'Foundations', l: [['what-is-ai', 'What Is AI, Really?'], ['data', 'Data as Numbers'], ['learning', 'How Machines Learn']] },
    { t: 'Neural Networks', l: [['neuron', 'The Artificial Neuron'], ['networks', 'Layers & Backpropagation'], ['training', 'Training in Practice']] },
    { t: 'Language Models', l: [['tokens', 'Tokens & Embeddings'], ['attention', 'Attention'], ['transformers', 'Transformers & Next-Token Prediction']] },
    { t: 'Using LLMs', l: [['prompting', 'Prompting & Sampling'], ['apis', 'Calling a Model API'], ['tools', 'Structured Output & Tool Use']] },
    { t: 'Building AI Systems', l: [['rag', 'Retrieval-Augmented Generation'], ['agents', 'Agents'], ['evals', 'Evaluations']] },
    { t: 'Production', l: [['finetuning', 'Fine-Tuning & LoRA'], ['serving', 'Serving: Speed & Cost'], ['safety', 'Safety & Guardrails']] },
    { t: 'Advanced AI Engineering', l: [['mcp', 'Model Context Protocol (MCP)'], ['multimodal', 'Multimodal: Vision & Audio'], ['memory', 'Long Context & Agent Memory'], ['multiagent', 'Multi-Agent Systems'], ['llmops', 'LLMOps: Observability & Monitoring']] },
  ],
};
