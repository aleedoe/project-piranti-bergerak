"use client";

import * as React from "react";
import { authService } from "@/features/auth/services/auth-service";
import { useMounted } from "@/hooks/use-mounted";
import { getStoredUser } from "@/lib/auth/session";
import type { AuthUser } from "@/types";
import { PageHeader } from "@/components/common/page-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ProfilePage() {
  const mounted = useMounted();
  const [freshUser, setFreshUser] = React.useState<AuthUser | null>(null);

  React.useEffect(() => {
    let active = true;
    authService
      .me()
      .then((fresh) => {
        if (active) setFreshUser(fresh);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const user = freshUser ?? (mounted ? getStoredUser() : null);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lecturer Profile"
        description="Account details and academic department metadata."
      />

      <Card className="max-w-xl">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle>{user?.full_name ?? "Loading..."}</CardTitle>
              <CardDescription>{user?.email ?? ""}</CardDescription>
            </div>
            {user ? (
              <Badge variant="info" className="capitalize">
                {user.role}
              </Badge>
            ) : null}
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">NIDN</span>
            <span className="font-mono font-medium">
              {user?.lecturer_profile?.nidn ?? "—"}
            </span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Department</span>
            <span className="font-medium">
              {user?.lecturer_profile?.department ?? "—"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Academic Title</span>
            <span className="font-medium">
              {user?.lecturer_profile?.title ?? "—"}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
