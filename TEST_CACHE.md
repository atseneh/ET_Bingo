# 🧪 Sound Cache Test Guide

## 🚀 **Quick Test Steps**

### **Step 1: Open Browser Console**
1. Press `F12` to open Developer Tools
2. Go to the `Console` tab
3. Make sure you're on the Bingo game page

### **Step 2: Test Cache Status**
Copy and paste this into the console:

```javascript
// Get sound manager instance
const soundManager = window.soundManager || 
  document.querySelector('[data-sound-manager]')?.soundManager ||
  // Try to find it in React context
  document.querySelector('[data-testid="sound-manager"]')?.soundManager;

// Check if we found it
if (!soundManager) {
  console.log('❌ Sound manager not found. Try refreshing the page.');
} else {
  console.log('✅ Sound manager found!');
  
  // Check cache status
  soundManager.getCacheStatus().then(status => {
    console.log('📊 Cache Status:', status);
  });
  
  // Debug cache details
  soundManager.debugCacheStatus();
}
```

### **Step 3: Expected Console Output**

**If cache is working (first time):**
```
🎵 Client SoundManager: Starting preloadSounds...
Initializing IndexedDB for sounds...
IndexedDB initialized successfully, version: 6
🔍 Checking persistent cache for gender 'male'...
❌ No cache found for gender 'male' (0/79 sounds)
🔄 Preloading sounds for gender 'male'...
✅ Successfully preloaded all sounds for gender 'male'
```

**If cache is working (subsequent times):**
```
🎵 Client SoundManager: Starting preloadSounds...
🔍 Checking persistent cache for gender 'male'...
✅ Cache check for gender 'male': 79/79 sounds found - CACHE HIT!
✅ Sounds for gender 'male' already cached in IndexedDB, skipping preload
```

## 🔍 **Debug Commands**

### **Check Cache Status**
```javascript
soundManager?.getCacheStatus().then(console.log);
```

### **Detailed Debug Info**
```javascript
soundManager?.debugCacheStatus();
```

### **Force Cache Check**
```javascript
// This will check cache without preloading
soundManager?.checkSoundsExist('male').then(exists => {
  console.log('Cache exists for male:', exists);
});
```

### **Clear Cache (for testing)**
```javascript
// Clear entire cache to test fresh loading
soundManager?.clearEntireCache().then(() => {
  console.log('Cache cleared! Refresh page to test.');
});
```

## 🎯 **What to Look For**

### **✅ Good Signs:**
- `✅ Cache check for gender 'male': 79/79 sounds found - CACHE HIT!`
- `✅ Sounds already cached in IndexedDB, skipping preload`
- No network requests for audio files after first load

### **❌ Problem Signs:**
- `❌ No cache found for gender 'male'`
- `🔄 Preloading sounds for gender 'male'` (on every visit)
- Network requests for audio files on every visit

## 🧪 **Test Scenarios**

### **Test 1: First Visit**
1. Clear browser cache/cookies
2. Visit the page
3. Should see "Preloading sounds for gender 'male'..."

### **Test 2: Refresh Page**
1. Refresh the page (F5)
2. Should see "Sounds already cached, skipping preload"

### **Test 3: Logout/Login**
1. Logout
2. Login again
3. Should see "Sounds already cached, skipping preload"

### **Test 4: Close Browser & Reopen**
1. Close browser completely
2. Reopen and visit the page
3. Should see "Sounds already cached, skipping preload"

## 🚨 **If Still Not Working**

### **Check These:**
1. **Console Errors:** Any red error messages?
2. **IndexedDB Support:** Does your browser support IndexedDB?
3. **Database Creation:** Do you see "IndexedDB initialized successfully"?
4. **Sound Count:** Does debug show 79 sounds?

### **Common Issues:**
- **Private/Incognito Mode:** IndexedDB may not persist
- **Browser Extensions:** Some extensions block IndexedDB
- **Storage Permissions:** Browser may have blocked storage
- **Database Corruption:** Try clearing cache and retesting

## 📞 **Get Help**

If still not working, run this and share the output:

```javascript
// Full diagnostic
console.log('=== SOUND CACHE DIAGNOSTIC ===');
soundManager?.debugCacheStatus();
soundManager?.getCacheStatus().then(status => {
  console.log('Final Status:', status);
});
console.log('=== END DIAGNOSTIC ===');
```

## 🎯 **Expected Results**

After the fix:
- **First Load:** Downloads and caches sounds
- **All Subsequent Loads:** Instant from cache
- **Logout/Login:** Instant from cache
- **Browser Restart:** Instant from cache

The key is seeing "CACHE HIT!" messages instead of "Preloading sounds..." on repeat visits.
