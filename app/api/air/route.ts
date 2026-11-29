import { isCity } from "../../../lib/air";
import { airProviderUrl } from "../../../lib/air-data";

/** Use the official CORS API without concentrating every visitor on one host IP. */
export async function GET(request: Request) {
  const city = new URL(request.url).searchParams.get("city");
  if (!isCity(city))
    return Response.json(
      { error: "Choose a supported city." },
      { status: 400 },
    );
  return new Response(null, {
    status: 307,
    headers: {
      Location: airProviderUrl(city),
      "Cache-Control": "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
