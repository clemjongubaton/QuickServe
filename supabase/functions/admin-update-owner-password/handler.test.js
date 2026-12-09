import { strict as assert } from "node:assert";
import { test } from "node:test";
import { handleRequest } from "./handler.js";

const cafeId = "11111111-1111-4111-8111-111111111111";

function makeRequest(body = { cafe_id: cafeId, password: "new-password" }, token = "admin-token") {
  return new Request("https://example.test", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function makeClient({ caller = "admin", admins = ["admin"], owner = "owner", authError = null, adminLookupError = null, cafeError = null, targetAdminError = null, updateError = null } = {}) {
  const updates = [];
  return {
    updates,
    auth: {
      getUser: async () => ({ data: { user: caller ? { id: caller } : null }, error: authError }),
      admin: { updateUserById: async (id, attributes) => { updates.push({ id, attributes }); return { data: updateError ? null : { user: { id } }, error: updateError }; } },
    },
    from(table) {
      return {
        select() { return this; },
        eq(column, value) { this.column = column; this.value = value; return this; },
        async maybeSingle() {
          if (table === "admin_users") return { data: admins.includes(this.value) ? { user_id: this.value } : null, error: this.value === caller ? adminLookupError : targetAdminError };
          if (table === "cafes") return { data: this.value === cafeId ? { owner_id: owner } : null, error: cafeError };
          throw new Error("Unexpected table");
        },
      };
    },
  };
}

test("only an authenticated admin can update the assigned owner", async () => {
  const client = makeClient();
  const response = await handleRequest(makeRequest({ cafe_id: cafeId, owner_id: "other-user", password: "new-password" }), client);
  assert.equal(response.status, 200);
  assert.deepEqual(client.updates, [{ id: "owner", attributes: { password: "new-password" } }]);
  assert.deepEqual(await response.json(), { success: true });

  for (const [unauthorized, status] of [[makeClient({ caller: null }), 401], [makeClient({ caller: "owner" }), 403], [makeClient({ authError: { message: "Invalid token" } }), 401]]) {
    const result = await handleRequest(makeRequest(), unauthorized);
    assert.equal(result.status, status);
    assert.deepEqual(unauthorized.updates, []);
  }
  const noToken = new Request("https://example.test", { method: "POST" });
  assert.equal((await handleRequest(noToken, client)).status, 401);
});

test("fails closed when admin, owner or target-admin lookup fails", async () => {
  for (const failure of [{ adminLookupError: {} }, { cafeError: {} }, { targetAdminError: {} }]) {
    const client = makeClient(failure);
    assert.equal((await handleRequest(makeRequest(), client)).status, 500);
    assert.deepEqual(client.updates, []);
  }
});

test("handles preflight, unsupported methods and malformed requests", async () => {
  const client = makeClient();
  assert.equal((await handleRequest(new Request("https://example.test", { method: "OPTIONS" }), null)).status, 200);
  assert.equal((await handleRequest(new Request("https://example.test"), client)).status, 405);
  assert.equal((await handleRequest(makeRequest(), null)).status, 500);
  const malformed = new Request("https://example.test", { method: "POST", headers: { Authorization: "Bearer token" }, body: "{" });
  assert.equal((await handleRequest(malformed, client)).status, 400);
  assert.deepEqual(client.updates, []);
});

test("rejects invalid passwords, unassigned stores and admin accounts", async () => {
  const client = makeClient();
  assert.equal((await handleRequest(makeRequest({ cafe_id: cafeId, password: "short" }), client)).status, 400);
  assert.equal((await handleRequest(makeRequest({ cafe_id: "bad-id", password: "new-password" }), client)).status, 400);
  assert.deepEqual(client.updates, []);

  for (const [options, status] of [[{ owner: null }, 404], [{ owner: "other-admin", admins: ["admin", "other-admin"] }, 403]]) {
    const restricted = makeClient(options);
    assert.equal((await handleRequest(makeRequest(), restricted)).status, status);
    assert.deepEqual(restricted.updates, []);
  }
});

test("returns a failure if Supabase rejects the password update", async () => {
  const client = makeClient({ updateError: { status: 422, code: "weak_password" } });
  const response = await handleRequest(makeRequest(), client);
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /Unable to update/);
});
