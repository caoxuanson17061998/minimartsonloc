import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function AdminReportsLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header Skeleton */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-2">
          <div className="h-4 w-32 bg-muted rounded" />
          <div className="h-7 w-52 bg-muted rounded-lg" />
          <div className="h-4 w-72 bg-muted rounded" />
        </div>
        <div className="h-9 w-64 bg-muted rounded-lg" />
      </div>

      {/* 4 Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="h-4 w-28 bg-muted rounded" />
              <div className="w-8 h-8 rounded-lg bg-muted" />
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="h-8 w-36 bg-muted rounded" />
              <div className="h-3 w-28 bg-muted rounded" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chart Skeleton */}
      <Card>
        <CardHeader>
          <div className="h-5 w-48 bg-muted rounded" />
        </CardHeader>
        <CardContent>
          <div className="h-56 bg-muted/60 rounded-xl" />
        </CardContent>
      </Card>

      {/* 2 Breakdown Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="h-5 w-44 bg-muted rounded" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-16 bg-muted/40 rounded-lg" />
            <div className="h-16 bg-muted/40 rounded-lg" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="h-5 w-44 bg-muted rounded" />
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-16 bg-muted/40 rounded-lg" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table Skeleton */}
      <Card>
        <CardHeader>
          <div className="h-5 w-52 bg-muted rounded" />
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 bg-muted/40 rounded-lg" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
