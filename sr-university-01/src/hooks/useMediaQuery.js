import {
  useCallback,
  useSyncExternalStore,
} from "react";

// ==========================================
// RESPONSIVE MEDIA QUERY HOOK
// ==========================================

export default function useMediaQuery(query) {

  // ========================================
  // SUBSCRIBE TO SCREEN SIZE CHANGES
  // ========================================

  const subscribe = useCallback(
    (callback) => {
      const media = window.matchMedia(query);

      media.addEventListener("change", callback);

      return () => {
        media.removeEventListener("change", callback);
      };
    },
    [query]
  );

  // ========================================
  // GET CURRENT MEDIA QUERY VALUE
  // ========================================

  const getSnapshot = useCallback(() => {
    return window.matchMedia(query).matches;
  }, [query]);

  // ========================================
  // SERVER SIDE FALLBACK
  // ========================================

  const getServerSnapshot = useCallback(() => {
    return false;
  }, []);

  // ========================================
  // RETURN RESPONSIVE STATE
  // ========================================

  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
}