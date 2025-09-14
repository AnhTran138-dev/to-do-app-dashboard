import { useQuery } from "@tanstack/react-query";
import { queryKey } from "@/lib/query-key";
import { dashboardService } from "../services/dashboard.service";

export const useDashboardStats = () => {
  return useQuery({
    queryKey: [queryKey.dashboard.stats],
    queryFn: async () => dashboardService.get.stats(),
    refetchInterval: 5000,
  });
};
