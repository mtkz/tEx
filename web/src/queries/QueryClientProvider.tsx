"use client";

import React from "react";
import {
  QueryClientProvider as TanstakProvider,
  HydrationBoundary,
} from "@tanstack/react-query";
import { getQueryClient } from "./getQueryClient";

// This is the exported instance your getStaticError utility will import
export const queryClient = getQueryClient();

const QueryClientProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <TanstakProvider client={queryClient}>
      {/* NOTE: We usually don't dehydrate the client inside the provider itself 
         in the App Router. The HydrationBoundary here will receive the 
         state passed from the Server Layout.
      */}
      <HydrationBoundary>
        {children}
      </HydrationBoundary>
    </TanstakProvider>
  );
};

export default QueryClientProvider;