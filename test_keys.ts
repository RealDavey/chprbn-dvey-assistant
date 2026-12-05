import { HfInference } from '@huggingface/inference';
const hf = process.env.HUGGINGFACE_API_KEY ? new HfInference(process.env.HUGGINGFACE_API_KEY) : null;
console.log("HF client:", !!hf);
console.log("HF API KEY:", !!process.env.HUGGINGFACE_API_KEY);
console.log("OPENAI API KEY:", !!process.env.OPENAI_API_KEY);
