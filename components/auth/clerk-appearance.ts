import type { SignIn } from "@clerk/nextjs";
import type { ComponentProps } from "react";

type Appearance = NonNullable<ComponentProps<typeof SignIn>["appearance"]>;

/**
 * Flush, single-colour (blue) Clerk theme so <SignIn>/<SignUp> sit cleanly
 * inside our RTL Kurdish auth page without Clerk's boxed grey card frame.
 */
export const authAppearance: Appearance = {
  options: {
    elevation: "flush",
    logoPlacement: "none",
    socialButtonsVariant: "blockButton",
  },
  captcha: {
    theme: "light",
    language: "ar",
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full max-w-none shadow-none border-0 bg-transparent",
    card: "w-full max-w-none bg-transparent shadow-none border-0 p-0 gap-6",
    header: "items-start text-start gap-1.5",
    headerTitle: "text-[1.75rem] leading-tight font-bold tracking-tight text-navy sm:text-[1.9rem]",
    headerSubtitle: "text-[15px] leading-relaxed text-slate-500",
    main: "gap-5",
    socialButtonsRoot: "w-full",
    socialButtons: "gap-3",
    socialButtonsBlockButton:
      "h-12 rounded-xl border border-slate-200 bg-white px-4 text-navy shadow-xs transition-all hover:border-brand/30 hover:bg-brand-50/50",
    socialButtonsBlockButtonText: "text-[15px] font-semibold text-navy",
    dividerRow: "my-0.5",
    dividerLine: "bg-slate-200",
    dividerText: "px-3 text-xs font-medium text-slate-400",
    form: "gap-4",
    formFieldRow: "gap-4",
    formField: "gap-1.5",
    formFieldLabelRow: "mb-0.5",
    formFieldLabel: "text-sm font-semibold text-navy",
    formFieldAction: "text-xs font-semibold text-brand-700 hover:text-brand",
    formFieldInput:
      "h-12 rounded-xl border border-slate-200 bg-slate-50/60 px-4 text-[15px] text-navy shadow-none transition-all placeholder:text-slate-400 hover:border-slate-300 hover:bg-white focus:border-brand focus:bg-white focus:ring-0 focus:shadow-none aria-invalid:border-destructive aria-invalid:ring-0 aria-invalid:shadow-none data-[invalid=true]:border-destructive data-[invalid=true]:ring-0 data-[invalid=true]:shadow-none",
    formFieldInputShowPasswordButton: "text-slate-400 hover:text-navy",
    formFieldErrorText: "text-xs font-medium text-rose-600",
    formFieldInfoText: "hidden",
    formFieldWarningText: "text-xs font-medium text-amber-600",
    formFieldSuccessText: "hidden",
    formButtonPrimary:
      "mt-1 h-12 rounded-xl bg-brand text-[15px] font-semibold text-white shadow-sm shadow-brand/25 transition-all hover:bg-brand-600 active:scale-[0.99]",
    buttonArrowIcon: "hidden",
    otpCodeFieldInputs: "gap-2.5 dir-ltr justify-center",
    otpCodeFieldInput:
      "h-13 w-11 rounded-xl border border-slate-200 bg-slate-50/60 text-lg font-bold text-navy focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10",
    formResendCodeLink: "font-semibold text-brand-700 hover:text-brand",
    identityPreview: "rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5",
    identityPreviewText: "font-medium text-navy",
    identityPreviewEditButton: "text-brand-700 hover:text-brand",
    alternativeMethodsBlockButton:
      "h-11 rounded-xl border border-slate-200 bg-white text-sm font-medium text-navy hover:border-brand/30 hover:bg-brand-50/40",
    backLink: "text-sm font-semibold text-brand-700 hover:text-brand",
    footer: "bg-transparent pt-2 [&>*:not(.cl-footerAction)]:hidden",
    footerAction: "w-full justify-center bg-transparent py-2 gap-1.5",
    footerActionText: "text-sm text-slate-500",
    footerActionLink: "text-sm font-bold text-brand-700 hover:text-brand",
  },
};
