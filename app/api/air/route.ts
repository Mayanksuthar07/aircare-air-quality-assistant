import { parseCityQuery } from "../../../lib/air";
import { airProviderUrl } from "../../../lib/air-data";

/** Use the official CORS API without concentrating every visitor on one host IP. */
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
      Location: airProviderUrl(city),
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
