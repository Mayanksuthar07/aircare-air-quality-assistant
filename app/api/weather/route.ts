import { parseCityQuery } from "../../../lib/air";
import { weatherProviderUrl } from "../../../lib/weather";

/** Public weather reaches the browser via the official CORS API. */
export async function GET(request: Request) {
  const city = parseCityQuery(new URL(request.url).searchParams);
  if (!city)
    return Response.json(
      { error: "Choose a valid location." },
      { status: 400 },
    );
  return new Response(null, {
    status: 307,
    headers: {
      Location: weatherProviderUrl(city),
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
