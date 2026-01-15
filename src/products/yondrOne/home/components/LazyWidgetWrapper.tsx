import React, { useState, useEffect, useRef } from "react";
import { Box, CircularProgress, Skeleton } from "@mui/material";

interface LazyWidgetWrapperProps {
  children: React.ReactNode;
  widgetName?: string;
  rootMargin?: string;
  threshold?: number;
}

const LazyWidgetWrapper: React.FC<LazyWidgetWrapperProps> = ({
  children,
  widgetName = "Widget",
  rootMargin = "50px",
  threshold = 0.1,
}) => {
  const [isInView, setIsInView] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [loadStartTime, setLoadStartTime] = useState<number | null>(null);
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasLoaded) {
          setLoadStartTime(performance.now());
          setIsInView(true);
          setHasLoaded(true);

          observer.disconnect();
        }
      },
      {
        rootMargin,
        threshold,
      }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [hasLoaded, rootMargin, threshold, widgetName]);

  // Dispatch load completion event for performance monitoring
  useEffect(() => {
    if (isInView && loadStartTime) {
      const loadEndTime = performance.now();
      const loadTime = Math.round(loadEndTime - loadStartTime);

      // Dispatch custom event for performance tracking
      window.dispatchEvent(
        new CustomEvent("widget-loaded", {
          detail: { widgetName, loadTime },
        })
      );
    }
  }, [isInView, loadStartTime, widgetName]);

  const LoadingPlaceholder = () => (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 2,
        p: 2,
      }}
    >
      <CircularProgress size={32} color="primary" />
      <Box
        sx={{
          fontSize: "12px",
          color: "#666",
          textAlign: "center",
        }}
      >
        Loading {widgetName}...
      </Box>

      {/* Skeleton placeholder to maintain layout */}
      <Box sx={{ width: "100%", mt: 1 }}>
        <Skeleton variant="rectangular" height={40} sx={{ mb: 1 }} />
        <Skeleton variant="rectangular" height={80} sx={{ mb: 1 }} />
        <Skeleton variant="rectangular" height={60} />
      </Box>
    </Box>
  );

  const ErrorFallback = ({ error }: { error: Error }) => (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 1,
        p: 2,
        color: "#d32f2f",
      }}
    >
      <Box sx={{ fontSize: "14px", fontWeight: 600 }}>
        Failed to load {widgetName}
      </Box>
      <Box sx={{ fontSize: "12px", opacity: 0.7 }}>{error.message}</Box>
    </Box>
  );

  return (
    <div
      ref={elementRef}
      style={{
        height: "100%",
        width: "100%",
        minHeight: "200px", // Ensure minimum height for intersection detection
      }}
    >
      {isInView ? (
        <React.Suspense fallback={<LoadingPlaceholder />}>
          <ErrorBoundary fallback={ErrorFallback}>{children}</ErrorBoundary>
        </React.Suspense>
      ) : (
        <LoadingPlaceholder />
      )}
    </div>
  );
};

// Simple Error Boundary component
class ErrorBoundary extends React.Component<
  {
    children: React.ReactNode;
    fallback: React.ComponentType<{ error: Error }>;
  },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error("Widget loading error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError && this.state.error) {
      const FallbackComponent = this.props.fallback;
      return <FallbackComponent error={this.state.error} />;
    }

    return this.props.children;
  }
}

export default LazyWidgetWrapper;
