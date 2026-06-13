import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db, handleFirestoreError } from '../utils/firebase';
import { collection, query, onSnapshot, doc, deleteDoc, setDoc, serverTimestamp, getDocs } from '../utils/mockDb';
import { Character, InventoryItem, CampaignNote, OperationType } from '../types';
import { LogOut, Save, Plus, Trash2, ShieldAlert, FileText, Package } from 'lucide-react';
import DiceRoller from '../components/DiceRoller';
import { motion, AnimatePresence } from 'motion/react';

export default function DMDashboard() {
  const { profile, logout } = useAuth();
  
  const [characters, setCharacters] = useState<Character[]>([]);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [notes, setNotes] = useState<CampaignNote[]>([]);
  const [users, setUsers] = useState<any[]>([]);

  const [activeTab, setActiveTab] = useState<'characters' | 'items' | 'notes'>('characters');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const u = await getDocs(collection(db, 'users'));
        let firestoreUsers = u.docs.map(d => ({ id: d.id, ...d.data() }));
        if (firestoreUsers.length === 0) {
            firestoreUsers = [
                { id: 'mock-player-456', email: 'player@test.com', role: 'player' }
            ];
        }
        setUsers(firestoreUsers);
      } catch (e) {
        handleFirestoreError(e, OperationType.LIST, 'users');
      }
    };
    fetchUsers();

    const unsubChars = onSnapshot(collection(db, 'characters'), (snap) => {
      setCharacters(snap.docs.map(d => ({ id: d.id, ...d.data() } as Character)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'characters'));

    const unsubItems = onSnapshot(collection(db, 'inventory'), (snap) => {
      setItems(snap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryItem)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'inventory'));

    const unsubNotes = onSnapshot(collection(db, 'campaign_notes'), (snap) => {
      setNotes(snap.docs.map(d => ({ id: d.id, ...d.data() } as CampaignNote)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'campaign_notes'));

    return () => {
      unsubChars();
      unsubItems();
      unsubNotes();
    };
  }, []);

  const handleAddCharacter = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const userId = fd.get('userId') as string;
    const name = fd.get('name') as string;
    const race = fd.get('race') as string;
    const charClass = fd.get('class') as string;
    const hp = Number(fd.get('hp'));

    if(!name || !userId) return;

    try {
      const newRef = doc(collection(db, 'characters'));
      await setDoc(newRef, {
        userId,
        name,
        race,
        class: charClass,
        hp,
        maxHp: hp,
        ac: 10,
        passivePerception: 10,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      (e.target as HTMLFormElement).reset();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'characters');
    }
  };

  const handleAddNote = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const title = fd.get('title') as string;
    const content = fd.get('content') as string;

    try {
      const newRef = doc(collection(db, 'campaign_notes'));
      await setDoc(newRef, {
        title,
        content,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      (e.target as HTMLFormElement).reset();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'campaign_notes');
    }
  };

  const deleteDocument = async (col: string, id: string) => {
    if(!window.confirm('Emin misiniz?')) return;
    try {
      await deleteDoc(doc(db, col, id));
    } catch (err) {
       handleFirestoreError(err, OperationType.DELETE, `${col}/${id}`);
    }
  };

  const seedData = async () => {
    try {
      if (characters.length === 0) {
        await setDoc(doc(collection(db, 'characters')), {
          userId: 'mock-player-456',
          name: 'Throrin Steelarm',
          race: 'Cüce',
          class: 'Paladin (Lv. 5)',
          hp: 42,
          maxHp: 42,
          ac: 18,
          passivePerception: 12,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        await setDoc(doc(collection(db, 'characters')), {
          userId: 'mock-player-456',
          name: 'Elara Windrunner',
          race: 'Elf',
          class: 'Ranger (Lv. 5)',
          hp: 14,
          maxHp: 34,
          ac: 15,
          passivePerception: 16,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        await setDoc(doc(collection(db, 'characters')), {
          userId: 'mock-player-456',
          name: 'Morthos Darkstar',
          race: 'Tiefling',
          class: 'Warlock (Lv. 5)',
          hp: 28,
          maxHp: 28,
          ac: 11,
          passivePerception: 10,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }

      if (notes.length === 0) {
         await setDoc(doc(collection(db, 'campaign_notes')), {
            title: 'Kayıp Gemi Sırrı',
            content: 'Gemi aslında batmadı. Kaptan tayfasını satıp adadaki hazineye tek başına kondu. Oyuncular günlükleri okuduğunda bunu fark edecekler.',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
         });
         await setDoc(doc(collection(db, 'campaign_notes')), {
            title: 'Hancı Gizemi',
            content: 'Throrin hancının bir şekil değiştiren (doppelganger) olduğundan şüpheleniyor. Eğer mahzene inerlerse gerçek Oakhaven\'ı bulacaklar.',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
         });
      }

      const charDocs = await getDocs(collection(db, 'characters'));
      if (items.length === 0 && !charDocs.empty) {
         const charId = charDocs.docs[0].id;
         await setDoc(doc(collection(db, 'inventory')), {
             userId: 'mock-player-456',
             characterId: charId,
             name: 'Şifa İksiri (Büyük)',
             description: '4d4+4 can yeniler.',
             cost: '200 gp',
             weight: 0.5,
             createdAt: serverTimestamp()
         });
         await setDoc(doc(collection(db, 'inventory')), {
             userId: 'mock-player-456',
             characterId: charId,
             name: '+1 Uzun Kılıç',
             description: 'Saldırı ve hasar zarlarına +1 ekler.',
             cost: '500 gp',
             weight: 3,
             createdAt: serverTimestamp()
         });
      }
      alert('Örnek veriler başarıyla yüklendi! Verilerin gelmesi birkaç saniye sürebilir.');
    } catch (e) {
      console.error(e);
      alert('Veri yüklenirken hata oluştu.');
    }
  };

  return (
    <div className="flex h-screen bg-[#F2EDE4] text-[#2C2925] font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-[#E5DBCB] border-r border-[#D9CDBA] flex flex-col">
        <div className="p-6 border-b border-[#D9CDBA]">
          <h1 className="text-2xl font-serif font-bold text-[#5A5A40] tracking-tight">DM Dashboard</h1>
          <p className="text-[10px] uppercase tracking-[2px] opacity-60 font-semibold text-[#5A5A40] mt-1">Dungeon Master</p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button onClick={() => setActiveTab('characters')} className={`flex items-center gap-3 w-full p-3 rounded-lg text-sm font-bold transition-colors ${activeTab === 'characters' ? 'bg-[#5A5A40] text-white' : 'text-[#5A5A40] hover:bg-[#D9CDBA]'}`}>
            <ShieldAlert className="w-5 h-5" /> Karakterler
          </button>
          <button onClick={() => setActiveTab('items')} className={`flex items-center gap-3 w-full p-3 rounded-lg text-sm font-bold transition-colors ${activeTab === 'items' ? 'bg-[#5A5A40] text-white' : 'text-[#5A5A40] hover:bg-[#D9CDBA]'}`}>
            <Package className="w-5 h-5" /> Envanter (Kütüphane)
          </button>
          <button onClick={() => setActiveTab('notes')} className={`flex items-center gap-3 w-full p-3 rounded-lg text-sm font-bold transition-colors ${activeTab === 'notes' ? 'bg-[#5A5A40] text-white' : 'text-[#5A5A40] hover:bg-[#D9CDBA]'}`}>
            <FileText className="w-5 h-5" /> Senaryo Notları
          </button>
        </nav>
        <div className="p-4 border-t border-[#D9CDBA]">
          <button onClick={logout} className="flex items-center gap-3 w-full p-3 rounded-lg text-sm font-bold text-[#5A5A40] hover:bg-[#D9CDBA] hover:text-[#A0522D] transition-colors">
            <LogOut className="w-5 h-5" /> Çıkış Yap
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8 bg-[#F2EDE4] relative">
        <header className="mb-8 flex justify-between items-end">
          <div>
            <h2 className="text-4xl font-serif italic text-[#2C2925] mb-2">
              {activeTab === 'characters' && 'Aktif Karakterler'}
              {activeTab === 'items' && 'Eşya ve Büyü Kütüphanesi'}
              {activeTab === 'notes' && 'DM Gizli Notları'}
            </h2>
            <div className="h-1 w-20 bg-[#5A5A40] rounded-full"></div>
          </div>
          <button onClick={seedData} className="bg-white border text-[#5A5A40] border-[#D9CDBA] hover:bg-[#F2EDE4] px-6 py-3 rounded-full font-bold text-sm tracking-widest uppercase shadow-sm transition-colors">
            Örnek Veri Yükle
          </button>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {activeTab === 'characters' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  {characters.map(c => (
                    <div key={c.id} className="bg-white rounded-[28px] p-5 border border-[#D9CDBA] flex justify-between items-center shadow-sm group">
                      <div>
                        <h3 className="font-serif text-lg leading-tight text-[#2C2925] font-bold">{c.name}</h3>
                        <p className="text-xs text-[#5A5A40]">{c.race} {c.class} • Sahibi: {users.find(u => u.id === c.userId)?.email || c.userId}</p>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <div className="text-2xl font-serif font-bold text-[#A0522D]">{c.hp}<span className="text-sm text-[#5A5A40]">/{c.maxHp}</span></div>
                          <div className="text-[10px] uppercase tracking-wider text-[#5A5A40] font-bold">HP</div>
                        </div>
                        <button onClick={() => deleteDocument('characters', c.id)} className="text-stone-400 hover:text-[#A0522D] transition-colors p-2 rounded-lg hover:bg-[#F2EDE4]">
                           <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {characters.length === 0 && <p className="text-stone-500">Kayıtlı karakter bulunmuyor.</p>}
                </div>
                
                <form onSubmit={handleAddCharacter} className="bg-white border border-[#D9CDBA] p-6 rounded-[32px] h-fit shadow-sm">
                  <h3 className="font-bold text-[#5A5A40] mb-4 flex items-center gap-2"><Plus className="w-4 h-4 text-[#5A5A40]" /> Yeni Karakter</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs text-[#5A5A40] font-bold uppercase tracking-widest mb-1 block">Oyuncu Seç</label>
                      <select name="userId" className="w-full bg-[#F2EDE4] border border-[#D9CDBA] rounded-xl p-3 text-sm text-[#2C2925] focus:ring-2 focus:ring-[#5A5A40] outline-none" required>
                        <option value="">Seçiniz...</option>
                        {users.filter(u => u.role === 'player').map(u => (
                          <option key={u.id} value={u.id}>{u.email}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-[#5A5A40] font-bold uppercase tracking-widest mb-1 block">Karakter Adı</label>
                      <input type="text" name="name" required className="w-full bg-[#F2EDE4] border border-[#D9CDBA] rounded-xl p-3 text-sm text-[#2C2925] focus:ring-2 focus:ring-[#5A5A40] outline-none" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs text-[#5A5A40] font-bold uppercase tracking-widest mb-1 block">Irk</label>
                        <input type="text" name="race" required className="w-full bg-[#F2EDE4] border border-[#D9CDBA] rounded-xl p-3 text-sm text-[#2C2925] focus:ring-2 focus:ring-[#5A5A40] outline-none" />
                      </div>
                      <div>
                        <label className="text-xs text-[#5A5A40] font-bold uppercase tracking-widest mb-1 block">Sınıf</label>
                        <input type="text" name="class" required className="w-full bg-[#F2EDE4] border border-[#D9CDBA] rounded-xl p-3 text-sm text-[#2C2925] focus:ring-2 focus:ring-[#5A5A40] outline-none" />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-[#5A5A40] font-bold uppercase tracking-widest mb-1 block">Maksimum HP</label>
                      <input type="number" name="hp" required className="w-full bg-[#F2EDE4] border border-[#D9CDBA] rounded-xl p-3 text-sm text-[#2C2925] focus:ring-2 focus:ring-[#5A5A40] outline-none" />
                    </div>
                    <button className="w-full bg-[#5A5A40] hover:bg-[#3d5a40] text-white font-bold tracking-wide py-3 px-6 rounded-full transition-colors flex justify-center items-center gap-2 mt-4 shadow-lg">
                       Oluştur
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeTab === 'notes' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {notes.map(n => (
                    <div key={n.id} className="bg-white p-5 rounded-[28px] border border-[#D9CDBA] flex flex-col group relative overflow-hidden shadow-sm">
                      <div className="absolute top-0 left-0 w-1 h-full bg-[#5A5A40]"></div>
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-serif text-lg font-bold text-[#2C2925]">{n.title}</h3>
                        <button onClick={() => deleteDocument('campaign_notes', n.id)} className="text-stone-400 hover:text-[#A0522D] transition-colors">
                           <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-sm text-stone-600 whitespace-pre-wrap">{n.content}</p>
                    </div>
                  ))}
                   {notes.length === 0 && <p className="text-stone-500">Henüz not eklenmedi.</p>}
                </div>

                <form onSubmit={handleAddNote} className="bg-white border border-[#D9CDBA] p-6 rounded-[32px] h-fit shadow-sm">
                  <h3 className="font-bold text-[#5A5A40] mb-4 flex items-center gap-2"><Plus className="w-4 h-4 text-[#5A5A40]" /> Gizli Not Ekle</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs text-[#5A5A40] font-bold uppercase tracking-widest mb-1 block">Başlık</label>
                      <input type="text" name="title" required className="w-full bg-[#F2EDE4] border border-[#D9CDBA] rounded-xl p-3 text-sm text-[#2C2925] focus:ring-2 focus:ring-[#5A5A40] outline-none" />
                    </div>
                    <div>
                      <label className="text-xs text-[#5A5A40] font-bold uppercase tracking-widest mb-1 block">İçerik</label>
                      <textarea name="content" rows={5} required className="w-full bg-[#F2EDE4] border border-[#D9CDBA] rounded-xl p-3 text-sm text-[#2C2925] focus:ring-2 focus:ring-[#5A5A40] outline-none resize-none"></textarea>
                    </div>
                    <button className="w-full bg-[#5A5A40] hover:bg-[#3d5a40] text-white font-bold tracking-wide py-3 px-6 rounded-full transition-colors flex justify-center items-center gap-2 mt-4 shadow-lg">
                       Kaydet
                    </button>
                  </div>
                </form>
              </div>
            )}
            
            {activeTab === 'items' && (
              <div className="bg-white p-8 text-center border border-[#D9CDBA] rounded-[32px] shadow-sm">
                 <p className="text-[#5A5A40] font-bold">Envanter yönetimi buraya eklenecektir.</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <DiceRoller />
    </div>
  );
}
