'use client';

import './globals.css';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#059669" />
        <title>FreshPress Kisii - Professional Laundry Service</title>
        <meta name="description" content="Professional laundry service in Kisii town. Free pickup & delivery, quality guaranteed." />
        <link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300;14..32,400;14..32,500;14..32,600;14..32,700;14..32,800&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased bg-gray-50 font-['Inter',system-ui,sans-serif]">
        {children}
      </body>
    </html>
  );
}