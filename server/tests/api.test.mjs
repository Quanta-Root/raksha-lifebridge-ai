import test from "node:test";
import assert from "node:assert/strict";

const API = process.env.API_URL || "https://raksha-api-4ioy.onrender.com";
const FRONTEND = "https://raksha-lifebridge-ai.onrender.com";

test("API health endpoint returns 200", async () => {
  const response = await fetch(`${API}/api/health`);
  assert.equal(response.status, 200);

  const data = await response.json();
  assert.equal(data.status, "ok");
  assert.equal(data.app, "RAKSHA API");
});

test("API rejects an empty incident report", async () => {
  const response = await fetch(`${API}/api/analyze`, {
    method: "POST",
    body: new FormData()
  });

  assert.equal(response.status, 400);

  const data = await response.json();
  assert.equal(data.error, "Provide a description or image.");
});

test("API allows the deployed frontend through CORS", async () => {
  const response = await fetch(`${API}/api/analyze`, {
    method: "OPTIONS",
    headers: {
      Origin: FRONTEND,
      "Access-Control-Request-Method": "POST"
    }
  });

  assert.equal(response.status, 204);
  assert.equal(
    response.headers.get("access-control-allow-origin"),
    FRONTEND
  );
});
