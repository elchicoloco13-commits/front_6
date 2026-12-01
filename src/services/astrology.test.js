import {
  calculateNatalChart,
  scoreCompatibility,
  toCompatibilityChart,
} from "./astrology";

const london = {
  label: "London, United Kingdom",
  latitude: 51.5072,
  longitude: -0.1276,
};

function compatibilityChart(...placements) {
  return {
    placements: Object.fromEntries(
      placements.map(([key, longitude]) => [key, { longitude }])
    ),
  };
}

describe("natal chart calculations", () => {
  test("calculates tropical planetary positions, Placidus houses and angles", () => {
    const chart = calculateNatalChart({
      birthDate: "1990-01-01",
      birthTime: "12:00",
      location: london,
    });

    expect(chart.zodiac).toBe("tropical");
    expect(chart.houseSystem).toBe("placidus");
    expect(chart.planets).toHaveLength(10);
    expect(chart.planets.find((planet) => planet.key === "sun").longitude).toBeCloseTo(
      280.8,
      0
    );
    expect(chart.ascendant.longitude).toBeCloseTo(24.93, 0);
    expect(chart.houses).toHaveLength(12);
    expect(chart.aspects.length).toBeGreaterThan(0);
  });

  test("uses historical daylight-saving offset for local birth time", () => {
    const chart = calculateNatalChart({
      birthDate: "1971-07-01",
      birthTime: "12:00",
      location: london,
    });

    expect(chart.birth.timeZone).toBe("Europe/London");
    expect(chart.birth.utc).toBe("1971-07-01T11:00:00Z");
  });

  test("unknown birth time never returns an Ascendant, houses or angle aspects", () => {
    const chart = calculateNatalChart({
      birthDate: "1990-01-01",
      birthTime: "",
      location: london,
      unknownTime: true,
    });

    expect(chart.birth.time).toBeNull();
    expect(chart.birth.timeUnknown).toBe(true);
    expect(chart.ascendant).toBeNull();
    expect(chart.midheaven).toBeNull();
    expect(chart.houses).toEqual([]);
    expect(chart.aspects.every((aspect) => !/Ascendant|Midheaven/.test(
      `${aspect.point1} ${aspect.point2}`
    ))).toBe(true);
  });

  test("rejects malformed dates, times and missing location coordinates", () => {
    expect(() =>
      calculateNatalChart({
        birthDate: "1990-02-30",
        birthTime: "12:00",
        location: london,
      })
    ).toThrow("Enter a valid birth date.");
    expect(() =>
      calculateNatalChart({
        birthDate: "1990-01-01",
        birthTime: "24:00",
        location: london,
      })
    ).toThrow("Enter a valid birth time");
    expect(() =>
      calculateNatalChart({
        birthDate: "1990-01-01",
        birthTime: "12:00",
        location: { label: "Unknown" },
      })
    ).toThrow("Choose a valid birth location");
  });
});

describe("compatibility category coverage", () => {
  test("splits placements in the first and last five degrees between adjacent signs", () => {
    const firstCusp = scoreCompatibility(
      compatibilityChart(["sun", 4.99]),
      compatibilityChart()
    );
    const atFiveDegrees = scoreCompatibility(
      compatibilityChart(["sun", 5]),
      compatibilityChart()
    );
    const atFiveDegreesAfterWrap = scoreCompatibility(
      compatibilityChart(["sun", 335]),
      compatibilityChart()
    );
    const atTwentyFiveDegrees = scoreCompatibility(
      compatibilityChart(["sun", 25]),
      compatibilityChart()
    );
    const lastCusp = scoreCompatibility(
      compatibilityChart(["sun", 25.01]),
      compatibilityChart()
    );

    expect(firstCusp.elements.fire).toBe(0.5);
    expect(firstCusp.elements.water).toBe(0.5);
    expect(firstCusp.modalities.cardinal).toBe(0.5);
    expect(firstCusp.modalities.mutable).toBe(0.5);
    expect(atFiveDegrees.modalities.cardinal).toBe(1);
    expect(atFiveDegrees.modalities.mutable).toBe(0);
    expect(atFiveDegreesAfterWrap.elements.water).toBe(1);
    expect(atFiveDegreesAfterWrap.elements.air).toBe(0);
    expect(atTwentyFiveDegrees.modalities.cardinal).toBe(1);
    expect(atTwentyFiveDegrees.modalities.fixed).toBe(0);
    expect(lastCusp.elements.fire).toBe(0.5);
    expect(lastCusp.elements.earth).toBe(0.5);
    expect(lastCusp.modalities.cardinal).toBe(0.5);
    expect(lastCusp.modalities.fixed).toBe(0.5);
  });

  test("caps all seven categories, computes the requested score and omits unknown ascendants", () => {
    const score = scoreCompatibility(
      compatibilityChart(["sun", 5], ["moon", 90], ["ascendant", 184.99]),
      compatibilityChart(["sun", 125], ["moon", 335], ["ascendant", 35])
    );

    expect(score.elements).toEqual({
      fire: 1,
      earth: 1,
      air: 1,
      water: 1,
    });
    expect(score.modalities).toEqual({
      cardinal: 1,
      fixed: 1,
      mutable: 1,
    });
    expect(score.score).toBeCloseTo(100, 8);

    const chart = calculateNatalChart({
      birthDate: "1990-01-01",
      birthTime: "",
      location: london,
      unknownTime: true,
    });
    expect(toCompatibilityChart(chart).placements).not.toHaveProperty("ascendant");
  });
});
