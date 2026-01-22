export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const prompt = url.searchParams.get("prompt");

    if (!prompt || prompt.trim().length === 0) {
      return new Response("Missing prompt. Use ?prompt=cat", { status: 400 });
    }

    const model = "runwayml/stable-diffusion-v1-5"; 
    // or: "stabilityai/stable-diffusion-xl-base-1.0"

    const hfUrl = `https://router.huggingface.co/hf-inference/models/${model}`;

    const hfRes = await fetch(hfUrl, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.HF_TOKEN}`,
        "Content-Type": "application/json",
        "Accept": "image/png"
      },
      body: JSON.stringify({ inputs: prompt })
    });

    const contentType = hfRes.headers.get("content-type") || "";

    // If HF returns JSON, forward error
    if (contentType.includes("application/json")) {
      const err = await hfRes.text();
      return new Response(err, {
        status: hfRes.status,
        headers: { "Content-Type": "application/json" }
      });
    }

    // Return image bytes to browser
    const img = await hfRes.arrayBuffer();
    return new Response(img, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-store"
      }
    });
  }
};