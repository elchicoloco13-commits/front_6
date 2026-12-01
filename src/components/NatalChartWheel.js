import { ZODIAC_SIGNS } from "../services/astrology";

const SIGN_GLYPHS = {
  aries: "♈",
  taurus: "♉",
  gemini: "♊",
  cancer: "♋",
  leo: "♌",
  virgo: "♍",
  libra: "♎",
  scorpio: "♏",
  sagittarius: "♐",
  capricorn: "♑",
  aquarius: "♒",
  pisces: "♓",
};

const PLANET_GLYPHS = {
  sun: "☉",
  moon: "☽",
  mercury: "☿",
  venus: "♀",
  mars: "♂",
  jupiter: "♃",
  saturn: "♄",
  uranus: "♅",
  neptune: "♆",
  pluto: "♇",
};

const ELEMENTS = [
  "fire",
  "earth",
  "air",
  "water",
  "fire",
  "earth",
  "air",
  "water",
  "fire",
  "earth",
  "air",
  "water",
];

const ASPECT_ANGLES = {
  Conjunction: 0,
  Sextile: 60,
  Square: 90,
  Trine: 120,
  Opposition: 180,
};

function point(longitude, radius, anchor) {
  const angle = ((180 - (longitude - anchor)) * Math.PI) / 180;
  return {
    x: 210 + radius * Math.cos(angle),
    y: 210 - radius * Math.sin(angle),
  };
}

function getPlanetByName(planets, name) {
  return planets.find((planet) => planet.label === name);
}

export default function NatalChartWheel({ chart }) {
  const anchor = chart.ascendant?.longitude || 0;
  const planets = chart.planets.filter((planet) => PLANET_GLYPHS[planet.key]);
  const planetPoints = planets.map((planet) => ({
    ...planet,
    point: point(planet.longitude, 127, anchor),
  }));
  const aspects = chart.aspects.filter((aspect) => {
    const targetAngle = ASPECT_ANGLES[aspect.type];
    const first = getPlanetByName(planets, aspect.point1);
    const second = getPlanetByName(planets, aspect.point2);
    if (!first || !second || targetAngle === undefined) return false;
    const separation = Math.abs(first.longitude - second.longitude) % 360;
    const distance = Math.min(separation, 360 - separation);
    return Math.abs(distance - targetAngle) <= 8;
  });

  return (
    <figure className="natal-wheel">
      <svg viewBox="0 0 420 420" role="img" aria-labelledby="wheel-title">
        <title id="wheel-title">
          Natal chart wheel{chart.ascendant ? "" : " without a known birth time"}
        </title>
        <circle className="wheel-ring" cx="210" cy="210" r="188" />
        <circle className="wheel-ring" cx="210" cy="210" r="145" />
        <circle className="wheel-ring" cx="210" cy="210" r="108" />
        <circle className="wheel-ring wheel-inner" cx="210" cy="210" r="48" />

        {ZODIAC_SIGNS.map((sign, index) => {
          const longitude = index * 30;
          const outer = point(longitude, 188, anchor);
          const inner = point(longitude, 145, anchor);
          const label = point(longitude + 15, 166, anchor);
          return (
            <g key={sign} className={`wheel-sign ${ELEMENTS[index]}`}>
              <line
                x1={outer.x}
                y1={outer.y}
                x2={inner.x}
                y2={inner.y}
                className="wheel-spoke"
              />
              <text x={label.x} y={label.y} textAnchor="middle">
                {SIGN_GLYPHS[sign]}
              </text>
            </g>
          );
        })}

        {chart.houses.map((house) => {
          const start = point(house.longitude, 145, anchor);
          const label = point(house.longitude + 15, 74, anchor);
          return (
            <g key={house.number}>
              <line
                x1="210"
                y1="210"
                x2={start.x}
                y2={start.y}
                className={`wheel-house-line${house.number % 3 === 1 ? " axis" : ""}`}
              />
              <text
                x={label.x}
                y={label.y}
                textAnchor="middle"
                className="wheel-house-number"
              >
                {house.number}
              </text>
            </g>
          );
        })}

        {aspects.map((aspect, index) => {
          const first = getPlanetByName(planets, aspect.point1);
          const second = getPlanetByName(planets, aspect.point2);
          if (!first || !second) return null;
          const start = point(first.longitude, 104, anchor);
          const end = point(second.longitude, 104, anchor);
          return (
            <line
              key={`${aspect.point1}-${aspect.type}-${aspect.point2}-${index}`}
              x1={start.x}
              y1={start.y}
              x2={end.x}
              y2={end.y}
              className={`wheel-aspect ${aspect.type.toLowerCase()}`}
            />
          );
        })}

        {planetPoints.map((planet) => (
          <g key={planet.key} className="wheel-planet">
            <circle cx={planet.point.x} cy={planet.point.y} r="11" />
            <text
              x={planet.point.x}
              y={planet.point.y + 4}
              textAnchor="middle"
              aria-hidden="true"
            >
              {PLANET_GLYPHS[planet.key]}
            </text>
            <title>
              {planet.label}: {planet.degreeFormatted} {planet.sign}
            </title>
          </g>
        ))}

        {chart.ascendant && (
          <text x="23" y="215" className="wheel-ascendant-label">
            ASC
          </text>
        )}
      </svg>
      <figcaption>
        {chart.ascendant
          ? "Ascendant anchored at the left horizon"
          : "Birth time unknown — zodiac wheel is not oriented to an Ascendant"}
      </figcaption>
    </figure>
  );
}
