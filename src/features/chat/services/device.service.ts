"use client";
import { http } from "@/shared/lib/request";

export interface DemoStateData {
    [key: string]: unknown;
  }

  export const deviceService = {
    getDemoState() {
      return http.get<DemoStateData>(
        "/v20/public/index.php/community/device.CloudAccessControlDemo/getDemoState"
      );
    },
  };