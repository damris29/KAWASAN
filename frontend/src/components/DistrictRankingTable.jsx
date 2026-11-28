import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { bands, districtLink, noBand, number, statesFor } from "../utils/analytics";
import { buttonClass, DataTable, EmptyState, fieldClass, linkClass, Panel } from "./Dashboard";

const pageSize = 15;
const defaultFilters = { state: "", category: "", sort: "rank" };

export default function DistrictRankingTable({ districts }) {
  const [filters, setFilters] = useState(defaultFilters);
  const [page, setPage] = useState(0);
  const filtered = useMemo(() => {
    const matchingDistricts = districts.filter((district) => {
      const matchesState = !filters.state || district.state === filters.state;
      const matchesCategory = !filters.category || district.category === filters.category;
      return matchesState && matchesCategory;
    });

    return matchingDistricts.sort((first, second) => {
      const rankOrder = (first.rank ?? Infinity) - (second.rank ?? Infinity);
      if (filters.sort === "score") {
        const scoreOrder = (second.score ?? -Infinity) - (first.score ?? -Infinity);
        if (scoreOrder) return scoreOrder;
      }

      return rankOrder || first.name.localeCompare(second.name);
    });
  }, [districts, filters]);
  const pageStart = page * pageSize;
  const visible = filtered.slice(pageStart, pageStart + pageSize);

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(0);
  }

  function resetFilters() {
    setFilters(defaultFilters);
    setPage(0);
  }

  return (
    <Panel title="National District Rankings" description="Districts with the same rank share a position. The score bands are exploratory.">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm">State or territory
          <select className={fieldClass} value={filters.state} onChange={(event) => updateFilter("state", event.target.value)}>
            <option value="">All states</option>
            {statesFor(districts).map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label className="text-sm">KRDI band
          <select className={fieldClass} value={filters.category} onChange={(event) => updateFilter("category", event.target.value)}>
            <option value="">All bands</option>
            {[...bands, noBand].map(({ label }) => <option key={label}>{label}</option>)}
          </select>
        </label>
        <label className="text-sm">Sort by
          <select className={fieldClass} value={filters.sort} onChange={(event) => updateFilter("sort", event.target.value)}>
            <option value="rank">National rank</option>
            <option value="score">Highest KRDI score</option>
          </select>
        </label>
      </div>
      <div className="my-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600" role="status">{filtered.length} {filtered.length === 1 ? "matching district" : "matching districts"}</p>
        <button type="button" className={buttonClass} onClick={resetFilters}>Reset filters</button>
      </div>
      {visible.length ? (
        <>
          <DataTable label="District rankings" columns={["Rank", "District", "State", "KRDI", "Band", "Rank stability", "Profile"]}>
            {visible.map((district) => (
              <tr key={district.code}>
                <td>{number(district.rank)}</td><th scope="row">{district.name}</th><td>{district.state}</td>
                <td>{number(district.score)}</td><td>{district.category}</td><td>{district.stability ?? "N/A"}</td>
                <td><Link to={districtLink(district.code)} className={linkClass} aria-label={"View " + district.name}>View district</Link></td>
              </tr>
            ))}
          </DataTable>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
            <p>{pageStart + 1}–{pageStart + visible.length} of {filtered.length}</p>
            <div className="flex gap-2 [&_button:disabled]:opacity-40">
              <button type="button" className={buttonClass} disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
              <button type="button" className={buttonClass} disabled={(page + 1) * pageSize >= filtered.length} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          </div>
        </>
      ) : <EmptyState>No districts match these filters.</EmptyState>}
    </Panel>
  );
}
