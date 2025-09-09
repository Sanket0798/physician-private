import { useSearchParams, useNavigate } from "react-router-dom";
import { useState, useCallback, useRef, useEffect } from "react";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Button } from "../components/ui/button";
import { Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import api from '../api/axios';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const debounceRef = useRef(null);

  // Password validation
  const isPasswordValid = password.length >= 6;
  const doPasswordsMatch = password === confirm && password.length > 0;

  // Debounced reset handler
  const debouncedHandleReset = useCallback(async (e) => {
    e.preventDefault();

    if (loading) return;

    if (password !== confirm) {
      return toast.error("❌ Passwords do not match", { duration: 3000 });
    }

    if (!isPasswordValid) {
      return toast.error("❌ Password must be at least 6 characters", { duration: 3000 });
    }

    setLoading(true);
    const loadingToast = toast.loading("🔄 Updating your password...");

    try {
      const response = await api.post("/auth/reset-password", { token, password });

      if (response.data.success) {
        toast.success("🎉 Password updated successfully!", {
          duration: 4000,
          position: 'top-center'
        });

        // Redirect after success
        setTimeout(() => {
          navigate('/');
        }, 2000);
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error?.message || err.message || "Failed to reset password";

      if (errorMessage.includes("Invalid or expired")) {
        toast.error("🔒 Reset link has expired. Please request a new one.", {
          duration: 5000
        });
      } else {
        toast.error(`❌ ${errorMessage}`, {
          duration: 4000
        });
      }
    } finally {
      setLoading(false);
      toast.dismiss(loadingToast);
    }
  }, [password, confirm, token, loading, isPasswordValid, navigate]);

  // Debounce wrapper
  const handleReset = useCallback((e) => {
    e.preventDefault();

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      debouncedHandleReset(e);
    }, 300);
  }, [debouncedHandleReset]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-sm w-full text-center bg-white p-6 rounded-lg shadow-lg">
          <div className="text-red-500 mb-4">
            <svg className="w-16 h-16 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Invalid Reset Link</h2>
          <p className="text-gray-600 mb-6">This password reset link is invalid or has expired.</p>
          <Button 
            onClick={() => navigate('/forgot-password')} 
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 active:from-blue-800 active:to-blue-900 text-white font-medium py-3 px-6 rounded-lg border-0 shadow-md hover:shadow-xl transition-all duration-300 ease-in-out transform hover:scale-105 active:scale-95 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Request New Reset Link
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-sm w-full">
        <form
          onSubmit={handleReset}
          className="space-y-4 bg-white p-6 rounded-lg shadow-lg"
        >
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Reset Password</h2>
            <p className="text-gray-500 text-sm">
              Enter your new password below
            </p>
          </div>

          <div>
            <Label htmlFor="password">New Password</Label>
            <div className="relative mt-1">
              <Input
                type={showPassword ? "text" : "password"}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
                required
                className={`pr-12 ${isPasswordValid ? 'border-green-300' : password.length > 0 ? 'border-red-300' : ''}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center touch-manipulation min-w-[44px] min-h-[44px] justify-center"
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                {showPassword ? <EyeOff className="w-5 h-5 text-gray-400" /> : <Eye className="w-5 h-5 text-gray-400" />}
              </button>
            </div>
            {password.length > 0 && (
              <p className={`text-xs mt-1 ${isPasswordValid ? 'text-green-600' : 'text-red-600'}`}>
                {isPasswordValid ? '✓ Password length is good' : '✗ Password must be at least 6 characters'}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="confirm">Confirm Password</Label>
            <div className="relative mt-1">
              <Input
                type={showConfirm ? "text" : "password"}
                id="confirm"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Confirm new password"
                required
                className={`pr-12 ${doPasswordsMatch ? 'border-green-300' : confirm.length > 0 ? 'border-red-300' : ''}`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center touch-manipulation min-w-[44px] min-h-[44px] justify-center"
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                {showConfirm ? <EyeOff className="w-5 h-5 text-gray-400" /> : <Eye className="w-5 h-5 text-gray-400" />}
              </button>
            </div>
            {confirm.length > 0 && (
              <p className={`text-xs mt-1 ${doPasswordsMatch ? 'text-green-600' : 'text-red-600'}`}>
                {doPasswordsMatch ? '✓ Passwords match' : '✗ Passwords do not match'}
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 active:from-blue-800 active:to-blue-900 text-white font-medium py-3 px-6 rounded-lg border-0 shadow-md hover:shadow-xl transition-all duration-300 ease-in-out transform hover:scale-105 active:scale-95 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:hover:scale-100 disabled:hover:shadow-md disabled:from-gray-400 disabled:to-gray-500"
            disabled={loading || !isPasswordValid || !doPasswordsMatch}
          >
            {loading ? "Updating Password..." : "Reset Password"}
          </Button>

          <div className="text-center text-sm text-gray-500 mt-4">
            Remember your password?{" "}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-blue-600 hover:underline"
            >
              Sign In
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
