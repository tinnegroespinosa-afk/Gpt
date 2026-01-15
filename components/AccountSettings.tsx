import React, { useState } from 'react';
import { User, Lock, Save, CheckCircle2, Shield, Mail } from 'lucide-react';

export const AccountSettings: React.FC = () => {
  const [name, setName] = useState('Professional User');
  const [email, setEmail] = useState('user@omnimind.ai');
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  const handleSave = (type: 'profile' | 'security') => {
    // Basic validation
    if (type === 'security' && newPass !== confirmPass) {
        setMessage({ type: 'error', text: "Passwords do not match." });
        return;
    }

    setIsLoading(true);
    setMessage(null);
    
    // Simulate API delay
    setTimeout(() => {
      setIsLoading(false);
      setMessage({ 
        type: 'success', 
        text: type === 'profile' ? 'Profile information updated successfully.' : 'Password changed securely.' 
      });
      
      if (type === 'security') {
        setCurrentPass('');
        setNewPass('');
        setConfirmPass('');
      }
      
      // Clear success message after 3 seconds
      setTimeout(() => setMessage(null), 3000);
    }, 1000);
  };

  return (
    <div className="h-full p-6 overflow-y-auto max-w-4xl mx-auto animate-in fade-in zoom-in-95 duration-300">
      <div className="mb-8 border-b border-slate-800 pb-6">
        <h2 className="text-2xl font-bold text-slate-100 mb-2 flex items-center gap-2">
          <Shield className="text-blue-500" />
          Account Settings
        </h2>
        <p className="text-slate-400">Manage your personal information and security preferences.</p>
      </div>

      <div className="grid gap-8">
        {/* Profile Section */}
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
           <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
             <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
                <User size={20} /> 
             </div>
             Profile Information
           </h3>
           <div className="space-y-5 max-w-lg">
             <div>
               <label className="block text-sm font-medium text-slate-400 mb-1.5">Display Name</label>
               <div className="relative">
                 <input 
                   type="text" 
                   value={name}
                   onChange={(e) => setName(e.target.value)}
                   className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
                 />
                 <User className="absolute left-3 top-3 text-slate-500" size={16} />
               </div>
             </div>
             <div>
               <label className="block text-sm font-medium text-slate-400 mb-1.5">Email Address</label>
               <div className="relative">
                <input 
                   type="email" 
                   value={email}
                   onChange={(e) => setEmail(e.target.value)}
                   className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
                 />
                 <Mail className="absolute left-3 top-3 text-slate-500" size={16} />
               </div>
             </div>
             <button 
                onClick={() => handleSave('profile')}
                disabled={isLoading}
                className="mt-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors flex items-center gap-2 shadow-lg shadow-blue-900/20"
             >
                {isLoading ? <span className="animate-pulse">Saving...</span> : <><Save size={18} /> Save Changes</>}
             </button>
           </div>
        </div>

        {/* Security Section */}
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
           <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
             <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400">
                <Lock size={20} /> 
             </div>
             Security
           </h3>
           <div className="space-y-5 max-w-lg">
             <div>
               <label className="block text-sm font-medium text-slate-400 mb-1.5">Current Password</label>
               <input 
                 type="password" 
                 value={currentPass}
                 onChange={(e) => setCurrentPass(e.target.value)}
                 className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                 placeholder="Enter current password"
               />
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5">New Password</label>
                    <input 
                        type="password" 
                        value={newPass}
                        onChange={(e) => setNewPass(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                        placeholder="New password"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5">Confirm Password</label>
                    <input 
                        type="password" 
                        value={confirmPass}
                        onChange={(e) => setConfirmPass(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                        placeholder="Confirm new password"
                    />
                </div>
             </div>
             
             <button 
                onClick={() => handleSave('security')}
                disabled={isLoading || !currentPass || !newPass}
                className="mt-2 px-6 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
             >
                {isLoading ? <span className="animate-pulse">Updating...</span> : 'Update Password'}
             </button>
           </div>
        </div>
      </div>
      
      {/* Toast Notification */}
      {message && (
        <div className={`fixed bottom-8 right-8 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-5 duration-300 border ${
            message.type === 'success' 
            ? 'bg-slate-900 border-green-500/50 text-green-400' 
            : 'bg-slate-900 border-red-500/50 text-red-400'
        }`}>
            {message.type === 'success' ? <CheckCircle2 size={20} /> : <Shield size={20} />}
            <span className="font-medium">{message.text}</span>
        </div>
      )}
    </div>
  );
};