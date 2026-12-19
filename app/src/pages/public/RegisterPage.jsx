import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authService } from "../../services/auth.service";
import { GSTIN_REGEX, gstService } from "../../services/gst.service";
import { useAuthStore } from "../../store/authStore";
import { useAuth } from "../../context/AuthContext";

const schema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name."),
    email: z.string().trim().email("Enter a valid email."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(8, "Confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

const GST_FIELD_LABELS = [
  ["legalName", "Legal Name"],
  ["tradeName", "Trade Name"],
  ["status", "Status"],
  ["registrationDate", "Registration Date"],
  ["taxpayerType", "Taxpayer Type"],
  ["address", "Address"],
  ["businessNature", "Business Nature"],
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);
  const { refresh } = useAuth();

  const [gstin, setGstin] = useState("");
  const [gstData, setGstData] = useState(null);
  const [gstLoading, setGstLoading] = useState(false);
  const [gstError, setGstError] = useState("");
  const [serverError, setServerError] = useState("");

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const handleFetchDetails = async () => {
    const normalized = gstin.trim().toUpperCase();
    setGstin(normalized);
    setGstError("");
    setGstData(null);

    if (!GSTIN_REGEX.test(normalized)) {
      setGstError("Enter a valid 15-character GSTIN.");
      return;
    }

    setGstLoading(true);
    try {
      const data = await gstService.lookupGstin(normalized);
      setGstData(data);
    } catch (err) {
      setGstError(err?.message || "Failed to fetch GSTIN details.");
    } finally {
      setGstLoading(false);
    }
  };

  const onSubmit = async (values) => {
    setServerError("");
    try {
      const data = await authService.register({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        companyName: gstData?.legalName || undefined,
      });
      setSession(data);
      await refresh();
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setServerError(err?.message || "Registration failed. Please try again.");
    }
  };

  const presentGstFields = gstData
    ? GST_FIELD_LABELS.filter(([key]) => Boolean(gstData[key]))
    : [];

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] p-4">
      <div className="tf-card w-full max-w-xl p-6">
        <h1 className="text-[18px] font-semibold text-[#111827]">Register Account</h1>
        <p className="mt-0.5 text-xs text-[#6B7280]">Fetch GSTIN details or create your workspace</p>

        <div className="mt-4 rounded-[6px] border border-[#E5E7EB] bg-[#FAFAFA] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <label className="text-[13px] font-medium text-[#111827]">GSTIN</label>
            {gstData && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D]">
                <span className="h-2 w-2 rounded-full bg-[#15803D]" />
                <span>Verified from GST data</span>
              </span>
            )}
          </div>

          <div className="mt-1.5 flex gap-2">
            <input
              value={gstin}
              onChange={(e) => {
                setGstin(e.target.value.toUpperCase());
                if (gstData) setGstData(null);
                if (gstError) setGstError("");
              }}
              maxLength={15}
              placeholder="24ABKCS2033B1ZV"
              className="tf-input w-full px-3 font-mono uppercase"
            />
            <button
              type="button"
              onClick={handleFetchDetails}
              disabled={gstLoading}
              className="tf-btn-primary shrink-0 px-3.5 disabled:opacity-50"
            >
              {gstLoading ? "Fetching..." : "Fetch details"}
            </button>
          </div>

          {gstError && (
            <p role="alert" className="mt-2 text-xs text-[#DC2626]">
              {gstError}
            </p>
          )}

          {presentGstFields.length > 0 && (
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {presentGstFields.map(([key, label]) => (
                <div key={key} className={key === "address" ? "sm:col-span-2" : ""}>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-[#6B7280]">{label}</label>
                    <span className="text-[11px] text-[#15803D]">Verified from GST data</span>
                  </div>
                  <input
                    readOnly
                    value={gstData[key]}
                    className="tf-input mt-1 w-full bg-white px-2.5 text-[#111827]"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {serverError && (
          <p className="mt-3 rounded-[6px] border border-[#FCA5A5] bg-[#FEF2F2] p-2.5 text-xs text-[#DC2626]">
            {serverError}
          </p>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-[13px] font-medium text-[#111827]">Full name</label>
            <input {...form.register("name")} placeholder="Aarav Sharma" className="tf-input mt-1 w-full px-3" />
            {form.formState.errors.name && (
              <p className="mt-1 text-xs text-[#DC2626]">{form.formState.errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111827]">Email</label>
            <input type="email" {...form.register("email")} placeholder="you@company.in" className="tf-input mt-1 w-full px-3" />
            {form.formState.errors.email && (
              <p className="mt-1 text-xs text-[#DC2626]">{form.formState.errors.email.message}</p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[13px] font-medium text-[#111827]">Password</label>
              <input type="password" {...form.register("password")} placeholder="Minimum 8 characters" className="tf-input mt-1 w-full px-3" />
              {form.formState.errors.password && (
                <p className="mt-1 text-xs text-[#DC2626]">{form.formState.errors.password.message}</p>
              )}
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#111827]">Confirm password</label>
              <input type="password" {...form.register("confirmPassword")} placeholder="Re-enter password" className="tf-input mt-1 w-full px-3" />
              {form.formState.errors.confirmPassword && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {form.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>
          </div>

          <button type="submit" disabled={form.formState.isSubmitting} className="tf-btn-primary w-full disabled:opacity-50">
            {form.formState.isSubmitting ? "Creating account..." : "Register"}
          </button>
        </form>

        <div className="mt-4 border-t border-[#E5E7EB] pt-3 text-center text-xs">
          <Link to="/login" className="font-medium text-[#2563EB] hover:underline">
            Already registered? Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
