"use client";

import { useCallback, useState } from "react";
import { deviceService, type DemoStateData } from "../services/device.service";

export function useDevice() {
    const [data, setData] = useState<DemoStateData | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchDemoState = useCallback(async () => {
        try {
          setLoading(true);
          setError(null);
    
          const res = await deviceService.getDemoState();
          setData(res);
        } catch (err: unknown) {
          if (err instanceof Error) {
            setError(err.message);
          } else {
            setError("请求失败");
          }
        } finally {
          setLoading(false);
        }
      }, []);

    // useEffect(() => {
    //     void fetchDemoState();
    // }, [fetchDemoState]);

    return {
        data,
        loading,
        error,
        refresh: fetchDemoState,
    };
}

