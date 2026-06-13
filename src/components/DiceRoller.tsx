import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Dices, History, X, Save, Eraser } from 'lucide-react';

interface RollRecord {
  id: string;
  expression: string;
  result: number;
  rolls: number[];
  type: 'normal' | 'advantage' | 'disadvantage';
  modifier: number;
  timestamp: number;
}

export default function DiceRoller() {
  const [isOpen, setIsOpen] = useState(false);
  const [diceType, setDiceType] = useState<number>(20); // d20 default
  const [diceCount, setDiceCount] = useState<number>(1);
  const [modifier, setModifier] = useState<number>(0);
  const [rollType, setRollType] = useState<'normal' | 'advantage' | 'disadvantage'>('normal');
  const [history, setHistory] = useState<RollRecord[]>(() => {
    try {
      const saved = localStorage.getItem('dice_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const rollDice = () => {
    let actualCount = diceCount;
    if (rollType === 'advantage' || rollType === 'disadvantage') {
       if (diceCount === 1 && diceType === 20) {
         actualCount = 2; // Roll 2d20 for adv/disadv
       }
    }

    const newRolls = Array.from({ length: actualCount }, () => Math.floor(Math.random() * diceType) + 1);
    
    let finalResult = 0;
    if (rollType === 'advantage' && diceType === 20 && diceCount === 1) {
      finalResult = Math.max(...newRolls) + modifier;
    } else if (rollType === 'disadvantage' && diceType === 20 && diceCount === 1) {
      finalResult = Math.min(...newRolls) + modifier;
    } else {
      finalResult = newRolls.reduce((a, b) => a + b, 0) + modifier;
    }

    const record: RollRecord = {
      id: Math.random().toString(36).substr(2, 9),
      expression: `${diceCount}d${diceType}${modifier >= 0 ? '+' : ''}${modifier}`,
      result: finalResult,
      rolls: newRolls,
      type: rollType,
      modifier,
      timestamp: Date.now()
    };

    const newHistory = [record, ...history].slice(0, 50);
    setHistory(newHistory);
    localStorage.setItem('dice_history', JSON.stringify(newHistory));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('dice_history');
  }

  return (
    <>
      {/* Floating Button Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-[#5A5A40] rounded-full flex items-center justify-center text-white shadow-lg z-40"
      >
        <Dices className="w-7 h-7" />
      </motion.button>

      {/* Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed bottom-24 right-6 w-80 bg-[#5A5A40] text-white rounded-[32px] shadow-xl z-50 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 pb-4 border-b border-white/10">
              <div className="flex items-center gap-2 text-white">
                <Dices className="w-5 h-5 opacity-80" />
                <h3 className="text-xs uppercase tracking-[2px] font-bold opacity-80">Dice Roller</h3>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/50 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Controls */}
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-3 gap-2">
                {[4, 6, 8, 10, 12, 20].map((dt) => (
                  <button
                    key={dt}
                    onClick={() => setDiceType(dt)}
                    className={`py-3 rounded-2xl text-sm font-bold transition-colors ${
                      diceType === dt
                        ? 'bg-white text-[#5A5A40]'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    d{dt}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <label className="text-[10px] text-white/50 mb-1 block uppercase tracking-widest font-bold">Miktar</label>
                  <div className="flex items-center bg-white/5 rounded-xl p-1 border border-white/10">
                    <button onClick={() => setDiceCount(Math.max(1, diceCount - 1))} className="px-3 py-1 text-white/70 hover:text-white font-bold opacity-80">-</button>
                    <span className="flex-1 text-center font-serif text-white font-bold">{diceCount}</span>
                    <button onClick={() => setDiceCount(diceCount + 1)} className="px-3 py-1 text-white/70 hover:text-white font-bold opacity-80">+</button>
                  </div>
                </div>
                <div className="flex-1">
                  <label className="text-[10px] text-white/50 mb-1 block uppercase tracking-widest font-bold">Değiştirici</label>
                  <div className="flex items-center bg-white/5 rounded-xl p-1 border border-white/10">
                    <button onClick={() => setModifier(modifier - 1)} className="px-3 py-1 text-white/70 hover:text-white font-bold opacity-80">-</button>
                    <span className="flex-1 text-center font-serif text-white font-bold">
                      {modifier > 0 ? `+${modifier}` : modifier}
                    </span>
                    <button onClick={() => setModifier(modifier + 1)} className="px-3 py-1 text-white/70 hover:text-white font-bold opacity-80">+</button>
                  </div>
                </div>
              </div>

              {diceType === 20 && diceCount === 1 && (
                <div className="flex gap-2">
                  <button
                    onClick={() => setRollType('advantage')}
                    className={`flex-1 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg ${rollType === 'advantage' ? 'bg-[#3d5a40] text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}
                  >
                    Avantaj
                  </button>
                  <button
                    onClick={() => setRollType('normal')}
                    className={`flex-1 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg ${rollType === 'normal' ? 'bg-white/20 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}
                  >
                    Normal
                  </button>
                  <button
                    onClick={() => setRollType('disadvantage')}
                    className={`flex-1 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg ${rollType === 'disadvantage' ? 'bg-[#A0522D] text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}
                  >
                    Dezavantaj
                  </button>
                </div>
              )}

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={rollDice}
                className="w-full py-3 bg-white hover:bg-[#F2EDE4] text-[#5A5A40] rounded-2xl font-bold tracking-[2px] shadow-lg"
              >
                ZAR AT
              </motion.button>
            </div>

            {/* History */}
            <div className="flex-1 min-h-[150px] max-h-[300px] bg-[#3d5a40]/20 p-6 overflow-y-auto border-t border-white/10 scrollbar-thin scrollbar-thumb-white/20">
              <div className="flex items-center justify-between mb-4">
                 <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/60 flex items-center gap-1"><History className="w-3 h-3" /> Geçmiş Atışlar</h4>
                 {history.length > 0 && <button onClick={clearHistory} className="text-white/40 hover:text-white"><Eraser className="w-3 h-3" /></button>}
              </div>
              <div className="space-y-3">
                <AnimatePresence>
                  {history.map((record) => (
                    <motion.div
                      key={record.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="bg-white/5 rounded-xl p-3 flex justify-between items-center group cursor-default border border-white/5"
                    >
                      <div>
                        <div className="text-xs text-white/80 font-bold">
                          {record.expression} {record.type === 'advantage' ? '(Adv)' : record.type === 'disadvantage' ? '(Disadv)' : ''}
                        </div>
                        <div className="text-[10px] text-white/40">[{record.rolls.join(', ')}]</div>
                      </div>
                      <div className={`text-2xl font-black font-serif ${record.rolls.includes(20) && record.type === 'normal' && diceType === 20 ? 'text-[#D9CDBA]' : record.rolls.includes(1) && record.type === 'normal' && diceType === 20 ? 'text-[#A0522D]' : 'text-white'}`}>
                        {record.result}
                      </div>
                    </motion.div>
                  ))}
                  {history.length === 0 && <div className="text-center text-white/40 text-xs py-4 font-bold uppercase tracking-widest">Henüz zar atılmadı.</div>}
                </AnimatePresence>
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
