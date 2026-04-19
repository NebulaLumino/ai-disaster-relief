import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { mode, input, incident, resourceRequests, inventory } = await req.json();

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "API key not configured" }, { status: 500 });
  }

  let prompt = "";

  if (mode === "triage") {
    prompt = `You are a disaster relief coordination expert. Triage the following resource requests by urgency, population affected, and infrastructure criticality.

INCIDENT: ${incident || "Emergency event"}
RESOURCE REQUESTS:
${Array.isArray(resourceRequests) ? resourceRequests.map((r: string, i: number) => `${i + 1}. ${r}`).join("\n") : resourceRequests}

Respond with a structured JSON object:
{
  "triageResults": [
    {
      "request": "<original request>",
      "priorityScore": <1-100>,
      "priorityTier": "<critical/high/medium/low>",
      "rationale": "<why this priority was assigned>",
      "resourceCategory": "<medical/shelter/food/water/logistics/communication/safety>",
      "responseTimeframe": "<recommended response time>"
    }
  ],
  "situationalReport": {
    "overallStatus": "<critical/strained/stable/improving>",
    "criticalGaps": [<array of 3-5 most urgent unmet needs>],
    "overstockedItems": [<array of items with surplus supply>],
    "predictedEscalations": [<array of 3-4 needs likely to escalate within 48 hours>],
    "coordinationNotes": "<cross-organizational coordination recommendations>"
  },
  "supplyChainAnalysis": {
    "immediateNeeds": [<array of items needed within 24 hours>],
    "shortTermNeeds": [<array of items needed within 72 hours>],
    "longTermNeeds": [<array of items needed within 1-2 weeks>],
    "logisticsBottlenecks": [<array of potential supply chain issues>]
  }
}

Return ONLY valid JSON.`;
  } else if (mode === "sitrep") {
    prompt = `You are a disaster relief situational report generator. Generate a leadership briefing from the following data.

INCIDENT: ${incident || "Emergency event"}
INVENTORY: ${inventory || "No inventory data"}
RESOURCE REQUESTS: ${resourceRequests || "No resource requests"}

Respond with a structured JSON object:
{
  "sitrep": {
    "timestamp": "<current timestamp>",
    "incidentName": "<incident name>",
    "affectedPopulation": "<estimated affected population>",
    "operationalStatus": "<active/stabilizing/declining/unknown>",
    "keyMetrics": {
      "totalRequests": "<number>",
      "fulfilledRequests": "<number>",
      "pendingRequests": "<number>",
      "criticalGapCount": "<number>"
    },
    "currentPriorities": [<array of 4-5 current operational priorities>],
    "recentUpdates": [<array of 3-4 recent developments>],
    "upcomingDecisions": [<array of 3-4 decisions leadership needs to make>],
    "resourceStatus": "<status of current resource supply>",
    "staffingStatus": "<volunteer/staff availability status>",
    "mediaNarrative": "<recommended media narrative for this period>",
    "nextSitrepTime": "<recommended time for next sitrep>"
  },
  "leadershipRecommendations": [<array of 4-5 specific recommendations for leadership>],
  "riskUpdates": [<array of emerging risks or de-escalating risks>]
}

Return ONLY valid JSON.`;
  } else {
    prompt = `You are a disaster relief coordination expert. Assist with the following task:

${input || "General disaster relief coordination assistance"}

Respond with a structured JSON object containing relevant disaster relief guidance:
{
  "response": "<structured response>",
  "relevantResources": [<array of relevant resource types>],
  "coordinationTips": [<array of coordination tips>],
  "safetyNotes": "<safety and compliance notes>"
}

Return ONLY valid JSON.`;
  }

  try {
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.5,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ error: `DeepSeek API error: ${err}` }, { status: 502 });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return NextResponse.json({ error: "No response from AI" }, { status: 502 });
    }

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      return NextResponse.json({ raw: content });
    }

    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
