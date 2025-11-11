import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { VideoSession } from "@shared/schema";

export function useSessionPolling(sessionId: string | null, enabled: boolean = false) {
  const queryClient = useQueryClient();

  const { data: session } = useQuery<VideoSession>({
    queryKey: ["/api/session", sessionId],
    queryFn: () => api.getSession(sessionId!),
    enabled: enabled && !!sessionId,
    refetchInterval: (query) => {
      const data = query.state.data as VideoSession | undefined;
      if (!data || data.status === "completed" || data.status === "failed") {
        return false;
      }
      return 2000;
    },
  });

  useEffect(() => {
    if (session?.status === "completed") {
      queryClient.invalidateQueries({
        queryKey: ["/api/clips", sessionId],
      });
    }
  }, [session?.status, sessionId, queryClient]);

  return session;
}
