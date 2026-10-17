import React from "react";

// Apple logo (Sign in with Apple). Uses currentColor so it inherits text color.
export default function AppleIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M17.05 12.04c-.03-2.6 2.12-3.85 2.22-3.91-1.21-1.77-3.09-2.01-3.76-2.04-1.6-.16-3.13.94-3.94.94-.82 0-2.07-.92-3.4-.89-1.75.03-3.37 1.02-4.27 2.58-1.82 3.16-.46 7.83 1.31 10.39.87 1.26 1.91 2.67 3.27 2.62 1.31-.05 1.81-.85 3.4-.85 1.59 0 2.04.85 3.43.82 1.42-.02 2.31-1.29 3.18-2.55 1-1.47 1.42-2.9 1.44-2.97-.03-.01-2.77-1.06-2.8-4.21zM14.6 4.59c.72-.87 1.21-2.08 1.08-3.29-1.04.04-2.31.7-3.06 1.57-.67.77-1.26 2-1.1 3.18 1.16.09 2.35-.59 3.08-1.46z" />
    </svg>
  );
}