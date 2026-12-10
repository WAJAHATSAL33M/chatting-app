import { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function Input({ label, className = "", ...rest }: InputProps) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs md:text-sm font-semibold text-gray-700">
        {label}
      </span>
      <input
        // Added "text-gray-900" to make typed text black
        className={`w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#7C3AED] focus:outline-none focus:ring-1 focus:ring-[#7C3AED] ${className}`}
        {...rest}
      />
    </label>
  );
}