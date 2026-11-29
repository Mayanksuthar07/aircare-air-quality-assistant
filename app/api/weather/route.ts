import { isCity } from "../../../lib/air";
import { weatherProviderUrl } from "../../../lib/weather";

/** Public weather reaches the browser via the official CORS API. */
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
      Location: weatherProviderUrl(city),
      "Cache-Control": "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
