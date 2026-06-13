import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db, handleFirestoreError } from '../utils/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc, serverTimestamp } from '../utils/mockDb';
import { Character, InventoryItem, OperationType } from '../types';
import { LogOut, Heart, Shield, Eye, Sword } from 'lucide-react';
import DiceRoller from '../components/DiceRoller';
import { motion } from 'motion/react';

export default function PlayerDashboard() {
  const { profile, logout } = useAuth();
  const [characters, setCharacters] = useState<Character[]>([]);
  const [items, setItems] = useState<InventoryItem[]>([]);

  useEffect(() => {
    if (!profile) return;

    const qChars = query(collection(db, 'characters'), where('userId', '==', profile.id));
    const unsubChars = onSnapshot(qChars, (snap) => {
      setCharacters(snap.docs.map(d => ({ id: d.id, ...d.data() } as Character)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'characters'));

    const qItems = query(collection(db, 'inventory'), where('userId', '==', profile.id));
    const unsubItems = onSnapshot(qItems, (snap) => {
      setItems(snap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryItem)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'inventory'));

    return () => {
      unsubChars();
      unsubItems();
    };
  }, [profile]);

  const updateHp = async (charId: string, currentHp: number, change: number, maxHp: number) => {
    let newHp = currentHp + change;
    if (newHp > maxHp) newHp = maxHp;
    if (newHp < 0) newHp = 0;

    try {
      await updateDoc(doc(db, 'characters', charId), {
        hp: newHp,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `characters/${charId}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2EDE4] text-[#2C2925] font-sans">
      <nav className="border-b border-[#D9CDBA] bg-[#E5DBCB] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sword className="w-6 h-6 text-[#5A5A40]" />
            <h1 className="text-xl font-bold font-serif text-[#5A5A40] tracking-wide">Player Hub</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-xs text-[#5A5A40] font-bold hidden sm:block">{profile?.email}</div>
            <button onClick={logout} className="text-white hover:bg-[#3d5a40] transition-colors flex items-center gap-2 text-sm bg-[#5A5A40] px-4 py-2 rounded-full border border-transparent font-bold tracking-wide">
              <LogOut className="w-4 h-4" /> Çıkış
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {characters.length === 0 ? (
          <div className="text-center py-20">
             <div className="bg-[#E5DBCB] border border-[#D9CDBA] rounded-[32px] p-10 max-w-lg mx-auto shadow-sm">
               <Shield className="w-16 h-16 text-[#5A5A40]/50 mx-auto mb-4" />
               <h3 className="text-xl font-bold font-serif text-[#2C2925] mb-2">Henüz Bir Karakterin Yok</h3>
               <p className="text-[#5A5A40]">Dungeon Master'ın (DM) senin için bir karakter atamasını veya oluşturmasını bekle.</p>
             </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {characters.map(char => (
              <motion.div 
                key={char.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white border border-[#D9CDBA] rounded-[32px] overflow-hidden shadow-sm relative"
              >
                {/* Header pattern */}
                <div className="h-32 bg-[#E5DBCB] relative border-b border-[#D9CDBA]">
                   <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
                </div>
                
                <div className="p-6 relative -mt-16">
                  {/* Avatar Placeholder */}
                  <div className="w-24 h-24 rounded-2xl bg-[#F2EDE4] border border-[#D9CDBA] mx-auto shadow-sm flex items-center justify-center mb-4 -rotate-3">
                     <span className="text-4xl font-serif text-[#5A5A40] font-bold">{char.name.charAt(0)}</span>
                  </div>
                  
                  <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold font-serif text-[#2C2925]">{char.name}</h2>
                    <p className="text-[#5A5A40] font-medium tracking-wide">{char.race} {char.class}</p>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    {/* HP Control */}
                    <div className="bg-[#F2EDE4] rounded-[24px] p-6 border border-[#D9CDBA] flex flex-col items-center">
                      <div className="flex items-center gap-2 text-[#A0522D] mb-4 font-bold uppercase tracking-widest text-[10px]">
                         <Heart className="w-4 h-4" /> Can (HP)
                      </div>
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={() => updateHp(char.id, char.hp, -1, char.maxHp)}
                          className="w-10 h-10 rounded-full bg-[#D9CDBA] text-[#2C2925] flex items-center justify-center hover:bg-[#E5DBCB] transition-colors text-xl font-bold pb-1"
                        >-</button>
                        <div className="text-4xl font-serif font-bold text-[#2C2925] w-20 text-center">
                          {char.hp}<span className="text-base text-[#5A5A40] font-sans">/{char.maxHp}</span>
                        </div>
                        <button 
                          onClick={() => updateHp(char.id, char.hp, 1, char.maxHp)}
                          className="w-10 h-10 rounded-full bg-[#D9CDBA] text-[#2C2925] flex items-center justify-center hover:bg-[#E5DBCB] transition-colors text-xl font-bold pb-1"
                        >+</button>
                      </div>
                    </div>

                    {/* Passive Stats */}
                    <div className="grid grid-cols-1 gap-2">
                      <div className="bg-[#F2EDE4] rounded-2xl p-4 border border-[#D9CDBA] flex justify-between items-center px-5">
                        <span className="text-[10px] text-[#A0522D] flex items-center gap-1 uppercase tracking-widest font-bold"><Shield className="w-3 h-3" /> Zırh Sınıfı</span>
                        <span className="font-serif font-bold text-[#2C2925] text-2xl">{char.ac}</span>
                      </div>
                      <div className="bg-[#F2EDE4] rounded-2xl p-4 border border-[#D9CDBA] flex justify-between items-center px-5">
                        <span className="text-[10px] text-[#A0522D] flex items-center gap-1 uppercase tracking-widest font-bold"><Eye className="w-3 h-3" /> P. Algı</span>
                        <span className="font-serif font-bold text-[#2C2925] text-2xl">{char.passivePerception}</span>
                      </div>
                    </div>
                  </div>

                  {/* Inventory Preview */}
                  <div>
                    <h4 className="text-xs font-bold text-[#A0522D] mb-3 uppercase tracking-widest">Envanter</h4>
                    <div className="bg-[#F2EDE4] rounded-[24px] border border-[#D9CDBA] p-5 min-h-[100px]">
                      {items.filter(i => i.characterId === char.id).length === 0 ? (
                        <p className="text-center text-[#5A5A40]/50 text-sm py-4 font-bold uppercase tracking-widest text-[10px]">Envanterin boş.</p>
                      ) : (
                        <ul className="space-y-3">
                           {items.filter(i => i.characterId === char.id).map(item => (
                             <li key={item.id} className="text-sm text-[#2C2925] flex justify-between border-b border-[#D9CDBA] pb-2 font-medium">
                               <span>{item.name}</span>
                               <span className="text-[#5A5A40] font-bold">{item.weight} kg</span>
                             </li>
                           ))}
                        </ul>
                      )}
                    </div>
                  </div>

                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      <DiceRoller />
    </div>
  );
}
