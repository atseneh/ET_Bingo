"use client";

import { useEffect } from 'react';

export default function HydrationFix() {
  useEffect(() => {
    // This effect runs only on the client side after hydration
    // It ensures that any browser extension attributes are properly handled
    
    const body = document.body;
    if (body) {
      // Remove common extension attributes that cause hydration mismatches
      const extensionAttributes = [
        'data-new-gr-c-s-check-loaded',
        'data-gr-ext-installed',
        'data-gramm',
        'data-gramm_editor',
        'data-gramm_id',
        'data-gramm_editor_gramm_id',
        'data-gramm_editor_plugin_gramm_id'
      ];
      
      extensionAttributes.forEach(attr => {
        if (body.hasAttribute(attr)) {
          body.removeAttribute(attr);
        }
      });
      
      // Add a class to indicate the component has hydrated
      // Use a small delay to ensure smooth transition
      setTimeout(() => {
        body.classList.add('hydrated');
      }, 50);
    }
  }, []);

  return null; // This component doesn't render anything
}
