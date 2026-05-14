import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiError, apiClient } from "./client";

describe("api client", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns parsed JSON for successful requests", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ ok: true }),
      }),
    );

    await expect(apiClient.get<{ ok: boolean }>("/health")).resolves.toEqual({ ok: true });
  });

  it("throws ApiError for failed requests", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        json: async () => ({ detail: "Task not found" }),
      }),
    );

    await expect(apiClient.get("/api/tasks/999")).rejects.toEqual(new ApiError("Task not found", 404));
  });
});
