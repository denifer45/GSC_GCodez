import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // prevent refetch on tab switch
      refetchOnReconnect: false, // optional: don’t refetch on network reconnect
      // retry: false, // optional: prevent auto retry
      // staleTime: 1000 * 60 * 5, // data stays fresh for 5 minutes
      // cacheTime: 1000 * 60 * 10, // cache kept for 10 minutes
    },
  },
});

createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={queryClient}>
    <App />
    {/* <ReactQueryDevtools initialIsOpen={false} />   */}
  </QueryClientProvider>
);
