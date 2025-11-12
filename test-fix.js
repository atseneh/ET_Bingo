// Test script to verify the metadata store fix
// Copy and paste this into your browser console after refreshing

console.log('🧪 === TESTING METADATA STORE FIX ===');

// Wait for sound manager to be available
setTimeout(async () => {
  try {
    if (!window.soundManager) {
      console.log('❌ Sound manager not found');
      return;
    }

    console.log('✅ Sound manager found');
    
    // Test 1: Check if metadata store exists
    console.log('\n🔍 === TEST 1: METADATA STORE CHECK ===');
    if (window.soundManager.db) {
      const stores = Array.from(window.soundManager.db.objectStoreNames);
      console.log('Object stores:', stores);
      console.log('Has metadata store:', stores.includes('metadata'));
      console.log('Has sounds store:', stores.includes('sounds'));
    }
    
    // Test 2: Force cache check
    console.log('\n🧪 === TEST 2: FORCE CACHE CHECK ===');
    const cacheExists = await window.soundManager.checkSoundsExist('male');
    console.log('Cache exists result:', cacheExists);
    
    // Test 3: Check cache status
    console.log('\n📊 === TEST 3: CACHE STATUS ===');
    const status = await window.soundManager.getCacheStatus();
    console.log('Cache Status:', status);
    
    console.log('\n🧪 === TEST COMPLETE ===');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}, 2000);

// Manual test commands
console.log('\n🔧 Manual test commands:');
console.log('window.soundManager.checkSoundsExist("male").then(console.log)');
console.log('window.soundManager.getCacheStatus().then(console.log)');
console.log('Array.from(window.soundManager.db?.objectStoreNames || [])');
