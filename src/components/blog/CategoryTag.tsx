"use client";
import React from "react";

export default function CategoryTag({ name }: { name: string }) {
  const colors: Record<string, string> = {
    Design: "bg-indigo-50 text-indigo-700",
    Research: "bg-green-50 text-green-700",
    Software: "bg-pink-50 text-pink-700",
    Development: "bg-blue-50 text-blue-700",
    Marketing: "bg-yellow-50 text-yellow-700",
  };

  const style = colors[name] || "bg-gray-100 text-gray-700";

  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${style}`}>
      {name}
    </span>
  );
}
