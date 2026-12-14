"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { MADRECEIBA_LOTS } from "@/data/madreceiba-lots";
import type { LandLot, LandStatus } from "@/types/madreceiba.types";

const STORAGE_KEY = "viw_madreceiba_inventory";
const STORAGE_VERSION = 2;

type LotOverride = {
  status?: LandStatus;
  listPrice?: number;
};

type InventoryOverrides = Record<string, LotOverride>;

interface MadreceibaInventoryContextValue {
  lots: LandLot[];
  setLotStatus: (lotCode: string, status: LandStatus) => void;
  setLotPrice: (lotCode: string, listPrice: number) => void;
  resetInventory: () => void;
  isReady: boolean;
}

const MadreceibaInventoryContext =
  createContext<MadreceibaInventoryContextValue | null>(null);

function readStoredOverrides(): InventoryOverrides {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as {
      version?: number;
      lots?: InventoryOverrides;
    };
    if (parsed?.version !== STORAGE_VERSION) return {};
    if (!parsed?.lots || typeof parsed.lots !== "object") return {};
    const valid = new Set(MADRECEIBA_LOTS.map((lot) => lot.code));
    return Object.fromEntries(
      Object.entries(parsed.lots).filter(
        ([code, override]) =>
          valid.has(code) &&
          override &&
          (override.status === "available" ||
            override.status === "reserved" ||
            override.status === "sold" ||
            typeof override.listPrice === "number"),
      ),
    );
  } catch {
    return {};
  }
}

function persistOverrides(overrides: InventoryOverrides) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: STORAGE_VERSION, lots: overrides }),
    );
  } catch {
    // sessionStorage can be blocked; the showroom still works in memory.
  }
}

export function MadreceibaInventoryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [overrides, setOverrides] = useState<InventoryOverrides>({});
  const [isReady, setIsReady] = useState(false);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setOverrides(readStoredOverrides());
    setIsReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!isReady) return;
    persistOverrides(overrides);
  }, [isReady, overrides]);

  const setLotStatus = useCallback((lotCode: string, status: LandStatus) => {
    setOverrides((current) => ({
      ...current,
      [lotCode]: { ...current[lotCode], status },
    }));
  }, []);

  const setLotPrice = useCallback((lotCode: string, listPrice: number) => {
    setOverrides((current) => ({
      ...current,
      [lotCode]: { ...current[lotCode], listPrice },
    }));
  }, []);

  const resetInventory = useCallback(() => {
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore blocked storage.
      }
    }
    setOverrides({});
  }, []);

  const lots = useMemo(
    () =>
      MADRECEIBA_LOTS.map((lot) => {
        const override = overrides[lot.code];
        if (!override) return lot;
        return {
          ...lot,
          status: override.status ?? lot.status,
          listPrice:
            override.listPrice !== undefined
              ? override.listPrice
              : lot.listPrice,
        };
      }),
    [overrides],
  );

  const value = useMemo(
    () => ({
      lots,
      setLotStatus,
      setLotPrice,
      resetInventory,
      isReady,
    }),
    [lots, setLotStatus, setLotPrice, resetInventory, isReady],
  );

  return (
    <MadreceibaInventoryContext.Provider value={value}>
      {children}
    </MadreceibaInventoryContext.Provider>
  );
}

export function useMadreceibaInventory() {
  const context = useContext(MadreceibaInventoryContext);
  if (!context) {
    throw new Error(
      "useMadreceibaInventory must be used within MadreceibaInventoryProvider",
    );
  }
  return context;
}
