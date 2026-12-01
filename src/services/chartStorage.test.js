import {
  createSavedChart,
  deleteSavedChart,
  listSavedCharts,
  updateSavedChart,
} from "./chartStorage";

const originalFetch = global.fetch;

describe("authenticated WordPress chart storage", () => {
  beforeEach(() => {
    sessionStorage.clear();
    global.fetch = jest.fn();
  });

  afterEach(() => {
    sessionStorage.clear();
    global.fetch = originalFetch;
  });

  test("requires a JWT before making a storage request", async () => {
    await expect(listSavedCharts()).rejects.toThrow("Sign in");
    expect(fetch).not.toHaveBeenCalled();
  });

  test("uses the current user's JWT for list, create, update and delete requests", async () => {
    sessionStorage.setItem(
      "wp-auth",
      JSON.stringify({ token: "user-jwt", user: { name: "Current user" } })
    );
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ id: "14", name: "First chart", data: {} }),
    });

    await listSavedCharts();
    await createSavedChart("First chart", { version: 1 });
    await updateSavedChart("14", "Updated chart", { version: 2 });
    await deleteSavedChart("14");

    expect(fetch).toHaveBeenNthCalledWith(
      1,
      "https://front6.edukacija.online/backend/wp-json/astro/v1/charts",
      expect.objectContaining({
        headers: { Authorization: "Bearer user-jwt" },
      })
    );
    expect(fetch.mock.calls[1][1]).toEqual(
      expect.objectContaining({
        method: "POST",
        headers: {
          Authorization: "Bearer user-jwt",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: "First chart", data: { version: 1 } }),
      })
    );
    expect(fetch.mock.calls[2][0]).toContain("/astro/v1/charts/14");
    expect(fetch.mock.calls[2][1].method).toBe("PUT");
    expect(fetch.mock.calls[3][1].method).toBe("DELETE");
  });

  test("surfaces the backend chart-limit error", async () => {
    sessionStorage.setItem("wp-auth", JSON.stringify({ token: "user-jwt" }));
    fetch.mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({ message: "You can save up to five natal charts." }),
    });

    await expect(createSavedChart("Sixth", {})).rejects.toThrow(
      "You can save up to five natal charts."
    );
  });
});
