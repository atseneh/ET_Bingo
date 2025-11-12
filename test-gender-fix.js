// Test script to verify the gender-specific sound counting fix
// Copy and paste this into your browser console after refreshing

console.log('🧪 === TESTING GENDER-SPECIFIC SOUND COUNTING ===');

// Wait for sound manager to be available
setTimeout(async () => {
  try {
    if (!window.soundManager) {
      console.log('❌ Sound manager not found');
      return;
    }

    console.log('✅ Sound manager found');
    
    // Test 1: Check current gender and database status
    console.log('\n🔍 === TEST 1: CURRENT STATUS ===');
    console.log('Current gender:', window.soundManager.config.gender);
    console.log('Database available:', !!window.soundManager.db);
    
    if (window.soundManager.db) {
      console.log('Database version:', window.soundManager.db.version);
      console.log('Object stores:', Array.from(window.soundManager.db.objectStoreNames));
    }
    
    // Test 2: Check sounds count for current gender
    console.log('\n🧪 === TEST 2: GENDER-SPECIFIC COUNT ===');
    try {
      const status = await window.soundManager.getCacheStatus();
      console.log('Cache Status:', status);
      console.log(`Sounds for gender '${status.currentGender}': ${status.totalSounds}/79`);
    } catch (error) {
      console.log('Cache status error:', error.message);
    }
    
    // Test 3: Force cache check for both genders
    console.log('\n🧪 === TEST 3: CACHE CHECK FOR BOTH GENDERS ===');
    
    console.log('Checking male cache...');
    try {
      const maleCache = await window.soundManager.checkSoundsExist('male');
      console.log('Male cache exists:', maleCache);
    } catch (error) {
      console.log('Male cache check error:', error.message);
    }
    
    console.log('Checking female cache...');
    try {
      const femaleCache = await window.soundManager.checkSoundsExist('female');
      console.log('Female cache exists:', femaleCache);
    } catch (error) {
      console.log('Female cache check error:', error.message);
    }
    
    // Test 4: Debug cache status
    console.log('\n🔍 === TEST 4: DEBUG CACHE STATUS ===');
    try {
      await window.soundManager.debugCacheStatus();
    } catch (error) {
      console.log('Debug error:', error.message);
    }
    
    console.log('\n🧪 === TEST COMPLETE ===');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}, 3000);

// Manual test commands
console.log('\n🔧 Manual test commands:');
console.log('window.soundManager.config.gender');
console.log('window.soundManager.checkSoundsExist("male").then(console.log).catch(console.error)');
console.log('window.soundManager.checkSoundsExist("female").then(console.log).catch(console.error)');
console.log('window.soundManager.getCacheStatus().then(console.log).catch(console.error)');
console.log('window.soundManager.debugCacheStatus()');
