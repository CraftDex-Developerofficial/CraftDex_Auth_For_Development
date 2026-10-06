import { useEffect } from "react";
import supabase from "../config/supabaseConfig.js";

const VerifyCallback = () => {

    const AuthLoading = ({ message = "Loading..." }) => (
        <div className="fixed inset-0 z-[99999] flex h-screen w-screen items-center justify-center backdrop-blur-lg">
            <div className="flex flex-col items-center rounded-2xl bg-white/70 px-10 py-8 shadow-2xl backdrop-blur-xl">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />

                <p className="mt-4 text-sm font-medium text-gray-700">
                    {message}
                </p>
            </div>
        </div>
    );

    useEffect(() => {
        const handleVerification = async () => {
            try {
                // Supabase puts tokens in URL hash
                const hash = window.location.hash;

                if (!hash) {
                    throw new Error("Authentication tokens not found.");
                }

                const params = new URLSearchParams(
                    hash.substring(1)
                );

                const accessToken = params.get("access_token");
                const refreshToken = params.get("refresh_token");

                if (!accessToken || !refreshToken) {
                    throw new Error("Invalid verification response.");
                }

                // Create Supabase session
                const { error } = await supabase.auth.setSession({
                    access_token: accessToken,
                    refresh_token: refreshToken,
                });

                if (error) {
                    throw error;
                }

                // Get session
                const {
                    data: { session },
                } = await supabase.auth.getSession();

                if (!session) {
                    throw new Error("Session was not created.");
                }

                // Ask SSO backend for one-time code
                const response = await fetch(
                    `${import.meta.env.VITE_SSO_API_URL}/api/sso/authorize`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${session.access_token}`,
                        },
                        body: JSON.stringify({
                            app: "app1",
                            refresh_token: session.refresh_token,
                        }),
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.error || "SSO authorization failed."
                    );
                }

                // Redirect to App1
                window.location.href =
                    `${import.meta.env.VITE_PRODUCTION_URL}/auth/callback?code=${encodeURIComponent(
                        result.code
                    )}`;

            } catch (error) {
                console.error("Verification error:", error);

                window.location.href = "/login?error=verification_failed";
            }
        };

        handleVerification();
    }, []);

    return <AuthLoading message="Verifying your email..." />;
};

export default VerifyCallback;