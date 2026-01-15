import { palette } from "../../theme/palette";
import IdleTimerHandler from "../handlers/IdleTimerHandler";
import { useCallback } from "react";

const colors = palette();

const IdleTimer = () => {
  const {
    showWarning,
    remainingTime,
    isIdle,
    handleUserActivity,
    isRefreshing,
  } = IdleTimerHandler();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleBackgroundClick = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isIdle && !isRefreshing) {
        handleUserActivity();
      }
    },
    [handleUserActivity, isIdle, isRefreshing]
  );

  const handleModalClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
  }, []);

  const handleButtonClick = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isRefreshing) {
        await handleUserActivity();
      }
    },
    [handleUserActivity, isRefreshing]
  );

  if (!showWarning) return null;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 9999,
      }}
      onClick={handleBackgroundClick}
    >
      <div
        style={{
          width: 500,
          minHeight: 120,
          background: "white",
          position: "absolute",
          left: "50%",
          top: "50%",
          marginLeft: -250,
          marginTop: -60,
          textAlign: "center",
          fontSize: 16,
          padding: 40,
          borderRadius: 5,
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        }}
        onClick={handleModalClick}
      >
        <div style={{ marginBottom: 10 }}>
          {isIdle
            ? "You have been idle for too long."
            : "Your session is about to expire."}
        </div>
        <div style={{ fontWeight: "bold", fontSize: 18 }}>
          You will be logged out in{" "}
          {remainingTime ? formatTime(remainingTime) : "0:00"}
        </div>
        <div style={{ marginTop: 15, fontSize: 14, color: "#666" }}>
          {isIdle
            ? "Move your mouse or press any key to stay logged in."
            : isRefreshing
            ? "Refreshing your session..."
            : "Click 'Continue Working' to extend your session."}
        </div>
        {!isIdle && (
          <div style={{ marginTop: 20 }}>
            <button
              onClick={handleButtonClick}
              disabled={isRefreshing}
              style={{
                borderRadius: "10px",
                color: colors.common.white,
                backgroundColor: isRefreshing
                  ? colors.grey[500]
                  : colors.orange.main,
                border: "none",
                cursor: isRefreshing ? "not-allowed" : "pointer",
                fontSize: 14,
                opacity: isRefreshing ? 0.7 : 1,
                padding: "0.6em 1.2em",
                textTransform: "capitalize",
                fontWeight: "400",
                transition: "all 0.2s ease-in-out",
              }}
              onMouseEnter={(e) => {
                if (!isRefreshing) {
                  e.currentTarget.style.backgroundColor = colors.orange.main;
                }
              }}
              onMouseLeave={(e) => {
                if (!isRefreshing) {
                  e.currentTarget.style.backgroundColor = colors.orange.main;
                }
              }}
            >
              {isRefreshing ? "Refreshing..." : "Continue Working"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default IdleTimer;
