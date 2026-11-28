import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { normalizeDistrict } from "../utils/analytics";
import useResource from "./useResource";

export function useDistricts() {
  const resource = useResource("/api/districts");
  const records = resource.data?.districts;
  const districts = useMemo(() => (records ?? []).map(normalizeDistrict), [records]);
  return { ...resource, districts };
}

export function useSelectedDistrict(districts) {
  const [params, setParams] = useSearchParams();
  const requestedCode = params.get("district");
  const district = requestedCode === null
    ? districts[0]
    : districts.find(({ code }) => code === requestedCode);
  return {
    district,
    invalid: requestedCode !== null && !district,
    select: (code) => setParams(code ? { district: code } : {}),
  };
}
