import { useState, useLayoutEffect } from "react";
export default function useStored(key, initial) {
  const name = "pz-" + key;
  const [value, set] = useState(
    () => JSON.parse(localStorage.getItem(name)) ?? initial,
  );
  useLayoutEffect(() => {
    localStorage.setItem(name, JSON.stringify(value));
  }, [name, value]);
  return [value, set];
}
