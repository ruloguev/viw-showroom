"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { MIRAVEL_LOTS } from "@/data/miravel-lotes";
import type {
  MiravelLot,
  MiravelLotRequest,
  MiravelStatus,
} from "@/types/miravel.types";

const STORAGE_KEY = "viw_miravel_inventory";
const REQUESTS_KEY = "viw_miravel_requests";
const STORAGE_VERSION = 1;

type LotOverride = {
  status?: MiravelStatus;
  listPrice?: number;
};

type InventoryOverrides = Record<string, LotOverride>;

interface MiravelInventoryContextValue {
  lots: MiravelLot[];
  requests: MiravelLotRequest[];
  setLotStatus: (lotId: string, status: MiravelStatus) => void;
  setLotPrice: (lotId: string, listPrice: number) => void;
  /** Advisor: request apartado/vendido; does not change lot status. */
  requestLotStatus: (
    lotId: string,
    requestedStatus: MiravelLotRequest["requestedStatus"],
  ) => void;
  /** Admin: approve applies the requested status; decline changes nothing. */
  resolveRequest: (requestId: string, approve: boolean) => void;
  resetInventory: () => void;
  isReady: boolean;
}

const MiravelInventoryContext =
  createContext<MiravelInventoryContextValue | null>(null);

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
    const valid = new Set(MIRAVEL_LOTS.map((lot) => lot.id));
    return Object.fromEntries(
      Object.entries(parsed.lots).filter(
        ([id, override]) =>
          valid.has(id) &&
          override &&
          (override.status === "disponible" ||
            override.status === "apartado" ||
            override.status === "vendido" ||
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

function readStoredRequests(): MiravelLotRequest[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(REQUESTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MiravelLotRequest[];
    if (!Array.isArray(parsed)) return [];
    const valid = new Set(MIRAVEL_LOTS.map((lot) => lot.id));
    return parsed.filter(
      (r) =>
        r &&
        valid.has(r.lotId) &&
        (r.requestedStatus === "apartado" || r.requestedStatus === "vendido") &&
        (r.state === "pendiente" || r.state === "aprobada" || r.state === "declinada"),
    );
  } catch {
    return [];
  }
}

function persistRequests(requests: MiravelLotRequest[]) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
  } catch {
    // Blocked storage: demo still works in memory.
  }
}

export function MiravelInventoryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [overrides, setOverrides] = useState<InventoryOverrides>({});
  const [requests, setRequests] = useState<MiravelLotRequest[]>([]);
  const [isReady, setIsReady] = useState(false);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setOverrides(readStoredOverrides());
    setRequests(readStoredRequests());
    setIsReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!isReady) return;
    persistOverrides(overrides);
  }, [isReady, overrides]);

  useEffect(() => {
    if (!isReady) return;
    persistRequests(requests);
  }, [isReady, requests]);

  const setLotStatus = useCallback((lotId: string, status: MiravelStatus) => {
    setOverrides((current) => ({
      ...current,
      [lotId]: { ...current[lotId], status },
    }));
  }, []);

  const setLotPrice = useCallback((lotId: string, listPrice: number) => {
    setOverrides((current) => ({
      ...current,
      [lotId]: { ...current[lotId], listPrice },
    }));
  }, []);

  const requestLotStatus = useCallback(
    (
      lotId: string,
      requestedStatus: MiravelLotRequest["requestedStatus"],
    ) => {
      setRequests((current) => {
        // One pending request per lot+status; repeat taps are a no-op.
        if (
          current.some(
            (r) =>
              r.lotId === lotId &&
              r.requestedStatus === requestedStatus &&
              r.state === "pendiente",
          )
        ) {
          return current;
        }
        return [
          {
            id: `${lotId}-${requestedStatus}-${Date.now()}`,
            lotId,
            requestedStatus,
            state: "pendiente" as const,
            createdAt: new Date().toISOString(),
          },
          ...current,
        ];
      });
    },
    [],
  );

  const resolveRequest = useCallback(
    (requestId: string, approve: boolean) => {
      setRequests((current) => {
        const target = current.find((r) => r.id === requestId);
        if (!target || target.state !== "pendiente") return current;
        if (approve) {
          setOverrides((lots) => ({
            ...lots,
            [target.lotId]: {
              ...lots[target.lotId],
              status: target.requestedStatus,
            },
          }));
        }
        return current.map((r) =>
          r.id === requestId
            ? { ...r, state: approve ? ("aprobada" as const) : ("declinada" as const) }
            : r,
        );
      });
    },
    [],
  );

  const resetInventory = useCallback(() => {
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.removeItem(STORAGE_KEY);
        window.sessionStorage.removeItem(REQUESTS_KEY);
      } catch {
        // Ignore blocked storage.
      }
    }
    setOverrides({});
    setRequests([]);
  }, []);

  const lots = useMemo(
    () =>
      MIRAVEL_LOTS.map((lot) => {
        const override = overrides[lot.id];
        if (!override) return lot;
        const listPrice =
          override.listPrice !== undefined ? override.listPrice : lot.listPrice;
        return {
          ...lot,
          status: override.status ?? lot.status,
          listPrice,
          pricePerM2:
            override.listPrice !== undefined
              ? Math.round(listPrice / lot.areaM2)
              : lot.pricePerM2,
        };
      }),
    [overrides],
  );

  const value = useMemo(
    () => ({
      lots,
      requests,
      setLotStatus,
      setLotPrice,
      requestLotStatus,
      resolveRequest,
      resetInventory,
      isReady,
    }),
    [
      lots,
      requests,
      setLotStatus,
      setLotPrice,
      requestLotStatus,
      resolveRequest,
      resetInventory,
      isReady,
    ],
  );

  return (
    <MiravelInventoryContext.Provider value={value}>
      {children}
    </MiravelInventoryContext.Provider>
  );
}

export function useMiravelInventory() {
  const context = useContext(MiravelInventoryContext);
  if (!context) {
    throw new Error(
      "useMiravelInventory must be used within MiravelInventoryProvider",
    );
  }
  return context;
}
