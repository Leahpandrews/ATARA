import React from "react";
import { Icon } from 'lucide-react';
import { CircleLogoBlack } from "@/components/brand/BrandLogos";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, intro, children, logo = false }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          {logo ? (
            <CircleLogoBlack className="w-40 h-40 mx-auto mb-4" />
          ) : (
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary mb-4">
              <Icon className="w-7 h-7 text-primary-foreground" aria-hidden="true" />
            </div>
          )}
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
          {subtitle && <p className="text-muted-foreground mt-2">{subtitle}</p>}
          {intro && <div className="mt-4 text-sm text-muted-foreground">{intro}</div>}
        </div>
        <div className="bg-card rounded-2xl shadow-sm border border-border p-8">
          {children}
        </div>
        {footer && (
          <div className="text-center text-sm text-muted-foreground mt-6">{footer}</div>
        )}
      </div>
    </div>
  );
}