import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../api/auth.api";

export default function ForgotPasswordPage() {
    const navigate = useNavigate();
    const [step, setStep] = useState("request");
    const [email, setEmail] = useState("");
    const [token, setToken] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRequest = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");
        setLoading(true);
        try {
            const { data } = await authApi.requestReset(email.trim().toLowerCase());
            setMessage(data.message || "If the account exists, a reset token has been issued.");
            if (data.devResetToken) setToken(data.devResetToken);
            setStep("confirm");
        } catch (err) {
            setError(err?.response?.data?.message || "Could not process reset request.");
        } finally {
            setLoading(false);
        }
    };

    const handleConfirm = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");
        setLoading(true);
        try {
            await authApi.confirmReset({ token: token.trim(), newPassword });
            navigate("/login", { replace: true });
        } catch (err) {
            setError(err?.response?.data?.message || "Invalid or expired reset token.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] p-4">
            <div className="tf-card w-full max-w-sm p-6">
                <h1 className="text-[18px] font-semibold text-[#111827]">Reset Password</h1>
                <p className="mt-0.5 text-xs text-[#6B7280]">
                    {step === "request" ? "Enter your workspace email to request a reset" : "Enter the reset token and a new password"}
                </p>

                {message && <p className="mt-3 rounded-[6px] border border-[#86EFAC] bg-[#F0FDF4] p-2.5 text-xs text-[#15803D]">{message}</p>}
                {error && <p className="mt-3 rounded-[6px] border border-[#FCA5A5] bg-[#FEF2F2] p-2.5 text-xs text-[#DC2626]">{error}</p>}

                {step === "request" ? (
                    <form onSubmit={handleRequest} className="mt-4 space-y-3.5">
                        <div>
                            <label className="block text-[13px] font-medium text-[#111827]">Email</label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="tf-input mt-1 w-full px-3"
                            />
                        </div>
                        <button disabled={loading} className="tf-btn-primary w-full disabled:opacity-50">
                            {loading ? "Requesting..." : "Request reset"}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleConfirm} className="mt-4 space-y-3.5">
                        <div>
                            <label className="block text-[13px] font-medium text-[#111827]">Reset token</label>
                            <input
                                required
                                value={token}
                                onChange={(e) => setToken(e.target.value)}
                                className="tf-input mt-1 w-full px-3"
                            />
                        </div>
                        <div>
                            <label className="block text-[13px] font-medium text-[#111827]">New password (min 8 chars)</label>
                            <input
                                type="password"
                                minLength={8}
                                required
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="tf-input mt-1 w-full px-3"
                            />
                        </div>
                        <button disabled={loading} className="tf-btn-primary w-full disabled:opacity-50">
                            {loading ? "Updating..." : "Set new password"}
                        </button>
                    </form>
                )}

                <div className="mt-4 border-t border-[#E5E7EB] pt-3 text-xs">
                    <Link to="/login" className="font-medium text-[#2563EB] hover:underline">
                        Back to sign in
                    </Link>
                </div>
            </div>
        </div>
    );
}
