import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Shield, Users, Dice5 } from 'lucide-react';
import { motion } from 'motion/react';

export default function Login() {
  const { profile, loginProvider, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen bg-[#F2EDE4] flex items-center justify-center text-[#5A5A40] font-bold uppercase tracking-widest">Yükleniyor...</div>;
  }

  if (profile) {
    if (profile.role === 'dm') return <Navigate to="/dm-dashboard" replace />;
    return <Navigate to={`/player/${profile.id}`} replace />;
  }

  return (
    <div className="min-h-screen bg-[#F2EDE4] text-[#2C2925] font-sans flex flex-col items-center justify-center sm:px-6 lg:px-8 p-4">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-8"
      >
        <div className="text-center">
          <motion.div
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
            className="mx-auto w-24 h-24 bg-[#E5DBCB] rounded-full border border-[#D9CDBA] flex items-center justify-center mb-6 shadow-sm"
          >
            <Dice5 className="w-12 h-12 text-[#5A5A40]" />
          </motion.div>
          <h2 className="mt-6 text-5xl font-serif font-bold text-[#2C2925] tracking-tight italic">
            Dragon's Lair
          </h2>
          <p className="mt-2 text-[10px] text-[#5A5A40] font-bold uppercase tracking-[3px]">
            Dungeon Master ve Oyuncu Asistanı
          </p>
        </div>

        <div className="mt-10 space-y-6">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => loginProvider('dm')}
            className="group relative w-full flex justify-center py-4 px-4 border border-transparent text-sm font-bold tracking-widest rounded-full text-white bg-[#5A5A40] hover:bg-[#3d5a40] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#5A5A40] shadow-xl transition-all uppercase"
          >
            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
            <span className="absolute left-0 inset-y-0 flex items-center pl-4">
              <Shield className="h-5 w-5 opacity-70" aria-hidden="true" />
            </span>
            Dungeon Master (DM) Olarak Giriş Yap
          </motion.button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#D9CDBA]" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-[#F2EDE4] text-[#A0522D] font-bold uppercase tracking-widest text-xs">Veya</span>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => loginProvider('player')}
            className="group relative w-full flex justify-center py-4 px-4 border border-[#D9CDBA] hover:border-[#5A5A40] bg-[#E5DBCB] hover:bg-[#D9CDBA] text-sm font-bold tracking-widest uppercase rounded-full text-[#5A5A40] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#5A5A40] transition-all shadow-sm"
          >
            <span className="absolute left-0 inset-y-0 flex items-center pl-4">
              <Users className="h-5 w-5 opacity-70" aria-hidden="true" />
            </span>
            Sadece Oyuncu Olarak Giriş Yap
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
