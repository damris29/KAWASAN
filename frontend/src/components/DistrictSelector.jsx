import { useId, useState } from "react";
import { statesFor } from "../utils/analytics";
import { fieldClass } from "./Dashboard";

const defaults = {
  Johor: "Johor Bahru",
  Kedah: "Kota Setar",
  Kelantan: "Kota Bharu",
  Melaka: "Melaka Tengah",
  "Negeri Sembilan": "Seremban",
  Pahang: "Kuantan",
  "Pulau Pinang": "Timur Laut",
  Perak: "Kinta",
  Selangor: "Petaling",
  Terengganu: "Kuala Terengganu",
  Sabah: "Kota Kinabalu",
  Sarawak: "Kuching",
};

export default function DistrictSelector({
  label,
  districts,
  code,
  onChange,
  excluded,
}) {
  const [filter, setFilter] = useState(null);

  const current = districts.find(
    (item) => item.code === code
  );

  const state =
    filter?.code === code
      ? filter.state
      : (current?.state ?? "");

  const id = useId();

  const options = districts
    .filter(
      (item) =>
        item.code !== excluded &&
        (!state || state === item.state)
    )
    .sort((a, b) =>
      a.name.localeCompare(b.name) ||
      a.state.localeCompare(b.state)
    );

  function changeState(region) {
    const candidates = districts
      .filter(
        (item) =>
          item.code !== excluded &&
          (!region || item.state === region)
      )
      .sort((a, b) => a.name.localeCompare(b.name));

    const next =
      (!region &&
        candidates.find((item) => item.code === code)) ||
      candidates.find(
        (item) => item.name === defaults[region]
      ) ||
      candidates[0];

    if (!next) return;

    setFilter({
      code: next.code,
      state: region,
    });

    if (next.code !== code) {
      onChange(next.code);
    }
  }

  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 font-semibold">
        {label}
      </legend>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm text-slate-700">
          State or territory

          <select
            className={fieldClass}
            value={state}
            onChange={(event) =>
              changeState(event.target.value)
            }
          >
            <option value="">All states</option>

            {statesFor(
              districts.filter(
                (item) => item.code !== excluded
              )
            ).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>

        <label className="text-sm text-slate-700">
          District

          <select
            className={fieldClass}
            value={code ?? ""}
            onChange={(event) => {
              setFilter({
                code: event.target.value,
                state,
              });

              onChange(event.target.value);
            }}
            aria-describedby={id}
          >
            <option value="" disabled>
              Choose a district
            </option>

            {options.map(
              ({ code: value, name, state: region }) => (
                <option value={value} key={value}>
                  {name}
                  {!state && ` · ${region}`}
                </option>
              )
            )}
          </select>
        </label>
      </div>

      <p id={id} className="mt-2 text-xs text-slate-600">
        {options.length
          ? options.length + " available"
          : "No matching districts."}
      </p>
    </fieldset>
  );
}