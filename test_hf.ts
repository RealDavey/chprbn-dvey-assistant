import { HfInference } from '@huggingface/inference';
const hf = new HfInference(process.env.HUGGINGFACE_API_KEY);
async function run() {
  try {
    const hfResponse = await hf.chatCompletion({
        model: "meta-llama/Llama-3.2-3B-Instruct", // A good fast free model
        messages: [
        { role: "user", content: "Hello" }
        ]
    });
    console.log("Success:", hfResponse.choices[0].message.content);
  } catch (e: any) {
    console.error("Error:", e.message);
  }
}
run();
