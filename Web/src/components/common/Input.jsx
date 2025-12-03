import React from "react";

export default function Input({ label, type = "text", value, onChange, placeholder, className = "" }) {
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && <label className="font-medium text-sm">{label}</label>}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-400 ${className}`}
      />
    </div>
  );
}
