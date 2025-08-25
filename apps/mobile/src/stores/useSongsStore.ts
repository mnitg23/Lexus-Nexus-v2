import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Song, SplitRow, ContributorRole, SongLifecycleStage } from '../types/Song';
import { TOTAL_BIPS, BIPS_PER_PERCENT } from '../constants/wizard';

interface SongsStore {
  songs: Song[];
  activeSongId: string | null;
  
  // Actions
  createSong: (title: string, artists: string[]) => Song;
  updateSong: (songId: string, updates: Partial<Song>) => void;
  deleteSong: (songId: string) => void;
  setActiveSong: (songId: string | null) => void;
  
  // Lifecycle management
  transitionSongStage: (songId: string, newStage: SongLifecycleStage, notes?: string) => void;
  
  // Split-sheet management
  updateSplitSheet: (songId: string, contributors: { name: string; role: ContributorRole; pct: number }[], initiatorIndex?: number) => void;
  normalizeSplitSheet: (songId: string, initiatorIndex?: number) => void;
  
  // Selectors
  getSongById: (songId: string) => Song | undefined;
  getActiveSong: () => Song | undefined;
  getSongsByStage: (stage: SongLifecycleStage) => Song[];
}

/**
 * Hardened split normalization function that handles cases where 
 * contributor percentages exceed 100% through a fair "haircut" algorithm.
 * 
 * Algorithm:
 * 1. Floor each percentage to pctBips (0-10000), sum floors, compute leftover = TOTAL_BIPS - sumFloors
 * 2. If leftover > 0: add ALL leftover pctBips to the initiator row (existing behavior)
 * 3. If leftover === 0: done
 * 4. If leftover < 0: perform fair haircut loop to reduce deficit proportionally
 * 
 * @param contributors - Array of contributors with name, role, and percentage
 * @param initiatorIndex - Index of contributor who gets leftover pctBips (default: 0)
 * @returns Normalized split rows and initiator row ID
 */
const normalizeContributorSplits = (
  contributors: { name: string; role: ContributorRole; pct: number }[],
  initiatorIndex: number = 0
): { rows: SplitRow[]; initiatorRowId: string } => {
  if (contributors.length === 0) {
    throw new Error('Contributors array cannot be empty');
  }
  
  // Ensure initiatorIndex is valid
  const safeInitiatorIndex = Math.max(0, Math.min(initiatorIndex, contributors.length - 1));
  
  // Step 1: Convert percentages to pctBips (floor each)
  let rows: SplitRow[] = contributors.map((contributor, index) => ({
    id: `split-row-${Date.now()}-${index}`,
    name: contributor.name,
    role: contributor.role,
    pctBips: Math.floor(contributor.pct * BIPS_PER_PERCENT)
  }));
  
  // Step 2: Calculate leftover
  const sumFloors = rows.reduce((sum, row) => sum + row.pctBips, 0);
  const leftover = TOTAL_BIPS - sumFloors;
  const initiatorRowId = rows[safeInitiatorIndex].id;
  
  // Step 3: Handle different leftover scenarios
  if (leftover > 0) {
    // Surplus case: add all leftover pctBips to initiator
    rows[safeInitiatorIndex].pctBips += leftover;
  } else if (leftover === 0) {
    // Perfect case: no adjustment needed
    // Do nothing
  } else {
    // Deficit case (leftover < 0): implement fair haircut algorithm
    const deficit = -leftover; // Convert to positive deficit amount
    
    // Create working array with original indices for stable sorting
    const workingRows = rows.map((row, originalIndex) => ({
      ...row,
      originalIndex,
      floorBips: row.pctBips
    }));
    
    // Sort by floorBips DESC, then by original index ASC for stability
    workingRows.sort((a, b) => {
      if (a.floorBips !== b.floorBips) {
        return b.floorBips - a.floorBips; // DESC by pctBips
      }
      return a.originalIndex - b.originalIndex; // ASC by original index for stability
    });
    
    // Fair haircut loop: cycle through rows, decrementing 1 pctBip at a time
    let remainingDeficit = deficit;
    let cycleIndex = 0;
    
    while (remainingDeficit > 0) {
      const currentRow = workingRows[cycleIndex];
      
      // Only reduce if the row has pctBips to spare
      if (currentRow.pctBips > 0) {
        currentRow.pctBips -= 1;
        remainingDeficit -= 1;
      }
      
      // Move to next row in cycle
      cycleIndex = (cycleIndex + 1) % workingRows.length;
    }
    
    // Update the original rows array with adjusted pctBips
    workingRows.forEach(workingRow => {
      const originalRow = rows[workingRow.originalIndex];
      originalRow.pctBips = workingRow.pctBips;
    });
  }
  
  // Final assertion: verify total equals TOTAL_BIPS
  const finalSum = rows.reduce((sum, row) => sum + row.pctBips, 0);
  if (finalSum !== TOTAL_BIPS) {
    throw new Error(`Split normalization failed: final sum ${finalSum} !== ${TOTAL_BIPS}`);
  }
  
  return { rows, initiatorRowId };
};

export const useSongsStore = create<SongsStore>()(
  persist(
    (set, get) => ({
      songs: [],
      activeSongId: null,
      
      createSong: (title: string, artists: string[]) => {
        const song: Song = {
          id: `song-${Date.now()}-${Math.random().toString(36).substring(2)}`,
          title,
          artists,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          lifecycle: {
            stage: 'draft',
            stageHistory: [{
              stage: 'draft',
              timestamp: new Date().toISOString(),
              notes: 'Song created'
            }]
          },
          splitSheet: {
            rows: [],
            isNormalized: false
          },
          registration: {}
        };
        
        set(state => ({
          songs: [...state.songs, song]
        }));
        
        return song;
      },
      
      updateSong: (songId: string, updates: Partial<Song>) => {
        set(state => ({
          songs: state.songs.map(song => 
            song.id === songId 
              ? { ...song, ...updates, updatedAt: new Date().toISOString() }
              : song
          )
        }));
      },
      
      deleteSong: (songId: string) => {
        set(state => ({
          songs: state.songs.filter(song => song.id !== songId),
          activeSongId: state.activeSongId === songId ? null : state.activeSongId
        }));
      },
      
      setActiveSong: (songId: string | null) => {
        set({ activeSongId: songId });
      },
      
      transitionSongStage: (songId: string, newStage: SongLifecycleStage, notes?: string) => {
        set(state => ({
          songs: state.songs.map(song => {
            if (song.id !== songId) return song;
            
            const stageEntry = {
              stage: newStage,
              timestamp: new Date().toISOString(),
              notes
            };
            
            return {
              ...song,
              lifecycle: {
                stage: newStage,
                stageHistory: [...song.lifecycle.stageHistory, stageEntry]
              },
              updatedAt: new Date().toISOString()
            };
          })
        }));
      },
      
      updateSplitSheet: (
        songId: string, 
        contributors: { name: string; role: ContributorRole; pct: number }[], 
        initiatorIndex: number = 0
      ) => {
        const { rows, initiatorRowId } = normalizeContributorSplits(contributors, initiatorIndex);
        
        set(state => ({
          songs: state.songs.map(song => {
            if (song.id !== songId) return song;
            
            return {
              ...song,
              splitSheet: {
                rows,
                initiatorRowId,
                isNormalized: true,
                lastNormalizedAt: new Date().toISOString()
              },
              updatedAt: new Date().toISOString()
            };
          })
        }));
      },
      
      normalizeSplitSheet: (songId: string, initiatorIndex: number = 0) => {
        const song = get().songs.find(s => s.id === songId);
        if (!song || song.splitSheet.rows.length === 0) return;
        
        // Convert current pctBips back to percentages for normalization
        const contributors = song.splitSheet.rows.map(row => ({
          name: row.name,
          role: row.role,
          pct: row.pctBips / BIPS_PER_PERCENT
        }));
        
        get().updateSplitSheet(songId, contributors, initiatorIndex);
      },
      
      // Selectors
      getSongById: (songId: string) => {
        return get().songs.find(song => song.id === songId);
      },
      
      getActiveSong: () => {
        const { songs, activeSongId } = get();
        return activeSongId ? songs.find(song => song.id === activeSongId) : undefined;
      },
      
      getSongsByStage: (stage: SongLifecycleStage) => {
        return get().songs.filter(song => song.lifecycle.stage === stage);
      }
    }),
    {
      name: 'songs-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);