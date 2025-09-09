import { useState, useCallback, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Button } from "../components/ui/button";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import api from '../api/axios';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);

  // Debounced forgot password handler
  const debouncedHandleForgotPassword = useCallback(async (e) => {
    e.preventDefault();
    
    if (loading) return;
    
    setLoading(true);
    const loadingToast = toast.loading("🔄 Sending reset link...");

    try {
      const response = await api.post("/auth/forgot-password", { email });
      
      if (response.data.success) {
        toast.success("Password reset link sent! Check your email.", {
          duration: 6000,
          position: 'top-center'
        });
        
        // Additional info toast
        setTimeout(() => {
          toast.success("Check your spam folder if you don't see the email.", {
            duration: 5000,
            icon: '💡'
          });
        }, 2000);
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error?.message || err.message || "Failed to send reset link";
      toast.error(`❌ ${errorMessage}`, {
        duration: 4000
      });
    } finally {
      setLoading(false);
      toast.dismiss(loadingToast);
    }
  }, [email, loading]);

  // Debounce wrapper
  const handleForgotPassword = useCallback((e) => {
    e.preventDefault();
    
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    debounceRef.current = setTimeout(() => {
      debouncedHandleForgotPassword(e);
    }, 300);
  }, [debouncedHandleForgotPassword]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-sm w-full">
        {/* Back to Login Button */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-3 py-2 rounded-lg mb-6 transition-all duration-200 ease-in-out transform hover:scale-105"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Login
        </button>
        
        <form
          onSubmit={handleForgotPassword}
          className="space-y-4 bg-white p-6 rounded-[15px] shadow-lg"
        >
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Forgot Password?</h2>
            <p className="text-gray-500 text-sm">
              No worries! Enter your email address and we'll send you a reset link.
            </p>
          </div>
          
          <div>
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="your-email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1"
            />
          </div>
          
          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 active:from-blue-800 active:to-blue-900 text-white font-medium py-3 px-6 rounded-lg border-0 shadow-md hover:shadow-xl transition-all duration-300 ease-in-out transform hover:scale-105 active:scale-95 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:hover:scale-100 disabled:hover:shadow-md"
            disabled={loading}
          >
            {loading ? "Sending Reset Link..." : "Send Reset Link"}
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
