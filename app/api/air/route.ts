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
  } catch (error) {
    // Fixed public provider only: never log user profiles, questions or headers.
    console.error("air_provider_failure", {
      city,
      reason:
        error instanceof Error
          ? error.message.slice(0, 200)
          : "Unknown failure",
    });
    return Response.json(
      {
        error:
          "Live air-quality data is unavailable. Retry or explicitly choose a sample scenario.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
