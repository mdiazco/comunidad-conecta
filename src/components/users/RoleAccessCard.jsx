import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield } from 'lucide-react';
import { ROLE_META } from '@/lib/roles';

export default function RoleAccessCard({ members = [] }) {
  const counts = members.reduce((acc, m) => {
    acc[m.role] = (acc[m.role] || 0) + 1;
    return acc;
  }, {});

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Shield className="h-4 w-4 text-primary" />
          Roles y accesos a la plataforma
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2">
        {Object.entries(ROLE_META).map(([key, meta]) => {
          const count = counts[key] || 0;
          return (
            <div key={key} className="rounded-lg border p-3">
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${meta.color}`}>
                  {meta.label}
                </span>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {count} {count === 1 ? 'miembro' : 'miembros'}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">{meta.description}</p>
              <div className="flex flex-wrap gap-1 mt-2">
                {meta.access.map(a => (
                  <span key={a} className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                    {a}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}