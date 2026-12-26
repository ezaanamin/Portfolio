import React, { createContext, useContext, useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  fetchSmartApplyPortfolio,
  getFallbackPortfolioData,
} from "../services/smartApplyApi";

const CACHE_KEY = "smartapply_portfolio_cache_v1";

function readCachedData() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      Array.isArray(parsed.experiences) &&
      Array.isArray(parsed.projects) &&
      Array.isArray(parsed.education)
    ) {
      return { ...parsed, source: "cache" };
    }
  } catch (_) {
    // Ignore storage errors (private browsing / quota)
  }
  return null;
}

function writeCachedData(data) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        experiences: data.experiences,
        projects: data.projects,
        education: data.education,
        fetchedAt: data.fetchedAt || Date.now(),
      })
    );
  } catch (_) {
    // Ignore storage errors
  }
}

const SmartApplyContext = createContext(null);

export function SmartApplyProvider({ children }) {
  const [state, setState] = useState(() => {
    const cached = readCachedData();
    const initial = cached || getFallbackPortfolioData();
    return {
      ...initial,
      isLoading: true,
      error: null,
    };
  });

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;

    fetchSmartApplyPortfolio({ signal: controller.signal })
      .then((fresh) => {
        if (!mounted) return;
        const fallback = getFallbackPortfolioData();
        const next = {
          experiences: fresh.experiences.length > 0 ? fresh.experiences : fallback.experiences,
          projects: fresh.projects.length > 0 ? fresh.projects : fallback.projects,
          education: fresh.education.length > 0 ? fresh.education : fallback.education,
          source: "api",
          fetchedAt: fresh.fetchedAt,
          isLoading: false,
          error: null,
        };
        writeCachedData(next);
        setState(next);

        if (typeof window !== "undefined") {
          window.requestAnimationFrame(() => {
            try {
              ScrollTrigger.refresh();
            } catch (_) {
              // Ignore if ScrollTrigger not initialized
            }
          });
        }
      })
      .catch((err) => {
        if (!mounted || err?.name === "AbortError") return;
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: err?.message || "Failed to sync with SmartApply API",
        }));
      });

    return () => {
      mounted = false;
      controller.abort();
    };
  }, []);

  return (
    <SmartApplyContext.Provider value={state}>
      {children}
    </SmartApplyContext.Provider>
  );
}

export function useSmartApplyData() {
  const ctx = useContext(SmartApplyContext);
  if (ctx) return ctx;
  return {
    ...getFallbackPortfolioData(),
    isLoading: false,
    error: null,
  };
}
