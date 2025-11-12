// Test script for sound cache debugging
// Copy and paste this into your browser console

console.log('🧪 === SOUND CACHE TEST START ===');

// Wait a moment for the sound manager to be available
setTimeout(async () => {
  try {
    // Check if sound manager is available
    if (!window.soundManager) {
      console.log('❌ Sound manager not found on window.soundManager');
      console.log('🔍 Available window properties:', Object.keys(window).filter(key => key.includes('sound')));
      return;
    }

    console.log('✅ Sound manager found!');
    console.log('🔍 Sound manager methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(window.soundManager)));

    // Test 1: Get cache status
    console.log('\n📊 === TEST 1: CACHE STATUS ===');
    const status = await window.soundManager.getCacheStatus();
    console.log('Cache Status:', status);

    // Test 2: Debug cache details
    console.log('\n🔍 === TEST 2: DEBUG CACHE ===');
    await window.soundManager.debugCacheStatus();

    // Test 3: Force cache check
    console.log('\n🧪 === TEST 3: FORCE CACHE CHECK ===');
    const cacheExists = await window.soundManager.checkSoundsExist('male');
    console.log('Cache exists for male:', cacheExists);

    // Test 4: Check if we can access the database directly
    console.log('\n🗄️ === TEST 4: DATABASE ACCESS ===');
    if (window.soundManager.db) {
      console.log('Database version:', window.soundManager.db.version);
      console.log('Database name:', window.soundManager.db.name);
      console.log('Object stores:', Array.from(window.soundManager.db.objectStoreNames));
    } else {
      console.log('❌ Database not available');
    }

    // Test 5: Check session state
    console.log('\n🔄 === TEST 5: SESSION STATE ===');
    console.log('Last preloaded gender:', window.soundManager._lastPreloadedGender);
    console.log('Current config gender:', window.soundManager.config?.gender);

    console.log('\n🧪 === SOUND CACHE TEST END ===');

  } catch (error) {
    console.error('❌ Test failed:', error);
    console.log('🧪 === SOUND CACHE TEST END (ERROR) ===');
  }
}, 2000); // Wait 2 seconds for initialization

// Alternative: Manual test commands
console.log('\n🔧 Manual test commands available:');
console.log('window.soundManager.getCacheStatus().then(console.log)');
console.log('window.soundManager.debugCacheStatus()');
console.log('window.soundManager.checkSoundsExist("male").then(console.log)');
