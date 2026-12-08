import { useState } from "react";

// ==========================================
// REUSABLE PHOTOGRAPH COMPONENT
// ==========================================

export default function JourneyImage({
  src,
  fallback,
  alt,
  position = "center",
  priority = false,
}) {
  const [failed, setFailed] = useState(false);

  const [fallbackFailed, setFallbackFailed] =
    useState(false);

  const handleError = () => {
    if (!failed) {
      setFailed(true);
    } else {
      setFallbackFailed(true);
    }
  };

  if (fallbackFailed) {
    return (
      <div
        className="journey-image-placeholder"
        role="img"
        aria-label={alt}
      />
    );
  }

  return (
    <img
      className="journey-photograph"
      src={failed ? fallback : src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      draggable={false}
      onError={handleError}
      style={{
        objectPosition: position,
      }}
    />
  );
}