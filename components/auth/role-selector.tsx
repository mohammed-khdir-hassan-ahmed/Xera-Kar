"use client";

import { HardHat, UserRound } from "lucide-react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { UserRole } from "@/lib/types";

type SignupRole = Exclude<UserRole, "ADMIN" | "SUPER_ADMIN">;

const OPTIONS = [
  { value: "CUSTOMER", title: "کڕیار", icon: UserRound },
  { value: "TECHNICIAN", title: "تەکنیکار", icon: HardHat },
] as const;

interface RoleSelectorProps {
  value: SignupRole;
  onValueChange: (role: SignupRole) => void;
  name?: string;
}

/** Pill segmented control for choosing the account role. */
export function RoleSelector({ value, onValueChange, name = "role" }: RoleSelectorProps) {
  return (
    <RadioGroup
      name={name}
      value={value}
      onValueChange={(v) => onValueChange(v as SignupRole)}
      className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
      aria-label="جۆری هەژمار"
    >
      {OPTIONS.map((option) => (
        <Label
          key={option.value}
          htmlFor={`role-${option.value}`}
          className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg text-sm font-medium text-slate-500 transition-colors hover:text-navy has-data-[state=checked]:bg-white has-data-[state=checked]:text-navy has-data-[state=checked]:shadow-sm"
        >
          <RadioGroupItem id={`role-${option.value}`} value={option.value} className="sr-only" />
          <option.icon className="size-4" />
          {option.title}
        </Label>
      ))}
    </RadioGroup>
  );
}
