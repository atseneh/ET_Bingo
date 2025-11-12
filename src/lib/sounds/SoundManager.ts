// src/lib/sounds/SoundManager.ts
import { ALL_SOUNDS, getSoundPath } from './constants';
import { SoundSystemConfig, ISoundManager } from './types';

/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
export class SoundManager implements ISoundManager {
  protected db: IDBDatabase | null = null;
  protected config: SoundSystemConfig = {
    gender: 'male',
    volume: 0.8,
    enabled: true,
    speed:1
  };

  // These will be implemented in client version
  protected audioContext: AudioContext | null = null;
  protected activeSources: AudioBufferSourceNode[] = [];

  // --- PERMANENT CACHE CHECK ---
  private _lastPreloadedGender: string | null = null;

  public async initDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      console.log('Initializing IndexedDB for sounds...');
      
      // Add timeout to prevent hanging
      const timeout = setTimeout(() => {
        console.error('❌ IndexedDB initialization timed out after 10 seconds');
        reject('IndexedDB initialization timed out');
      }, 10000);
      
      // Try to open with version 6, but handle version conflicts gracefully
      const request = indexedDB.open('BingoSoundsDB', 6);

      request.onupgradeneeded = (event) => {
        console.log('IndexedDB upgrade needed, version:', (event.target as IDBOpenDBRequest).result.version);
        const db = (event.target as IDBOpenDBRequest).result;
        
        console.log('Current object stores:', Array.from(db.objectStoreNames));
        
        try {
          // Create sounds store if it doesn't exist
          if (!db.objectStoreNames.contains('sounds')) {
            console.log('Creating sounds store...');
            const store = db.createObjectStore('sounds', { keyPath: 'name' });
            store.createIndex('category', 'category', { unique: false });
          }
          
          // Create metadata store if it doesn't exist
          if (!db.objectStoreNames.contains('metadata')) {
            console.log('Creating metadata store...');
            db.createObjectStore('metadata', { keyPath: 'key' });
          }
          
          console.log('Final object stores:', Array.from(db.objectStoreNames));
        } catch (error) {
          console.error('❌ Error during database upgrade:', error);
          clearTimeout(timeout);
          reject(`Database upgrade failed: ${error}`);
        }
      };

      request.onsuccess = (event) => {
        try {
          const db = (event.target as IDBOpenDBRequest).result;
          console.log('IndexedDB initialized successfully, version:', db.version);
          console.log('Available object stores:', Array.from(db.objectStoreNames));
          this.db = db;
          clearTimeout(timeout);
          resolve();
        } catch (error) {
          console.error('❌ Error in onsuccess handler:', error);
          clearTimeout(timeout);
          reject(`Database success handler failed: ${error}`);
        }
      };

      request.onerror = (event) => {
        try {
          const error = (event.target as IDBOpenDBRequest).error;
          console.error('IndexedDB error:', error);
          console.error('Error details:', {
            name: error?.name,
            message: error?.message,
            code: (error as any)?.code
          });
          
          clearTimeout(timeout);
          
          // If it's a version error, try to delete and recreate the database
          if (error?.name === 'VersionError') {
            console.log('Version conflict detected, attempting to delete and recreate database...');
            this.deleteAndRecreateDatabase()
              .then(() => resolve())
              .catch((deleteError) => {
                console.error('Failed to recreate database:', deleteError);
                reject(`Failed to initialize sound database: ${error?.message || 'Unknown error'}`);
              });
          } else {
            reject(`Failed to initialize sound database: ${error?.message || 'Unknown error'}`);
          }
        } catch (handlerError) {
          console.error('❌ Error in onerror handler:', handlerError);
          clearTimeout(timeout);
          reject(`Database error handler failed: ${handlerError}`);
        }
      };

      request.onblocked = () => {
        console.warn('IndexedDB blocked - another tab may have the database open');
        // Don't reject here, just warn - the connection might still succeed
      };
    });
  }

  private async deleteAndRecreateDatabase(): Promise<void> {
    return new Promise((resolve, reject) => {
      console.log('Deleting existing database...');
      
      const deleteRequest = indexedDB.deleteDatabase('BingoSoundsDB');
      
      deleteRequest.onsuccess = () => {
        console.log('Database deleted successfully, recreating...');
        
        const createRequest = indexedDB.open('BingoSoundsDB', 6);
        
        createRequest.onupgradeneeded = (event) => {
          console.log('Creating new database structure...');
          const db = (event.target as IDBOpenDBRequest).result;
          
          // Create sounds store
          const soundsStore = db.createObjectStore('sounds', { keyPath: 'name' });
          soundsStore.createIndex('category', 'category', { unique: false });
          
          // Create metadata store
          db.createObjectStore('metadata', { keyPath: 'key' });
        };
        
        createRequest.onsuccess = (event) => {
          const db = (event.target as IDBOpenDBRequest).result;
          console.log('Database recreated successfully, version:', db.version);
          this.db = db;
          resolve();
        };
        
        createRequest.onerror = (event) => {
          const error = (event.target as IDBOpenDBRequest).error;
          console.error('Failed to recreate database:', error);
          reject(error);
        };
      };
      
      deleteRequest.onerror = (event) => {
        const error = (event.target as IDBOpenDBRequest).error;
        console.error('Failed to delete database:', error);
        reject(error);
      };
    });
  }

  private async ensureMetadataStore(): Promise<void> {
    if (!this.db) return;
    
    // Check if metadata store exists
    if (this.db.objectStoreNames.contains('metadata')) {
      console.log('✅ Metadata store already exists');
      return;
    }
    
    console.log('🔧 Creating missing metadata store...');
    
    // We need to close and reopen the database to add a new store
    this.db.close();
    
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('BingoSoundsDB', this.db!.version + 1);
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        console.log('Adding metadata store to existing database...');
        
        // Create metadata store
        if (!db.objectStoreNames.contains('metadata')) {
          db.createObjectStore('metadata', { keyPath: 'key' });
          console.log('✅ Metadata store created');
        }
      };
      
      request.onsuccess = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        console.log('Database reopened with metadata store, version:', db.version);
        this.db = db;
        resolve();
      };
      
      request.onerror = (event) => {
        const error = (event.target as IDBOpenDBRequest).error;
        console.error('Failed to add metadata store:', error);
        reject(error);
      };
    });
  }

  private async checkSoundsExist(gender: string): Promise<boolean> {
    if (!this.db) {
      console.log('❌ Database not available, cannot check cached sounds');
      return false;
    }
    
    try {
      console.log(`🔍 === CACHE CHECK START for gender '${gender}' ===`);
      
      // Check if metadata store exists
      if (!this.db.objectStoreNames.contains('metadata')) {
        console.log('❌ Metadata store missing, creating it...');
        try {
          await this.ensureMetadataStore();
        } catch (error) {
          console.warn('❌ Failed to create metadata store:', error);
          // Continue without metadata - just check sounds
        }
      }
      
      // First, check if we have enough sounds for this SPECIFIC gender (more reliable than metadata)
      console.log(`🔍 Counting sounds for gender '${gender}' in database...`);
      const soundCount = await new Promise<number>((resolve, reject) => {
        const transaction = this.db!.transaction(['sounds'], 'readonly');
        const store = transaction.objectStore('sounds');
        const request = store.openCursor();
        let count = 0;
        
        request.onsuccess = () => {
          const cursor = request.result;
          if (cursor) {
            // Only count sounds that match the requested gender
            if (cursor.value.gender === gender) {
              count++;
            }
            cursor.continue();
          } else {
            resolve(count);
          }
        };
        
        request.onerror = () => reject(request.error);
      });

      console.log(`🔍 Total sounds found for gender '${gender}': ${soundCount}`);

      // We need at least the effect sounds + number sounds for this gender
      const expectedCount = 4 + 75; // 4 effect sounds + 75 number sounds
      const hasEnoughSounds = soundCount >= expectedCount;
      
      console.log(`🔍 Expected count: ${expectedCount}, Has enough: ${hasEnoughSounds}`);
      
      if (hasEnoughSounds) {
        console.log(`✅ Cache check for gender '${gender}': ${soundCount}/${expectedCount} sounds found - CACHE HIT!`);
        
        // If we have enough sounds but no metadata, create the metadata now
        if (this.db.objectStoreNames.contains('metadata')) {
          console.log(`🔍 Checking metadata...`);
          const metadataResult = await new Promise<any>((resolve, reject) => {
            const transaction = this.db!.transaction(['metadata'], 'readonly');
            const store = transaction.objectStore('metadata');
            const request = store.get(`sounds_${gender}`);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
          });

          if (!metadataResult) {
            console.log(`📝 Creating missing metadata for gender '${gender}'...`);
            try {
              await this.markSoundsAsCached(gender);
              console.log(`✅ Metadata created for gender '${gender}'`);
            } catch (error) {
              console.warn('❌ Failed to create metadata:', error);
            }
          } else {
            console.log(`📋 Metadata already exists for gender '${gender}'`);
          }
        } else {
          console.log(`⚠️ Metadata store not available, skipping metadata check`);
        }
        
        console.log(`🔍 === CACHE CHECK END: CACHE HIT ===`);
        return true;
      }
      
      // Check metadata as a fallback (only if store exists)
      if (this.db.objectStoreNames.contains('metadata')) {
        console.log(`🔍 Checking metadata as fallback...`);
        const metadataResult = await new Promise<any>((resolve, reject) => {
          const transaction = this.db!.transaction(['metadata'], 'readonly');
          const store = transaction.objectStore('metadata');
          const request = store.get(`sounds_${gender}`);
          
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });

        if (metadataResult && metadataResult.timestamp) {
          console.log(`📋 Metadata found for gender '${gender}', timestamp: ${new Date(metadataResult.timestamp).toLocaleString()}`);
          console.log(`⚠️ Cache check for gender '${gender}': ${soundCount}/${expectedCount} sounds found - INCOMPLETE CACHE`);
          console.log(`🔍 === CACHE CHECK END: INCOMPLETE CACHE ===`);
          return false; // Metadata exists but not enough sounds
        }
      }
      
      console.log(`❌ No cache found for gender '${gender}' (${soundCount}/${expectedCount} sounds)`);
      console.log(`🔍 === CACHE CHECK END: NO CACHE ===`);
      return false;
    } catch (error) {
      console.warn('❌ Error checking cached sounds:', error);
      console.log(`🔍 === CACHE CHECK END: ERROR ===`);
      return false;
    }
  }

  private async markSoundsAsCached(gender: string): Promise<void> {
    if (!this.db) return;
    
    // Ensure metadata store exists
    if (!this.db.objectStoreNames.contains('metadata')) {
      console.log('🔧 Metadata store missing, creating it...');
      try {
        await this.ensureMetadataStore();
      } catch (error) {
        console.warn('❌ Failed to create metadata store:', error);
        return;
      }
    }
    
    try {
      await new Promise<void>((resolve, reject) => {
        const transaction = this.db!.transaction(['metadata'], 'readwrite');
        const store = transaction.objectStore('metadata');
        store.put({
          key: `sounds_${gender}`,
          timestamp: Date.now(),
          gender: gender
        });
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      });
      console.log(`✅ Successfully marked sounds as cached for gender '${gender}'`);
    } catch (error) {
      console.warn('❌ Error marking sounds as cached:', error);
    }
  }

  private async clearOldGenderSounds(oldGender: string): Promise<void> {
    if (!this.db || !oldGender) return;
    
    try {
      // Remove old gender sounds from the sounds store
      const transaction = this.db.transaction(['sounds'], 'readwrite');
      const store = transaction.objectStore('sounds');
      const request = store.openCursor();
      
      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor) {
          const sound = cursor.value;
          if (sound.gender === oldGender) {
            cursor.delete();
          }
          cursor.continue();
        }
      };
      
      // Remove old gender metadata
      const metadataTransaction = this.db!.transaction(['metadata'], 'readwrite');
      const metadataStore = metadataTransaction.objectStore('metadata');
      metadataStore.delete(`sounds_${oldGender}`);
      
      console.log(`Cleared cached sounds for gender '${oldGender}'`);
    } catch (error) {
      console.warn('Error clearing old gender sounds:', error);
    }
  }

  private async clearGenderSounds(gender: string): Promise<void> {
    if (!this.db || !gender) return;
    
    try {
      console.log(`🧹 Clearing sounds for gender '${gender}'...`);
      
      // Remove sounds for this gender from the sounds store
      const transaction = this.db.transaction(['sounds'], 'readwrite');
      const store = transaction.objectStore('sounds');
      const request = store.openCursor();
      
      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor) {
          const sound = cursor.value;
          if (sound.gender === gender) {
            cursor.delete();
          }
          cursor.continue();
        }
      };
      
      // Remove metadata for this gender
      const metadataTransaction = this.db!.transaction(['metadata'], 'readwrite');
      const metadataStore = metadataTransaction.objectStore('metadata');
      metadataStore.delete(`sounds_${gender}`);
      
      console.log(`✅ Cleared sounds and metadata for gender '${gender}'`);
    } catch (error) {
      console.warn('Error clearing gender sounds:', error);
    }
  }

  public async preloadSounds(): Promise<void> {
    const currentGender = this.config.gender;
    
    console.log(`🎯 === PRELOAD SOUNDS START ===`);
    console.log(`🎯 Current gender: ${currentGender}`);
    console.log(`🎯 Session preload flag: ${this._lastPreloadedGender}`);
    console.log(`🎯 Database available: ${!!this.db}`);
    
    // Check if sounds are already cached for this gender in this session (fast path)
    if (this._lastPreloadedGender === currentGender) {
      console.log(`✅ Sounds for gender '${currentGender}' already preloaded in this session, skipping preload`);
      console.log(`🎯 === PRELOAD SOUNDS END (SESSION HIT) ===`);
      return;
    }
    
    // Try to initialize database if not already done
    if (!this.db) {
      try {
        console.log(`🔧 Initializing database...`);
        await this.initDB();
        console.log(`✅ Database initialized successfully`);
      } catch (error) {
        console.warn('❌ Failed to initialize IndexedDB, falling back to session-only mode:', error);
        // Continue without database - sounds will be fetched each time but won't be cached
        this._lastPreloadedGender = currentGender;
        return;
      }
    }
    
    // Double-check database is available after initialization
    if (!this.db) {
      console.warn('❌ Database still not available after initialization attempt');
      this._lastPreloadedGender = currentGender;
      return;
    }

    // Check persistent cache
    try {
      console.log(`🔍 Checking persistent cache for gender '${currentGender}'...`);
      const cacheExists = await this.checkSoundsExist(currentGender);
      console.log(`🔍 Cache exists result: ${cacheExists}`);
      
      if (cacheExists) {
        this._lastPreloadedGender = currentGender;
        console.log(`✅ Sounds for gender '${currentGender}' already cached in IndexedDB, skipping preload`);
        console.log(`🎯 === PRELOAD SOUNDS END (CACHE HIT) ===`);
        return;
      }
    } catch (cacheError) {
      console.warn('❌ Cache check failed, proceeding with preload:', cacheError);
    }

    try {
      console.log(`🔄 Preloading sounds for gender '${currentGender}'...`);
      
      // Clear any existing sounds for this gender before preloading new ones
      if (this.db) {
        try {
          await this.clearGenderSounds(currentGender);
          console.log(`🧹 Cleared existing sounds for gender '${currentGender}'`);
        } catch (error) {
          console.warn('Failed to clear existing sounds:', error);
        }
      }
      
      for (const sound of ALL_SOUNDS) {
        const soundPath = getSoundPath(currentGender, sound.file);
        const arrayBuffer = await this.fetchSound(soundPath);
        
        // Only try to store in database if it's available
        if (this.db) {
          try {
            await new Promise<void>((resolve, reject) => {
              const transaction = this.db!.transaction(['sounds'], 'readwrite');
              const store = transaction.objectStore('sounds');
              store.put({
                name: sound.name,
                data: arrayBuffer,
                category: sound.category,
                gender: currentGender // Store gender info with each sound
              });
              transaction.oncomplete = () => resolve();
              transaction.onerror = () => reject(`Failed to store sound: ${sound.name}`);
            });
          } catch (dbError) {
            console.warn(`Failed to store sound ${sound.name} in database:`, dbError);
            // Continue without storing in database
          }
        }
      }
      
      // Mark sounds as cached for this gender (only if database is available)
      if (this.db) {
        try {
          await this.markSoundsAsCached(currentGender);
          console.log(`✅ Successfully marked sounds as cached for gender '${currentGender}'`);
        } catch (error) {
          console.warn('Failed to mark sounds as cached:', error);
        }
      }
      
      // Update session state
      this._lastPreloadedGender = currentGender;
      
      console.log(`✅ Successfully preloaded all sounds for gender '${currentGender}'`);
      console.log(`🎯 === PRELOAD SOUNDS END (PRELOADED) ===`);
    } catch (error) {
      console.error('❌ Error preloading sounds:', error);
      console.log(`🎯 === PRELOAD SOUNDS END (ERROR) ===`);
      throw error;
    }
  }

  private async fetchSound(url: string): Promise<ArrayBuffer> {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Failed to fetch sound: ${url}`);
    return response.arrayBuffer();
  }

  public async playSound(_soundName: string, _playbackRate = 1.0): Promise<void> {
    throw new Error('playSound must be implemented in client version');
  }

  public stopAllSounds(): void {
    throw new Error('stopAllSounds must be implemented in client version');
  }

  public updateConfig(config: Partial<SoundSystemConfig>): void {
    const oldGender = this.config.gender;
    this.config = { ...this.config, ...config };
    
    // If gender changed, we need to preload sounds for the new gender
    if (config.gender && config.gender !== oldGender) {
      this._lastPreloadedGender = null; // Reset to force preload for new gender
      this.clearOldGenderSounds(oldGender); // Clear old cached sounds
    }
  }

  public getConfig(): SoundSystemConfig {
    return { ...this.config };
  }

  // Call this on user logout to force reload for new user
  // Note: This only clears session state, persistent cache remains intact
  public clearPreloadFlag() {
    console.log('🔄 Clearing session preload flag (persistent cache remains intact)');
    this._lastPreloadedGender = null;
  }

  // Get cache status information for debugging
  public async getCacheStatus(): Promise<{
    currentGender: string;
    lastPreloadedGender: string | null;
    soundsCached: boolean;
    totalSounds: number;
    metadata: any;
    databaseVersion?: number;
    databaseAvailable: boolean;
  }> {
    if (!this.db) {
      return {
        currentGender: this.config.gender,
        lastPreloadedGender: this._lastPreloadedGender,
        soundsCached: false,
        totalSounds: 0,
        metadata: null,
        databaseAvailable: false
      };
    }

    try {
      const soundsCached = await this.checkSoundsExist(this.config.gender);
      const totalSounds = await new Promise<number>((resolve, reject) => {
        const transaction = this.db!.transaction(['sounds'], 'readonly');
        const store = transaction.objectStore('sounds');
        const request = store.openCursor();
        let count = 0;
        
        request.onsuccess = () => {
          const cursor = request.result;
          if (cursor) {
            // Only count sounds for the current gender
            if (cursor.value.gender === this.config.gender) {
              count++;
            }
            cursor.continue();
          } else {
            resolve(count);
          }
        };
        
        request.onerror = () => reject(request.error);
      });

      const metadata = await new Promise<any>((resolve, reject) => {
        const transaction = this.db!.transaction(['metadata'], 'readonly');
        const store = transaction.objectStore('metadata');
        const request = store.get(`sounds_${this.config.gender}`);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });

      return {
        currentGender: this.config.gender,
        lastPreloadedGender: this._lastPreloadedGender,
        soundsCached,
        totalSounds,
        metadata,
        databaseVersion: this.db.version,
        databaseAvailable: true
      };
    } catch (error) {
      console.warn('Error getting cache status:', error);
      return {
        currentGender: this.config.gender,
        lastPreloadedGender: this._lastPreloadedGender,
        soundsCached: false,
        totalSounds: 0,
        metadata: null,
        databaseAvailable: false
      };
    }
  }

  // Clear entire cache for testing/debugging purposes
  public async clearEntireCache(): Promise<void> {
    if (!this.db) return;
    
    try {
      // Clear sounds store
      const soundsTransaction = this.db.transaction(['sounds'], 'readwrite');
      const soundsStore = soundsTransaction.objectStore('sounds');
      await new Promise<void>((resolve, reject) => {
        const request = soundsStore.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
      
      // Clear metadata store
      const metadataTransaction = this.db.transaction(['metadata'], 'readwrite');
      const metadataStore = metadataTransaction.objectStore('metadata');
      await new Promise<void>((resolve, reject) => {
        const request = metadataStore.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
      
      // Reset session state
      this._lastPreloadedGender = null;
      
      console.log('🗑️ Entire sound cache cleared');
    } catch (error) {
      console.error('Error clearing entire cache:', error);
      throw error;
    }
  }

  // Force check cache status and provide detailed debugging
  public async debugCacheStatus(): Promise<void> {
    console.log('🔍 === SOUND CACHE DEBUG INFO ===');
    
    if (!this.db) {
      console.log('❌ Database not initialized');
      return;
    }
    
    try {
      // Check database version
      console.log(`📊 Database version: ${this.db.version}`);
      console.log(`📊 Database name: ${this.db.name}`);
      console.log(`📊 Object stores: ${Array.from(this.db.objectStoreNames)}`);
      
      // Check metadata for all genders
      const metadataTransaction = this.db.transaction(['metadata'], 'readonly');
      const metadataStore = metadataTransaction.objectStore('metadata');
      const metadataRequest = metadataStore.getAll();
      
      metadataRequest.onsuccess = () => {
        const allMetadata = metadataRequest.result;
        console.log(`📋 Total metadata entries: ${allMetadata.length}`);
        
        allMetadata.forEach((meta: any) => {
          console.log(`  - ${meta.key}: ${meta.gender} (cached: ${new Date(meta.timestamp).toLocaleString()})`);
        });
      };
      
      // Check sounds count for current gender
      const soundsTransaction = this.db.transaction(['sounds'], 'readonly');
      const soundsStore = soundsTransaction.objectStore('sounds');
      const soundsRequest = soundsStore.openCursor();
      let genderSoundCount = 0;
      
      soundsRequest.onsuccess = () => {
        const cursor = soundsRequest.result;
        if (cursor) {
          if (cursor.value.gender === this.config.gender) {
            genderSoundCount++;
          }
          cursor.continue();
        } else {
          console.log(`🎵 Total sounds for gender '${this.config.gender}': ${genderSoundCount}`);
        }
      };
      
      // Check current session state
      console.log(`🔄 Current session preload flag: ${this._lastPreloadedGender}`);
      console.log(`🎯 Current config gender: ${this.config.gender}`);
      
      // Test cache check for current gender
      const cacheExists = await this.checkSoundsExist(this.config.gender);
      console.log(`✅ Cache exists for current gender: ${cacheExists}`);
      
    } catch (error) {
      console.error('❌ Error during cache debug:', error);
    }
    
    console.log('🔍 === END DEBUG INFO ===');
  }
}