import { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  fullWidth?: boolean;
}

export function Button({
  variant = "primary",
  fullWidth,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  const base = "rounded-xl px-4 py-3 text-sm font-semibold transition disabled:opacity-50";
  const variants = {
    primary: "bg-[#7C3AED] text-white hover:bg-purple-700",
    secondary: "bg-[#F3E8FF] text-[#7C3AED] hover:bg-[#E9D5FF]",
    ghost: "bg-transparent text-[#7C3AED] hover:bg-[#FAF5FF]",
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}