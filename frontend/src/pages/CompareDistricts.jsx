import { ArrowLeftRight, TrendingUp, ChartColumn, Droplets, Equal, ArrowDownRight, } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { buttonClass, DataTable, EmptyState, Panel, ResourceState, Stat } from "../components/Dashboard";
import DimensionCharts from "../components/DimensionCharts";
import DistrictSelector from "../components/DistrictSelector";
import { useDistricts } from "../hooks/useDistricts";
import useResource from "../hooks/useResource";
import { detailPath, dimensions, indicatorDirection, indicatorLabel, indicatorValue, number, placeName, valid } from "../utils/analytics";

function delta(a, b) {
  return valid(a) && valid(b) ? a - b : null;
}

function preferred(key, difference) {
  if (!valid(difference) || !indicatorDirection(key)) {
    return "N/A";
  }

  if (difference === 0) {
    return "Tie";
  }

  return (difference > 0) ===
    (indicatorDirection(key) === "higher")
    ? "District A"
    : "District B";
}

const resultStyles = {
  "District A":
    "bg-teal-100 text-teal-800 font-semibold",

  "District B":
    "bg-blue-100 text-blue-800 font-semibold",

  Tie:
    "bg-yellow-100 text-yellow-900 font-semibold",

  "N/A":
    "text-slate-500",
};

const resultColors = {
  "District A": "#0f766e",
  "District B": "#2563eb",
  Tie: "#eab308",
};

function Insight({
  icon: Icon,
  label,
  value,
  detail,
  result,
}) {
  return (
    <article className="min-w-0 rounded-xl border border-slate-200 p-4">

      <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-600">
        <Icon size={18} aria-hidden="true" />
        {label}
      </h3>

      <p
        className="mt-2 text-2xl font-bold"
        style={{
          color:
            resultColors[result] === "#eab308"
              ? "#854d0e"
              : resultColors[result],
        }}
      >
        {value}
      </p>

      <p className="mt-1 text-sm text-slate-600">
        {detail}
      </p>

    </article>
  );
}

function ComparisonInsights({
  indicators,
  districtNames,
  scoreDifference,
  dimensionGaps,
}) {
  const outcomes = Object.entries(indicators).map(
    ([key, v]) =>
      preferred(key, delta(v.district_a, v.district_b))
  );

  const counts = Object.fromEntries(
    ["District A", "District B", "Tie", "N/A"].map(
      (key) => [
        key,
        outcomes.filter((v) => v === key).length,
      ]
    )
  );

  const total = outcomes.length - counts["N/A"];

  const nameFor = (result) =>
    result === "Tie"
      ? "Both districts"
      : result === "District A"
        ? districtNames[0]
        : result === "District B"
          ? districtNames[1]
          : "Unavailable";

  const scoreResult = !valid(scoreDifference)
    ? "N/A"
    : scoreDifference === 0
      ? "Tie"
      : scoreDifference > 0
        ? "District A"
        : "District B";

  const largest = dimensionGaps[0];

  const poverty = indicators.poverty_absolute;

  const povertyDelta = delta(
    poverty?.district_a,
    poverty?.district_b
  );

  const povertyResult = preferred(
    "poverty_absolute",
    povertyDelta
  );

  const amenities = [
    "piped_water",
    "sanitation",
    "electricity",
  ].map((key) => ({
    key,
    ...indicators[key],
  }));

  const allFull = amenities.every(
    (v) =>
      v.district_a === 100 &&
      v.district_b === 100
  );

  return (
    <Panel title="Comparison Insights">

      {/* Indicator breakdown */}
      <div className="rounded-xl border border-slate-200 p-4">

        <h3 className="font-semibold">
          Socioeconomic indicator breakdown
        </h3>

        <div className="my-3 grid grid-cols-3 gap-3">
          {["District A", "District B", "Tie"].map(
            (key) => (
              <div key={key}>
                <p
                  className="text-2xl font-bold"
                  style={{
                    color:
                      key === "Tie"
                        ? "#854d0e"
                        : resultColors[key],
                  }}
                >
                  {counts[key]}
                </p>

                <p className="text-sm text-slate-600">
                  {key === "Tie"
                    ? "Tied indicators"
                    : nameFor(key)}
                </p>
              </div>
            )
          )}
        </div>

        {/* Segmented comparison bar */}
        {total > 0 ? (
          <div
            className="flex h-4 overflow-hidden rounded-full"
            aria-label="Indicator result breakdown"
          >
            {["District A", "District B", "Tie"]
              .filter((key) => counts[key])
              .map((key) => (
                <div
                  key={key}
                  style={{
                    width: `${counts[key] / total * 100}%`,
                    backgroundColor: resultColors[key],
                  }}
                />
              ))}
          </div>
        ) : (
          <EmptyState>
            No comparable indicators.
          </EmptyState>
        )}

        <p className="mt-2 text-xs text-slate-600">
          {total} comparable indicators ·{" "}
          {counts["N/A"]} unavailable or not ranked.
          Not an overall development ranking.
        </p>

      </div>

      {/* Visual insight cards */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

        <Insight
          icon={TrendingUp}
          label="KRDI score difference"
          value={number(
            valid(scoreDifference)
              ? Math.abs(scoreDifference)
              : null
          )}
          detail={
            nameFor(scoreResult) +
            (scoreResult === "Tie"
              ? " · Equal scores"
              : scoreResult === "N/A"
                ? ""
                : " · Higher score (points)")
          }
          result={scoreResult}
        />

        <Insight
          icon={ChartColumn}
          label="Largest dimension gap"
          value={number(
            largest
              ? Math.abs(largest.difference)
              : null
          )}
          detail={
            largest
              ? dimensionGaps
                .filter(
                  (v) =>
                    Math.abs(v.difference) ===
                    Math.abs(largest.difference)
                )
                .map((v) => v.label)
                .join(" / ") + " · Points"
              : "Unavailable"
          }
        />

        <Insight
          icon={ArrowDownRight}
          label="Absolute poverty gap"
          value={
            valid(povertyDelta)
              ? number(Math.abs(povertyDelta)) + " pp"
              : "N/A"
          }
          detail={
            nameFor(povertyResult) +
            (povertyResult === "Tie"
              ? " · Equal rates"
              : povertyResult === "N/A"
                ? ""
                : " · Lower poverty")
          }
          result={povertyResult}
        />

        {allFull ? (
          <Insight
            icon={Equal}
            label="Equal amenities access"
            value="100%"
            detail="Both districts · Water, sanitation and electricity"
            result="Tie"
          />
        ) : (
          <article className="rounded-xl border border-slate-200 p-4">

            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-600">
              <Droplets size={18} />
              Amenities access
            </h3>

            {amenities.map((v) => (
              <div key={v.key} className="mt-2 text-xs">

                <p>{indicatorLabel(v.key)}</p>

                <span className="font-semibold text-teal-800">
                  A: {indicatorValue(v.key, v.district_a)}
                </span>

                <span className="ml-2 font-semibold text-blue-800">
                  B: {indicatorValue(v.key, v.district_b)}
                </span>

              </div>
            ))}

          </article>
        )}

      </div>

    </Panel>
  );
}

function Results({ comparison, detailA, detailB }) {
  const { district_a: a, district_b: b, indicator_comparison: indicators } = comparison;
  const scoreDifference = delta(a.krdi.score, b.krdi.score);
  const rankDifference = delta(a.krdi.rank, b.krdi.rank);
  const districtNames = [placeName(a.name), placeName(b.name)];
  const profiles = [detailA.data, detailB.data].map((item, i) => item && ({ name: districtNames[i], dimensions: item.dimensions }));
  const dimensionGaps = profiles.every(Boolean) ? dimensions
    .map(([key, label]) => ({ label, difference: delta(profiles[0].dimensions[key], profiles[1].dimensions[key]) }))
    .filter(({ difference }) => valid(difference))
    .sort((first, second) => Math.abs(second.difference) - Math.abs(first.difference)) : [];

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[a, b].map((district, i) => (
          <Stat key={district.code} label={(i ? "B · " : "A · ") + districtNames[i]} value={number(district.krdi.score)}
            color={i ? "text-blue-700" : "text-teal-800"}
            detail={placeName(district.state) + " · Rank " + number(district.krdi.rank) + " · " + (district.krdi.stability ?? "N/A")} />
        ))}
        <Stat label="KRDI score difference" value={valid(scoreDifference) ? number(Math.abs(scoreDifference)) : "N/A"} detail="Points between the two scores" />
        <Stat label="National rank difference" value={valid(rankDifference) ? number(Math.abs(rankDifference)) : "N/A"} detail="Positions between the two districts" />
      </div>
      <ResourceState resource={detailA} label="District A dimensions">
        <ResourceState resource={detailB} label="District B dimensions">
          {profiles.every(Boolean) && <DimensionCharts first={profiles[0]} second={profiles[1]} />}
        </ResourceState>
      </ResourceState>
      <Panel
        title="Socioeconomic Comparison"
        description="The difference is A minus B. Differences between rates are shown in percentage points."
      >
        <DataTable
          label="Socioeconomic comparison"
          columnClasses={[
            "",
            "text-teal-800",
            "text-blue-800",
          ]}
          columns={[
            "Indicator",
            "A · " + districtNames[0],
            "B · " + districtNames[1],
            "Difference (A − B)",
            "District with the better result",
          ]}
        >
          {Object.entries(indicators).map(([key, values]) => {
            const difference = delta(
              values.district_a,
              values.district_b
            );

            const result = preferred(key, difference);

            return (
              <tr key={key}>
                <th scope="row">
                  {indicatorLabel(key)}
                </th>

                <td
                  className={
                    result === "District A" ||
                      result === "Tie"
                      ? resultStyles[result]
                      : ""
                  }
                >
                  {indicatorValue(key, values.district_a)}
                </td>

                <td
                  className={
                    result === "District B" ||
                      result === "Tie"
                      ? resultStyles[result]
                      : ""
                  }
                >
                  {indicatorValue(key, values.district_b)}
                </td>

                <td>
                  {indicatorValue(key, difference, true)}
                </td>

                <td>
                  <span
                    className={
                      "rounded-md px-2 py-1 " +
                      resultStyles[result]
                    }
                  >
                    {result}
                  </span>
                </td>
              </tr>
            );
          })}
        </DataTable>
      </Panel>
      <ComparisonInsights
        indicators={indicators}
        districtNames={districtNames}
        scoreDifference={scoreDifference}
        dimensionGaps={dimensionGaps}
      />
    </>
  );
}

export default function CompareDistricts() {
  const list = useDistricts();
  const [params, setParams] = useSearchParams();
  const { districts } = list;
  const requestedA = params.get("a");
  const requestedB = params.get("b");
  const a = requestedA === null ? districts[0] : districts.find(({ code }) => code === requestedA);
  const b = requestedB === null ? districts.find(({ code }) => code !== a?.code) : districts.find(({ code }) => code === requestedB);
  const same = a && b && a.code === b.code;
  const pair = a && b && !same;
  const comparison = useResource(pair ? "/api/compare?" + new URLSearchParams({ district_a: a.code, district_b: b.code }) : null);
  const detailA = useResource(pair ? detailPath(a.code) : null);
  const detailB = useResource(pair ? detailPath(b.code) : null);

  function select(key, code) {
    const next = new URLSearchParams();
    if (a) next.set("a", a.code);
    if (b) next.set("b", b.code);
    next.set(key, code);
    setParams(next);
  }

  return (
    <div className="space-y-5">
      <Panel title="Choose Districts to Compare" actions={
        <button className={buttonClass + " disabled:opacity-40"} type="button" disabled={!pair} onClick={() => setParams({ a: b.code, b: a.code })}>
          <ArrowLeftRight size={16} /> Swap districts
        </button>
      }>
        <ResourceState resource={list} label="district options" empty={!districts.length && "No districts are available."}>
          <div className="grid gap-5 xl:grid-cols-2">
            <DistrictSelector label="District A" districts={districts} code={a?.code} excluded={same ? undefined : b?.code} onChange={(code) => select("a", code)} />
            <DistrictSelector label="District B" districts={districts} code={b?.code} excluded={same ? undefined : a?.code} onChange={(code) => select("b", code)} />
          </div>
          {!pair && <div className="mt-3"><EmptyState>{same ? "Choose two different districts to compare." : "Choose two available districts to compare."}</EmptyState></div>}
        </ResourceState>
      </Panel>
      {pair && <ResourceState resource={comparison} label="district comparison">
        {comparison.data && <Results comparison={comparison.data} detailA={detailA} detailB={detailB} />}
      </ResourceState>}
    </div>
  );
}
