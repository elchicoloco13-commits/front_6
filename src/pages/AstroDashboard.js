import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "../components/Seo";
import NatalChartWheel from "../components/NatalChartWheel";
import {
  calculateNatalChart,
  scoreCompatibility,
  toCompatibilityChart,
} from "../services/astrology";
import {
  createSavedChart,
  deleteSavedChart,
  listSavedCharts,
  updateSavedChart,
} from "../services/chartStorage";
import { findBirthLocations } from "../services/geocoding";
import "./AstroDashboard.css";

const EMPTY_FORM = {
  name: "",
  birthDate: "",
  birthTime: "",
  timeUnknown: false,
  location: "",
};

function hasSession() {
  try {
    return Boolean(JSON.parse(sessionStorage.getItem("wp-auth") || "null")?.token);
  } catch {
    return false;
  }
}

function formatName(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function getStoredChart(savedChart) {
  return savedChart?.data || savedChart?.chart;
}

export default function AstroDashboard() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [places, setPlaces] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [preview, setPreview] = useState(null);
  const [previewIsSaved, setPreviewIsSaved] = useState(false);
  const [savedCharts, setSavedCharts] = useState([]);
  const [authenticated] = useState(hasSession);
  const [loadingCharts, setLoadingCharts] = useState(false);
  const [findingLocation, setFindingLocation] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editId, setEditId] = useState(null);
  const [compareIds, setCompareIds] = useState(["", ""]);

  useEffect(() => {
    if (!authenticated) return undefined;
    let active = true;
    setLoadingCharts(true);
    listSavedCharts()
      .then((charts) => {
        if (active) setSavedCharts(Array.isArray(charts) ? charts : []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoadingCharts(false);
      });
    return () => {
      active = false;
    };
  }, [authenticated]);

  const comparison = useMemo(() => {
    if (!compareIds[0] || !compareIds[1] || compareIds[0] === compareIds[1]) {
      return null;
    }
    const first = savedCharts.find((chart) => String(chart.id) === compareIds[0]);
    const second = savedCharts.find((chart) => String(chart.id) === compareIds[1]);
    if (!first || !second) return null;
    return scoreCompatibility(
      toCompatibilityChart(getStoredChart(first)),
      toCompatibilityChart(getStoredChart(second))
    );
  }, [compareIds, savedCharts]);

  const changeForm = (field) => (event) => {
    const value =
      event.target.type === "checkbox" ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
    if (field === "location") {
      setPlaces([]);
      setSelectedLocation(null);
    }
    setPreview(null);
    setPreviewIsSaved(false);
    setError("");
    setNotice("");
  };

  const handleFindLocation = async () => {
    setFindingLocation(true);
    setError("");
    setPlaces([]);
    setSelectedLocation(null);
    try {
      const results = await findBirthLocations(form.location);
      if (results.length === 0) {
        setError("No matching places found. Try a nearby town or a fuller name.");
      } else {
        setPlaces(results);
        setSelectedLocation(results[0]);
      }
    } catch (locationError) {
      setError(locationError.message);
    } finally {
      setFindingLocation(false);
    }
  };

  const clearEdit = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
    setSelectedLocation(null);
    setPlaces([]);
  };

  const handleCalculate = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!selectedLocation) {
      setError("Search for and choose the birth location first.");
      return;
    }

    try {
      const chart = calculateNatalChart({
        birthDate: form.birthDate,
        birthTime: form.birthTime,
        location: selectedLocation,
        unknownTime: form.timeUnknown,
      });
      setPreview(chart);
      setPreviewIsSaved(false);

      if (editId) {
        setSaving(true);
        const updated = await updateSavedChart(editId, form.name, chart);
        setSavedCharts((charts) =>
          charts.map((item) => (String(item.id) === String(editId) ? updated : item))
        );
        setPreviewIsSaved(true);
        setNotice("Your chart has been updated.");
        setEditId(null);
      }
    } catch (calculationError) {
      setError(calculationError.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    if (!preview) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const saved = await createSavedChart(form.name, preview);
      setSavedCharts((charts) => [...charts, saved]);
      setPreviewIsSaved(true);
      setNotice("Your natal chart has been saved.");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (savedChart) => {
    const chart = getStoredChart(savedChart);
    setEditId(savedChart.id);
    setForm({
      name: savedChart.name,
      birthDate: chart.birth.date,
      birthTime: chart.birth.time || "",
      timeUnknown: chart.birth.timeUnknown,
      location: chart.birth.location,
    });
    setSelectedLocation({
      label: chart.birth.location,
      latitude: chart.birth.latitude,
      longitude: chart.birth.longitude,
    });
    setPlaces([]);
    setPreview(null);
    setPreviewIsSaved(false);
    setError("");
    setNotice(`Editing ${savedChart.name}. Calculate to save your changes.`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (savedChart) => {
    if (!window.confirm(`Delete "${savedChart.name}"? This cannot be undone.`)) {
      return;
    }
    setError("");
    setNotice("");
    try {
      await deleteSavedChart(savedChart.id);
      setSavedCharts((charts) =>
        charts.filter((chart) => String(chart.id) !== String(savedChart.id))
      );
      setCompareIds((ids) =>
        ids.map((id) => (id === String(savedChart.id) ? "" : id))
      );
      if (String(editId) === String(savedChart.id)) clearEdit();
      setNotice("The chart has been deleted.");
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  const updateCompareId = (index, value) => {
    setCompareIds((current) =>
      current.map((id, itemIndex) => (itemIndex === index ? value : id))
    );
  };

  return (
    <main className="astro-dashboard">
      <Seo
        title="Chart Studio"
        description="Calculate, save, and compare natal charts with Astropersonality Chart Studio."
        noindex
      />
      <header className="astro-dashboard-header">
        <div className="astro-eyebrow">Astropersonality · Chart studio</div>
        <h1>Your sky, mapped.</h1>
        <p>
          Calculate a birth chart, keep your favourite skies close, and explore
          the patterns two charts share.
        </p>
      </header>

      {(error || notice) && (
        <div
          className={`astro-message${error ? " error" : ""}`}
          role={error ? "alert" : "status"}
        >
          {error || notice}
        </div>
      )}

      <section className="astro-section" aria-labelledby="natal-title">
        <div className="astro-section-heading">
          <span className="astro-step">01</span>
          <div>
            <h2 id="natal-title">Natal chart calculator</h2>
            <p>Enter the local birth details for a tropical chart.</p>
          </div>
        </div>

        <form className="astro-form" onSubmit={handleCalculate}>
          <label className="astro-field">
            Chart name
            <input
              type="text"
              maxLength={60}
              required
              value={form.name}
              onChange={changeForm("name")}
              placeholder="e.g. My birth chart"
            />
          </label>

          <label className="astro-field">
            Birth date
            <input
              type="date"
              required
              value={form.birthDate}
              onChange={changeForm("birthDate")}
            />
          </label>

          <label className="astro-field">
            Local birth time
            <input
              type="time"
              value={form.birthTime}
              disabled={form.timeUnknown}
              required={!form.timeUnknown}
              onChange={changeForm("birthTime")}
            />
          </label>

          <label className="astro-field astro-location-field">
            Birth location
            <span className="astro-location-controls">
              <input
                type="search"
                required
                value={form.location}
                onChange={changeForm("location")}
                placeholder="City, region or country"
              />
              <button
                type="button"
                className="astro-button secondary"
                disabled={findingLocation || form.location.trim().length < 2}
                onClick={handleFindLocation}
              >
                {findingLocation ? "Searching…" : "Find"}
              </button>
            </span>
          </label>

          {places.length > 0 && (
            <label className="astro-field astro-place-select">
              Matching locations
              <select
                value={places.indexOf(selectedLocation)}
                onChange={(event) =>
                  setSelectedLocation(places[Number(event.target.value)])
                }
              >
                {places.map((place, index) => (
                  <option key={`${place.latitude}-${place.longitude}`} value={index}>
                    {place.label}
                  </option>
                ))}
              </select>
              <small>
                Selected: {selectedLocation?.latitude.toFixed(3)},{" "}
                {selectedLocation?.longitude.toFixed(3)}
              </small>
            </label>
          )}

          <label className="astro-time-unknown">
            <input
              type="checkbox"
              checked={form.timeUnknown}
              onChange={changeForm("timeUnknown")}
            />
            <span>I don’t know the birth time</span>
          </label>
          {form.timeUnknown && (
            <p className="astro-note astro-time-note">
              Planet positions use local noon as a reference. No Ascendant or
              houses will be shown.
            </p>
          )}

          <div className="astro-form-actions">
            <button type="submit" className="astro-button" disabled={saving}>
              {saving
                ? "Saving…"
                : editId
                  ? "Calculate & update"
                  : "Calculate chart"}
            </button>
            {editId && (
              <button
                type="button"
                className="astro-button secondary"
                onClick={clearEdit}
              >
                Cancel edit
              </button>
            )}
          </div>
          <p className="astro-note astro-location-note">
            Place lookup uses OpenStreetMap Nominatim. Birth time is interpreted
            in the location’s historical time zone, including daylight-saving
            changes.
          </p>
        </form>

        {preview && (
          <div className="astro-report">
            <div className="astro-report-heading">
              <div>
                <div className="astro-eyebrow">Your chart</div>
                <h3>{form.name}</h3>
                <p>
                  {preview.birth.location} · {preview.birth.date}
                  {preview.birth.time ? ` · ${preview.birth.time}` : " · time unknown"}
                  {preview.birth.timeZone ? ` · ${preview.birth.timeZone}` : ""}
                </p>
              </div>
              {authenticated ? (
                !editId &&
                !previewIsSaved && (
                  <button
                    type="button"
                    className="astro-button"
                    onClick={handleSave}
                    disabled={saving || savedCharts.length >= 5}
                  >
                    {saving
                      ? "Saving…"
                      : savedCharts.length >= 5
                        ? "Chart limit reached"
                        : "Save chart"}
                  </button>
                )
              ) : (
                <Link className="astro-button" to="/login">
                  Sign in to save
                </Link>
              )}
            </div>

            <div className="astro-report-grid">
              <NatalChartWheel chart={preview} />
              <div className="astro-placement-list">
                <h4>Planetary placements</h4>
                {preview.ascendant && (
                  <div className="astro-placement">
                    <span>Ascendant</span>
                    <strong>
                      {formatName(preview.ascendant.sign)}{" "}
                      <small>{preview.ascendant.degreeFormatted}</small>
                    </strong>
                  </div>
                )}
                {preview.planets.map((planet) => (
                  <div className="astro-placement" key={planet.key}>
                    <span>{planet.label}</span>
                    <strong>
                      {formatName(planet.sign)}{" "}
                      <small>{planet.degreeFormatted}</small>
                      {planet.retrograde ? " ℞" : ""}
                    </strong>
                  </div>
                ))}
                <h4 className="astro-aspects-heading">Major aspects</h4>
                {preview.aspects.length === 0 ? (
                  <p className="astro-note">No major aspects in this chart.</p>
                ) : (
                  <ul className="astro-aspect-list">
                    {preview.aspects.map((aspect, index) => (
                      <li key={`${aspect.point1}-${aspect.type}-${aspect.point2}-${index}`}>
                        <span>{aspect.point1}</span> {aspect.type.toLowerCase()}{" "}
                        <span>{aspect.point2}</span>
                        <small>orb {aspect.orb.toFixed(1)}°</small>
                      </li>
                    ))}
                  </ul>
                )}
                {preview.houses.length > 0 && (
                  <p className="astro-note">
                    House system: Placidus · {preview.houses.length} house cusps
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="astro-section" aria-labelledby="saved-title">
        <div className="astro-section-heading">
          <span className="astro-step">02</span>
          <div>
            <h2 id="saved-title">Your saved charts</h2>
            <p>Private to your account, with room for up to five charts.</p>
          </div>
        </div>

        {!authenticated ? (
          <div className="astro-empty-state">
            <p>Sign in with your Astropersonality account to save and compare charts.</p>
            <Link to="/login" className="astro-button secondary">
              Sign in
            </Link>
          </div>
        ) : loadingCharts ? (
          <p className="astro-note">Loading your charts…</p>
        ) : savedCharts.length === 0 ? (
          <p className="astro-empty-state">
            Your chart collection is empty. Calculate a chart above to get started.
          </p>
        ) : (
          <div className="astro-saved-list">
            {savedCharts.map((savedChart) => {
              const chart = getStoredChart(savedChart);
              return (
                <article className="astro-saved-card" key={savedChart.id}>
                  <div>
                    <h3>{savedChart.name}</h3>
                    <p>
                      {chart.birth.date} · {chart.birth.location}
                    </p>
                  </div>
                  <div className="astro-card-actions">
                    <button
                      type="button"
                      className="astro-text-button"
                      onClick={() => {
                        setPreview(chart);
                        setPreviewIsSaved(true);
                        setForm((current) => ({ ...current, name: savedChart.name }));
                      }}
                    >
                      View
                    </button>
                    <button
                      type="button"
                      className="astro-text-button"
                      onClick={() => handleEdit(savedChart)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="astro-text-button danger"
                      onClick={() => handleDelete(savedChart)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="astro-section" aria-labelledby="compatibility-title">
        <div className="astro-section-heading">
          <span className="astro-step">03</span>
          <div>
            <h2 id="compatibility-title">Compatibility</h2>
            <p>
              Compare Sun, Moon and known Ascendant placements across two charts.
            </p>
          </div>
        </div>

        {savedCharts.length < 2 ? (
          <p className="astro-empty-state">
            Save at least two charts to see their element and modality balance.
          </p>
        ) : (
          <>
            <div className="astro-compare-selects">
              {[0, 1].map((index) => (
                <label className="astro-field" key={index}>
                  {index === 0 ? "First chart" : "Second chart"}
                  <select
                    value={compareIds[index]}
                    onChange={(event) => updateCompareId(index, event.target.value)}
                  >
                    <option value="">Choose a saved chart</option>
                    {savedCharts.map((chart) => (
                      <option key={chart.id} value={chart.id}>
                        {chart.name}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            {comparison && (
              <div className="astro-compatibility-result">
                <div className="astro-score">
                  <span>{comparison.score.toFixed(1)}%</span>
                  <small>category coverage</small>
                </div>
                <div className="astro-score-breakdown">
                  <div>
                    <h3>Elements</h3>
                    {Object.entries(comparison.elements).map(([name, value]) => (
                      <ScoreRow key={name} name={name} value={value} />
                    ))}
                  </div>
                  <div>
                    <h3>Modalities</h3>
                    {Object.entries(comparison.modalities).map(([name, value]) => (
                      <ScoreRow key={name} name={name} value={value} />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}

function ScoreRow({ name, value }) {
  return (
    <div className="astro-score-row">
      <span>{formatName(name)}</span>
      <span className="astro-score-bar" aria-hidden="true">
        <span style={{ width: `${value * 100}%` }} />
      </span>
      <strong>{value.toFixed(1)}</strong>
    </div>
  );
}
