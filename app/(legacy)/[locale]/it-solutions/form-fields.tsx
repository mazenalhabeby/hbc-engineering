"use client";
import React from "react";
import { useFormContext } from "react-hook-form";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { type ProjectRequestForm } from "./schema";

export function FieldError({ name }: { name: keyof ProjectRequestForm }) {
  const { formState } = useFormContext<ProjectRequestForm>();
  const error = formState.errors[name];
  if (!error) return null;
  return <p className="mt-1 text-sm text-red-600">{error.message as string}</p>;
}

export function ChipSelector({
  options,
  value,
  onChange,
}: {
  options: readonly string[];
  value: string[];
  onChange: (v: string[]) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = value.includes(opt);
        return (
          <button
            key={opt}
            type="button"
            onClick={() =>
              onChange(
                active ? value.filter((v) => v !== opt) : [...value, opt]
              )
            }
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.currentTarget.click();
              }
            }}
            className={cn(
              "rounded-full px-3 py-1 text-sm border transition outline-none",
              "active:scale-[0.98] focus:ring-2 focus:ring-[#066eb0]/30",
              active
                ? "bg-[#066eb0] text-white border-[#066eb0] shadow-sm"
                : "bg-white text-slate-700 border-slate-300 hover:border-slate-400"
            )}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

// Stable-key wrapper for animated steps
export const MotionStep: React.FC<React.PropsWithChildren<{ stepKey: string }>> = ({
  children,
  stepKey,
}) => (
  <motion.div
    key={stepKey}
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -12 }}
    transition={{ duration: 0.35 }}
    className="space-y-4"
  >
    {children}
  </motion.div>
);

// ---------------- Field Blocks ----------------
export function InputBlock({
  id,
  label,
  placeholder,
  type = "text",
}: {
  id: keyof ProjectRequestForm;
  label: string;
  placeholder?: string;
  type?: string;
}) {
  const { register } = useFormContext<ProjectRequestForm>();
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type={type} placeholder={placeholder} {...register(id)} />
      <FieldError name={id} />
    </div>
  );
}

export function TextareaBlock({
  id,
  label,
  rows = 3,
  placeholder,
}: {
  id: keyof ProjectRequestForm;
  label: string;
  rows?: number;
  placeholder?: string;
}) {
  const { register } = useFormContext<ProjectRequestForm>();
  return (
    <div className="sm:col-span-2">
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        rows={rows}
        placeholder={placeholder}
        {...register(id)}
      />
      <FieldError name={id} />
    </div>
  );
}

export function SelectBlock({
  label,
  field,
  options,
  placeholder = "Select",
}: {
  label: string;
  field: keyof ProjectRequestForm;
  options: readonly string[];
  placeholder?: string;
}) {
  const { setValue } = useFormContext<ProjectRequestForm>();
  return (
    <div>
      <Label>{label}</Label>
      <Select
        onValueChange={(v: string) =>
          setValue(field, v as ProjectRequestForm[typeof field], {
            shouldDirty: true,
            shouldTouch: true,
          })
        }
      >
        <SelectTrigger>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o}>
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldError name={field} />
    </div>
  );
}
