"use client";

import { createContext, useContext, useState } from "react";

export type AvailabilityFilter = "all" | "in_stock" | "out_of_stock";

interface CatalogAvailabilityContextValue {
  availability: AvailabilityFilter;
  setAvailability: (val: AvailabilityFilter) => void;
}

const CatalogAvailabilityContext = createContext<CatalogAvailabilityContextValue>({
  availability: "all",
  setAvailability: () => {},
});

export function CatalogAvailabilityProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [availability, setAvailability] = useState<AvailabilityFilter>("all");
  return (
    <CatalogAvailabilityContext.Provider value={{ availability, setAvailability }}>
      {children}
    </CatalogAvailabilityContext.Provider>
  );
}

export function useCatalogAvailability() {
  return useContext(CatalogAvailabilityContext);
}
