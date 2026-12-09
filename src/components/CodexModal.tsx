import React, { useMemo, useState } from 'react';
import { BookOpen, Eye, Magnet, Search, ShieldAlert, Sparkles, X } from 'lucide-react';
import { CODEX_ENTRIES } from '../game/progressionData';
import { CodexEntry } from '../game/progressionData';
import { soundEngine } from '../game/audio';

interface CodexModalProps {
  canPreviewBiome: boolean;
  onPreviewBiome: (biomeIndex: number) => void;
  onClose: () => void;
}

type CodexCategory = 'all' | CodexEntry['category'];

export const CodexModal: React.FC<CodexModalProps> = ({
  canPreviewBiome,
  onPreviewBiome,
  onClose,
}) => {
  const [category, setCategory] = useState<CodexCategory>('all');
  const [query, setQuery] = useState('');
  const [metallicOnly, setMetallicOnly] = useState<'all' | 'metallic' | 'nonmetallic'>('all');

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CODEX_ENTRIES.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (metallicOnly === 'metallic' && entry.isMetallic !== true) return false;
      if (metallicOnly === 'nonmetallic' && entry.isMetallic !== false) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.subtitle.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q) ||
        entry.tacticalTip.toLowerCase().includes(q)
      );
    });
  }, [category, query, metallicOnly]);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/85 p-4">
      <div className="w-full max-w-5xl max-h-[88vh] bg-slate-900 border border-slate-700 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-cyan-400 shrink-0" />
            <div>
              <h2 className="text-xl font-display font-bold text-white">
                Magnetic Field Codex
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Tactical specifications for all 10 biomes, robotic enemies, Giant Bosses, hazards, and power-ups
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUIClick();
              onClose();
            }}
            aria-label="Close Codex"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="px-6 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto">
            {(
              [
                { id: 'all', label: 'All Entries' },
                { id: 'biomes', label: '10 Biomes' },
                { id: 'enemies', label: 'Enemies & Bosses' },
                { id: 'obstacles', label: 'Obstacles' },
                { id: 'powerups', label: 'Power-Ups & Loot' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playUIClick();
                  setCategory(tab.id);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === tab.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <select
              value={metallicOnly}
              onChange={(e) =>
                setMetallicOnly(e.target.value as 'all' | 'metallic' | 'nonmetallic')
              }
              aria-label="Filter by magnetic response"
              className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
            >
              <option value="all">All Materials</option>
              <option value="metallic">Metallic (Magnetized)</option>
              <option value="nonmetallic">Non-Metallic (Immune)</option>
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search codex..."
                className="pl-8 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 w-44 sm:w-56"
              />
            </div>
          </div>
        </div>

        {/* Entries Grid */}
        <div className="flex-1 overflow-y-auto custom-scroll p-6">
          {filteredEntries.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              No codex entries match your current filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredEntries.map((entry) => {
                const isBiome = entry.id.startsWith('codex_biome_');
                const biomeIdx = isBiome
                  ? Number(entry.id.replace('codex_biome_', ''))
                  : -1;

                return (
                  <div
                    key={entry.id}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display font-bold text-white text-base">
                            {entry.title}
                          </h3>
                          <div className="text-xs text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                            <span className="text-cyan-300 font-medium">
                              {entry.subtitle}
                            </span>
                            {entry.isMetallic !== undefined && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span
                                  className={
                                    entry.isMetallic
                                      ? 'text-sky-400 font-semibold'
                                      : 'text-amber-400 font-semibold'
                                  }
                                >
                                  {entry.isMetallic
                                    ? 'Metallic (Affected by Magnet)'
                                    : 'Non-Metallic (Magnetic Immune)'}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        {isBiome && canPreviewBiome && biomeIdx >= 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playUIClick();
                              onPreviewBiome(biomeIdx);
                              onClose();
                            }}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-sky-600 border border-slate-700 hover:border-sky-400 text-xs font-semibold text-white flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Preview 3D</span>
                          </button>
                        )}
                      </div>

                      <p className="text-sm text-slate-300 mt-2.5 leading-relaxed">
                        {entry.description}
                      </p>

                      {(entry.massRating ||
                        entry.susceptibilityRating ||
                        entry.dangerLevel) && (
                        <div className="mt-3 grid grid-cols-3 gap-2 text-xs bg-slate-900 border border-slate-800/80 rounded-lg p-2.5">
                          {entry.massRating && (
                            <div>
                              <div className="text-slate-500 text-[10px]">Mass</div>
                              <div className="text-slate-200 font-mono-tabular font-semibold">
                                {entry.massRating}
                              </div>
                            </div>
                          )}
                          {entry.susceptibilityRating && (
                            <div>
                              <div className="text-slate-500 text-[10px]">
                                Susceptibility
                              </div>
                              <div className="text-cyan-300 font-mono-tabular font-semibold">
                                {entry.susceptibilityRating}
                              </div>
                            </div>
                          )}
                          {entry.dangerLevel && (
                            <div>
                              <div className="text-slate-500 text-[10px]">Threat</div>
                              <div className="text-red-300 font-semibold">
                                {entry.dangerLevel}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-800/80 flex items-start gap-2 text-xs text-slate-300">
                      {entry.category === 'enemies' ? (
                        <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      ) : entry.category === 'powerups' ? (
                        <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      ) : (
                        <Magnet className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                      )}
                      <span>{entry.tacticalTip}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
