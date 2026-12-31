import { Alert, Snackbar } from "@mui/material";
import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

export function OfflineToast() {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
  return (
    <Snackbar open={!online} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
      <Alert severity="warning">You are offline. Video will stop until you reconnect.</Alert>
    </Snackbar>
  );
}
