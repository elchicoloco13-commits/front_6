import { Horoscope, Origin } from "circular-natal-horoscope-js";

const PLANET_KEYS = [
  "sun",
  "moon",
  "mercury",
  "venus",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
  "pluto",
];

export const ZODIAC_SIGNS = [
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
];

const SIGN_QUALITIES = {
  aries: ["fire", "cardinal"],
  taurus: ["earth", "fixed"],
  gemini: ["air", "mutable"],
  cancer: ["water", "cardinal"],
  leo: ["fire", "fixed"],
  virgo: ["earth", "mutable"],
  libra: ["air", "cardinal"],
  scorpio: ["water", "fixed"],
  sagittarius: ["fire", "mutable"],
  capricorn: ["earth", "cardinal"],
  aquarius: ["air", "fixed"],
  pisces: ["water", "mutable"],
};

const ELEMENTS = ["fire", "earth", "air", "water"];
const MODALITIES = ["cardinal", "fixed", "mutable"];

function assertBirthDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  if (!match) throw new Error("Enter a valid birth date.");

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    leapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  if (year < 1 || month < 1 || month > 12 || day < 1 || day > daysInMonth[month - 1]) {
    throw new Error("Enter a valid birth date.");
  }

  return { year, month, day };
}

function assertCoordinates(location) {
  const latitude = Number(location?.latitude);
  const longitude = Number(location?.longitude);

  if (
    !location?.label ||
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error("Choose a valid birth location before calculating.");
  }

  return { latitude, longitude };
}

function longitudeOf(position) {
  return Number(position?.ChartPosition?.Ecliptic?.DecimalDegrees);
}

function serializePosition(position) {
  const longitude = longitudeOf(position);
  return {
    key: position.key,
    label: position.label,
    longitude,
    sign: position.Sign.key,
    degreeInSign: Number((((longitude % 30) + 30) % 30).toFixed(4)),
    degreeFormatted: position.ChartPosition.Ecliptic.ArcDegreesFormatted30,
    retrograde: Boolean(position.isRetrograde),
  };
}

export function calculateNatalChart({
  birthDate,
  birthTime,
  location,
  unknownTime = false,
}) {
  const { year, month, day } = assertBirthDate(birthDate);
  const { latitude, longitude } = assertCoordinates(location);
  const hasBirthTime = !unknownTime;
  const timeMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(birthTime || "");

  if (hasBirthTime && !timeMatch) {
    throw new Error("Enter a valid birth time, or select unknown birth time.");
  }

  const hour = hasBirthTime ? Number(timeMatch[1]) : 12;
  const minute = hasBirthTime ? Number(timeMatch[2]) : 0;
  const origin = new Origin({
    year,
    month: month - 1,
    date: day,
    hour,
    minute,
    latitude,
    longitude,
  });
  const horoscope = new Horoscope({
    origin,
    houseSystem: "placidus",
    zodiac: "tropical",
    aspectPoints: hasBirthTime ? ["bodies", "angles"] : ["bodies"],
    aspectWithPoints: hasBirthTime ? ["bodies", "angles"] : ["bodies"],
    aspectTypes: ["major"],
    language: "en",
  });

  const planets = horoscope.CelestialBodies.all
    .filter((planet) => PLANET_KEYS.includes(planet.key))
    .map(serializePosition);
  const planetAndAngleKeys = hasBirthTime
    ? [...PLANET_KEYS, "ascendant", "midheaven"]
    : PLANET_KEYS;
  const aspects = horoscope.Aspects.all
    .filter(
      (aspect) =>
        planetAndAngleKeys.includes(aspect.point1Key) &&
        planetAndAngleKeys.includes(aspect.point2Key)
    )
    .map((aspect) => ({
      point1: aspect.point1Label,
      point2: aspect.point2Label,
      type: aspect.label,
      orb: Number(aspect.orb),
    }));

  return {
    version: 1,
    zodiac: "tropical",
    houseSystem: hasBirthTime ? "placidus" : null,
    birth: {
      date: birthDate,
      time: hasBirthTime ? birthTime : null,
      timeUnknown: !hasBirthTime,
      location: location.label,
      latitude,
      longitude,
      timeZone: origin.timezone?.name || origin.timezone,
      utc: hasBirthTime ? origin.utcTimeFormatted : null,
    },
    planets,
    ascendant: hasBirthTime ? serializePosition(horoscope.Ascendant) : null,
    midheaven: hasBirthTime ? serializePosition(horoscope.Midheaven) : null,
    houses: hasBirthTime
      ? horoscope.Houses.map((house) => ({
          number: house.id,
          longitude: Number(
            house.ChartPosition.StartPosition.Ecliptic.DecimalDegrees
          ),
          sign: house.Sign.key,
        }))
      : [],
    aspects,
  };
}

function getCuspSigns(placement) {
  const longitude = Number(placement.longitude);
  if (!Number.isFinite(longitude)) return [];

  const normalizedLongitude = ((longitude % 360) + 360) % 360;
  const signIndex = Math.floor(normalizedLongitude / 30);
  const degree = Number((normalizedLongitude - signIndex * 30).toFixed(10));

  if (degree < 5) {
    return [
      { sign: ZODIAC_SIGNS[(signIndex + 11) % 12], weight: 0.5 },
      { sign: ZODIAC_SIGNS[signIndex], weight: 0.5 },
    ];
  }
  if (degree > 25) {
    return [
      { sign: ZODIAC_SIGNS[signIndex], weight: 0.5 },
      { sign: ZODIAC_SIGNS[(signIndex + 1) % 12], weight: 0.5 },
    ];
  }
  return [{ sign: ZODIAC_SIGNS[signIndex], weight: 1 }];
}

export function scoreCompatibility(firstChart, secondChart) {
  const elements = Object.fromEntries(ELEMENTS.map((key) => [key, 0]));
  const modalities = Object.fromEntries(MODALITIES.map((key) => [key, 0]));

  [firstChart, secondChart].forEach((chart) => {
    ["sun", "moon", "ascendant"].forEach((key) => {
      const placement = chart?.placements?.[key];
      if (!placement) return;

      getCuspSigns(placement).forEach(({ sign, weight }) => {
        const qualities = SIGN_QUALITIES[sign];
        if (!qualities) return;
        elements[qualities[0]] += weight;
        modalities[qualities[1]] += weight;
      });
    });
  });

  Object.keys(elements).forEach((key) => {
    elements[key] = Math.min(1, elements[key]);
  });
  Object.keys(modalities).forEach((key) => {
    modalities[key] = Math.min(1, modalities[key]);
  });

  const coverage =
    Object.values(elements).reduce((sum, score) => sum + score, 0) +
    Object.values(modalities).reduce((sum, score) => sum + score, 0);

  return {
    elements,
    modalities,
    score: (coverage / 7) * 100,
  };
}

export function toCompatibilityChart(chart) {
  const placements = {};
  ["sun", "moon"].forEach((key) => {
    const planet = chart?.planets?.find((item) => item.key === key);
    if (planet) placements[key] = { longitude: planet.longitude };
  });
  if (chart?.ascendant) {
    placements.ascendant = { longitude: chart.ascendant.longitude };
  }
  return { placements };
}
