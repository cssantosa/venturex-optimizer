// Supabase Edge Function: serpapi-flight-search
// Deploy with: supabase functions deploy serpapi-flight-search
// Set secret with: supabase secrets set SERPAPI_API_KEY=...

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { origin, destination, cabin, outboundDate, tripType, returnDate, stopsPreference } =
      await req.json();
    if (!origin || !destination || !cabin) {
      return new Response(
        JSON.stringify({ ok: false, error: "origin, destination, and cabin are required" }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const apiKey = Deno.env.get("SERPAPI_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({ ok: false, error: "SERPAPI_API_KEY secret is missing" }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const searchDate =
      outboundDate || new Date(Date.now() + 1000 * 60 * 60 * 24 * 60).toISOString().slice(0, 10);
    const travelClass = cabin === "economy" ? "1" : cabin === "business" ? "3" : "4";
    const isRoundTrip = tripType === "round_trip";
    const stops =
      stopsPreference === "nonstop" ? "1" : stopsPreference === "up_to_1" ? "2" : "0";
    const params = new URLSearchParams({
      engine: "google_flights",
      departure_id: String(origin).toUpperCase(),
      arrival_id: String(destination).toUpperCase(),
      outbound_date: searchDate,
      type: isRoundTrip ? "1" : "2",
      currency: "USD",
      hl: "en",
      gl: "us",
      travel_class: travelClass,
      stops,
      adults: "1",
      api_key: apiKey,
    });
    if (isRoundTrip) {
      params.set("return_date", String(returnDate || searchDate));
    }

    const serpResponse = await fetch(`https://serpapi.com/search.json?${params.toString()}`);
    const payload = await serpResponse.json();
    if (!serpResponse.ok || payload?.error) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: payload?.error || `SerpAPI HTTP ${serpResponse.status}`,
          providerStatus: serpResponse.status,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    return new Response(JSON.stringify({ ok: true, ...payload }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown server error";
    return new Response(JSON.stringify({ ok: false, error: message }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
