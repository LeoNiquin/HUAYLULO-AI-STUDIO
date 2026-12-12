/**
 * HUAYLULO AI STUDIO — Cloudflare Workers AI image endpoint
 * Model: FLUX.2 [klein] 4B (text + up to four visual references)
 *
 * Configure a Workers AI binding named AI in the Cloudflare dashboard.
 * Set ALLOWED_ORIGIN to the exact published GitHub Pages origin.
 */
function corsHeaders(origin, env) {
  const allowed = env.ALLOWED_ORIGIN || "";
  if (!origin || origin !== allowed) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const cors = corsHeaders(origin, env);
    if (request.method === "OPTIONS") {
      if (!cors["Access-Control-Allow-Origin"]) return new Response("Origin not allowed", { status: 403 });
      return new Response(null, { status: 204, headers: { ...cors, "Access-Control-Max-Age": "86400" } });
    }

    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/") {
      return Response.json({ service: "HUAYLULO AI STUDIO image engine", model: "@cf/black-forest-labs/flux-2-klein-4b", ready: true }, { headers: cors });
    }
    if (request.method !== "POST" || url.pathname !== "/generate") {
      return Response.json({ error: "Ruta no encontrada." }, { status: 404, headers: cors });
    }
    if (!cors["Access-Control-Allow-Origin"]) {
      return Response.json({ error: "Origen no autorizado. Configura ALLOWED_ORIGIN." }, { status: 403 });
    }

    try {
      const incoming = await request.formData();
      const prompt = String(incoming.get("prompt") || "").trim();
      if (!prompt || prompt.length > 6000) {
        return Response.json({ error: "El prompt es obligatorio y no debe superar 6000 caracteres." }, { status: 400, headers: cors });
      }

      const form = new FormData();
      form.set("prompt", prompt);
      form.set("width", "1024");
      form.set("height", "1024");
      let imageCount = 0;
      for (let i = 0; i < 4; i++) {
        const file = incoming.get("reference_" + i);
        if (!(file instanceof File) || file.size === 0) continue;
        if (file.size > 1024 * 1024) {
          return Response.json({ error: "Cada referencia debe pesar como máximo 1 MB." }, { status: 413, headers: cors });
        }
        form.set("input_image_" + i, file, file.name || ("reference-" + i + ".png"));
        imageCount++;
      }

      const formResponse = new Response(form);
      const result = await env.AI.run("@cf/black-forest-labs/flux-2-klein-4b", {
        multipart: {
          body: formResponse.body,
          contentType: formResponse.headers.get("content-type")
        }
      });

      if (!result || !result.image) {
        return Response.json({ error: "El motor no devolvió una imagen." }, { status: 502, headers: cors });
      }
      const binary = atob(result.image);
      const bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
      return new Response(bytes, {
        status: 200,
        headers: {
          ...cors,
          "Content-Type": "image/png",
          "Cache-Control": "no-store",
          "X-Reference-Images": String(imageCount)
        }
      });
    } catch (error) {
      return Response.json({ error: "No se pudo generar la imagen. Revisa la configuración del motor e inténtalo otra vez." }, { status: 500, headers: cors });
    }
  }
};
