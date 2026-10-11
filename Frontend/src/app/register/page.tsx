"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { EyeOff } from "lucide-react";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      const { data } = await api.post('/users/register', { name, email, password });
      login(data);
      router.push('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error registering account');
    }
  };

  return (
    <main className="flex-grow flex items-center justify-center p-margin-mobile md:p-margin-desktop relative overflow-hidden min-h-screen bg-background selection:bg-prestige-gold selection:text-deep-navy">
      {/* Subtle Background Pattern/Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-surface-bright via-background to-surface-container opacity-50 z-0 pointer-events-none"></div>
      
      {/* Login Card */}
      <div className="relative z-10 w-full max-w-[480px] bg-pure-white ambient-shadow rounded-xl p-8 md:p-12 transition-transform duration-500 hover:-translate-y-0.5">
        {/* Brand Logo / Header */}
        <div className="text-center mb-10">
          <Link href="/" className="inline-block font-headline-lg text-headline-lg font-bold text-deep-navy mb-2 tracking-tight transition-opacity hover:opacity-80">
            LuxeRegistry
          </Link>
          <p className="font-body-md text-body-md text-on-surface-variant">Curated Excellence Awaits.</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded text-sm text-center">
            {error}
          </div>
        )}

        {/* Register Form */}
        <form onSubmit={handleSignUp} className="space-y-6">
          {/* Name Field */}
          <div className="relative">
            <input 
              id="name" 
              name="name" 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="block w-full px-4 py-3 bg-transparent border border-surface-variant rounded focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors outline-none font-body-md text-body-md text-on-surface peer" 
              placeholder=" " 
              required 
            />
            <label 
              htmlFor="name" 
              className="absolute left-4 top-3.5 font-label-md text-label-md text-outline transition-all duration-200 pointer-events-none origin-left peer-focus:-translate-y-[1.25rem] peer-focus:scale-[0.85] peer-focus:text-deep-navy peer-focus:bg-pure-white peer-focus:px-1 peer-[:not(:placeholder-shown)]:-translate-y-[1.25rem] peer-[:not(:placeholder-shown)]:scale-[0.85] peer-[:not(:placeholder-shown)]:text-deep-navy peer-[:not(:placeholder-shown)]:bg-pure-white peer-[:not(:placeholder-shown)]:px-1"
            >
              Full Name
            </label>
          </div>

          {/* Email Field */}
          <div className="relative">
            <input 
              id="email" 
              name="email" 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full px-4 py-3 bg-transparent border border-surface-variant rounded focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors outline-none font-body-md text-body-md text-on-surface peer" 
              placeholder=" " 
              required 
            />
            <label 
              htmlFor="email" 
              className="absolute left-4 top-3.5 font-label-md text-label-md text-outline transition-all duration-200 pointer-events-none origin-left peer-focus:-translate-y-[1.25rem] peer-focus:scale-[0.85] peer-focus:text-deep-navy peer-focus:bg-pure-white peer-focus:px-1 peer-[:not(:placeholder-shown)]:-translate-y-[1.25rem] peer-[:not(:placeholder-shown)]:scale-[0.85] peer-[:not(:placeholder-shown)]:text-deep-navy peer-[:not(:placeholder-shown)]:bg-pure-white peer-[:not(:placeholder-shown)]:px-1"
            >
              Email Address
            </label>
          </div>

          {/* Password Field */}
          <div className="relative">
            <input 
              id="password" 
              name="password" 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="block w-full px-4 py-3 bg-transparent border border-surface-variant rounded focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors outline-none font-body-md text-body-md text-on-surface peer" 
              placeholder=" " 
              required 
            />
            <label 
              htmlFor="password" 
              className="absolute left-4 top-3.5 font-label-md text-label-md text-outline transition-all duration-200 pointer-events-none origin-left peer-focus:-translate-y-[1.25rem] peer-focus:scale-[0.85] peer-focus:text-deep-navy peer-focus:bg-pure-white peer-focus:px-1 peer-[:not(:placeholder-shown)]:-translate-y-[1.25rem] peer-[:not(:placeholder-shown)]:scale-[0.85] peer-[:not(:placeholder-shown)]:text-deep-navy peer-[:not(:placeholder-shown)]:bg-pure-white peer-[:not(:placeholder-shown)]:px-1"
            >
              Password
            </label>
            <button aria-label="Toggle password visibility" type="button" className="absolute right-4 top-3.5 text-outline hover:text-deep-navy transition-colors focus:outline-none">
              <EyeOff className="w-5 h-5" />
            </button>
          </div>

          {/* Utilities Row */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center">
              <input 
                id="remember-me" 
                name="remember-me" 
                type="checkbox" 
                className="h-4 w-4 rounded border-surface-variant text-deep-navy focus:ring-deep-navy focus:ring-offset-0 bg-transparent cursor-pointer transition-colors" 
              />
              <label htmlFor="remember-me" className="ml-2 block font-label-sm text-label-sm text-on-surface-variant cursor-pointer">
                Remember me
              </label>
            </div>
            <div className="font-label-sm text-label-sm">
              <Link href="#" className="text-deep-navy hover:text-prestige-gold transition-colors duration-300">
                Forgot password?
              </Link>
            </div>
          </div>

          {/* Primary Action */}
          <div className="pt-4">
            <button type="submit" className="w-full flex justify-center py-4 px-8 border border-transparent rounded bg-deep-navy font-label-md text-label-md text-pure-white hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-deep-navy transition-all duration-300 shadow-sm hover:shadow-md transform hover:-translate-y-px">
              Sign Up
            </button>
          </div>
        </form>

        {/* Divider */}
        <div className="mt-8 mb-8 relative">
          <div aria-hidden="true" className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-surface-variant/50"></div>
          </div>
          <div className="relative flex justify-center">
            <span className="px-4 bg-pure-white font-label-sm text-label-sm text-outline uppercase tracking-wider">Or continue with</span>
          </div>
        </div>

        {/* Social Logins */}
        <div className="grid grid-cols-2 gap-4">
          <button type="button" className="w-full flex items-center justify-center px-4 py-3 border border-surface-variant rounded bg-transparent font-label-md text-label-md text-on-surface hover:bg-surface-container-lowest hover:border-deep-navy transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-deep-navy group">
            <svg className="h-5 w-5 mr-2 opacity-70 group-hover:opacity-100 transition-opacity" fill="currentColor" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
            </svg>
            Google
          </button>
          <button type="button" className="w-full flex items-center justify-center px-4 py-3 border border-surface-variant rounded bg-transparent font-label-md text-label-md text-on-surface hover:bg-surface-container-lowest hover:border-deep-navy transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-deep-navy group">
            <svg className="h-5 w-5 mr-2 opacity-70 group-hover:opacity-100 transition-opacity" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.78 1.18-.19 2.29-.88 3.57-.84 1.51.15 2.92.93 3.67 2.14-3.13 1.53-2.63 5.68.31 6.81-.68 1.64-1.54 3.14-2.63 4.08zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"></path>
            </svg>
            Apple
          </button>
        </div>

        {/* Sign Up Link */}
        <div className="mt-8 text-center">
          <p className="font-body-md text-body-md text-on-surface-variant">
            Already have an account? 
            <Link href="/login" className="font-label-md text-label-md text-deep-navy hover:text-prestige-gold transition-colors duration-300 ml-1">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
