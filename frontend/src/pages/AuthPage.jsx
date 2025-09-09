import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { SignInButton } from "../components/ui/button";
// Select components removed from registration - role selection moved to SuperAdmin dashboard
import { User, Stethoscope, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import { AuthState } from '../lib/auth.js';

export default function AuthPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Role will be assigned by SuperAdmin during approval process
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const debounceRef = useRef(null);

  // Check if user is already authenticated and redirect accordingly
  useEffect(() => {
    if (AuthState.isAuthenticated()) {
      const user = AuthState.getCurrentUser();
      if (user && user.role) {
        // Redirect based on user role
        if (user.role === 'SuperAdmin') {
          navigate('/admin/dashboard', { replace: true });
        } else if (user.role === 'SalesPerson') {
          navigate('/salesperson', { replace: true });
        } else {
          // Fallback for any other roles
          navigate('/dashboard', { replace: true });
        }
      }
    }
  }, [navigate]);

  // Debounced auth handler to prevent multiple rapid submissions
  const debouncedHandleAuth = useCallback(async (e) => {
    e.preventDefault();
    
    // Clear any existing debounce timer
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    // If already loading, prevent additional submissions
    if (loading) {
      return;
    }
    
    setError("");
    setLoading(true);
    
    // Show loading toast for better UX
    const loadingToast = isLogin 
      ? toast.loading("🔐 Signing you in...")
      : toast.loading("📝 Creating your account...");

    try {
      if (!email) {
        throw new Error("Email is required");
      }

      if (isLogin) {
        if (!password) {
          throw new Error("Password is required");
        }

        // Use AuthContext login function for login
        await login(email, password);
        toast.success("Welcome back! Redirecting to dashboard...", {
          duration: 3000,
          position: 'top-center'
        });
      } else {
        // Handle registration separately
        if (!firstName) {
          throw new Error("First name is required");
        }
        if (!lastName) {
          throw new Error("Last name is required");
        }
        if (!password) {
          throw new Error("Password is required");
        }

        const response = await api.post('/auth/register', {
          email,
          firstName,
          lastName,
          password
          // Role will be assigned by SuperAdmin during approval
        });

        // Backend returns: { success: true, data: { user, message } }
        if (response.data.success) {
          // Enhanced success toast with more details
          toast.success(
            response.data.data.message || 
            "🎉 Registration successful! SuperAdmin will review and assign your role. Check your email for confirmation.",
            {
              duration: 6000, // Show longer for important info
              position: 'top-center'
            }
          );
          
          // Additional info toast (using toast.success since toast.info doesn't exist)
          setTimeout(() => {
            toast.success("Welcome email sent! Please check your inbox.", {
              duration: 4000,
              icon: '📧'
            });
          }, 1000);
          
          setIsLogin(true);
          // Clear form
          setFirstName("");
          setLastName("");
          setEmail("");
          setPassword("");
        } else {
          throw new Error(response.data.error?.message || 'Registration failed');
        }
      }
    } catch (err) {
      const errorMessage = err.message || "Something went wrong";
      setError(errorMessage);
      
      // Enhanced error toast with better messaging
      if (errorMessage.includes("EMAIL_EXISTS")) {
        toast.error("⚠️ This email is already registered. Try signing in instead.", {
          duration: 5000,
          position: 'top-center'
        });
      } else if (errorMessage.includes("Invalid credentials")) {
        toast.error("🔒 Invalid email or password. Please try again.", {
          duration: 4000
        });
      } else {
        toast.error(`❌ ${errorMessage}`, {
          duration: 4000
        });
      }
    } finally {
      setLoading(false);
      // Dismiss loading toast
      toast.dismiss(loadingToast);
    }
  }, [email, password, firstName, lastName, isLogin, login, loading]);

  // Debounce wrapper with 300ms delay
  const handleAuth = useCallback((e) => {
    e.preventDefault();
    
    // Clear existing timer
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    // Set new timer
    debounceRef.current = setTimeout(() => {
      debouncedHandleAuth(e);
    }, 300);
  }, [debouncedHandleAuth]);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <User className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-800">
              {isLogin ? "Login" : "Request Access"}
            </h1>
          </div>
          <p className="text-gray-600">
            {isLogin
              ? "Access to the Physician Survey Form"
              : "Request access to create an account"}
          </p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Stethoscope className="w-5 h-5" />
              {isLogin ? "Sign In" : "Register"}
            </CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleAuth} className="space-y-4">
              {!isLogin && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Your First Name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Your Last Name"
                      required
                    />
                  </div>
                  {/* Role selection removed - will be assigned by SuperAdmin during approval */}
                </>
              )}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your-email@example.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center hover:text-blue-600 transition-colors"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                    ) : (
                      <Eye className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>
                </div>
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
              
              {/* Forgot Password Link - Only show during login */}
              {isLogin && (
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => navigate('/forgot-password')}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
              )}
              
              <SignInButton
                type="submit"
                className="w-full"
                disabled={loading}
              >
                {loading
                  ? isLogin
                    ? "Signing in..."
                    : "Submitting Request..."
                  : isLogin
                  ? "Sign In"
                  : "Request Access"}
              </SignInButton>
            </form>

            <div className="text-sm text-center mt-4">
              {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-blue-600 hover:underline"
              >
                {isLogin ? "Request Access" : "Sign In"}
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
