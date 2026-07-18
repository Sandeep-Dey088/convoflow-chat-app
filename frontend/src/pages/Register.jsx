import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, Sparkles } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const AVATAR_STYLES = ['adventurer', 'bottts', 'avataaars', 'lorelei', 'pixel-art'];

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatarStyle, setAvatarStyle] = useState('adventurer');
  const [profilePicture, setProfilePicture] = useState('');
  
  const { register, loading, error, clearError, user } = useAuth();
  const navigate = useNavigate();

  // Set page title and clear errors on load
  useEffect(() => {
    document.title = 'Register | ConvoFlow – Real-Time Chat Application';
    clearError();
  }, []);

  // Sync profilePicture URL with typed name seed or style changes
  useEffect(() => {
    const seed = name.trim() || 'default';
    setProfilePicture(`https://api.dicebear.com/7.x/${avatarStyle}/svg?seed=${encodeURIComponent(seed)}`);
  }, [name, avatarStyle]);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/chat');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) return;

    const success = await register(name, email, password, profilePicture);
    if (success) {
      navigate('/chat');
    }
  };

  return (
    <div className="h-full w-full bg-slate-950 relative overflow-y-auto">
      {/* Decorative background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="min-h-full flex items-center justify-center px-4 py-8 relative z-10">
        <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-xl border border-slate-800 p-8 rounded-2xl shadow-2xl">
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 bg-indigo-600/20 border border-indigo-500/30 rounded-xl flex items-center justify-center text-indigo-400 mb-3 shadow-lg shadow-indigo-500/10">
            <MessageSquare className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">ConvoFlow</h2>
          <p className="text-slate-400 text-sm mt-1">Create your portfolio account</p>
        </div>

        {error && (
          <div className="mb-5 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col items-center space-y-3 p-3 bg-slate-950/40 border border-slate-800/60 rounded-xl">
            <img
              src={profilePicture}
              alt="Avatar Preview"
              className="w-20 h-20 rounded-full bg-slate-800 border-2 border-indigo-500/50 p-1 object-cover"
            />
            <div className="text-center">
              <span className="text-slate-400 text-xs flex items-center justify-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
                Dynamic Avatar generated from name
              </span>
              <div className="flex flex-wrap gap-1 justify-center mt-2">
                {AVATAR_STYLES.map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setAvatarStyle(style)}
                    className={`px-2 py-1 text-[10px] font-medium rounded-md capitalize transition-all cursor-pointer ${
                      avatarStyle === style
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {style.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              placeholder="Alice Vance"
            />
          </div>

          <div>
            <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              placeholder="name@example.com"
            />
          </div>

          <div>
            <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-medium shadow-lg shadow-indigo-600/20 transition-all cursor-pointer flex items-center justify-center disabled:opacity-50"
          >
            {loading ? <LoadingSpinner size="sm" /> : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-slate-400 text-sm mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium underline underline-offset-4">
            Sign in
          </Link>
        </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
