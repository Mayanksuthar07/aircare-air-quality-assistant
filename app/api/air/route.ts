import { isCity } from "../../../lib/air";
import { getAir } from "../../../lib/air-service";
export async function GET(request: Request) {
  const city = new URL(request.url).searchParams.get("city");
  if (!isCity(city))
    return Response.json(
      { error: "Choose a supported city." },
      { status: 400 },
    );
  try {
    return Response.json(await getAir(city), {
      headers: {
        "Cache-Control": "public, max-age=300",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return Response.json(
      {
        error:
          "Live air-quality data is unavailable. Retry or explicitly choose a sample scenario.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
