'use client';

import { useEffect } from 'react';

export default function FirebaseAnalytics() {
  useEffect(() => {
    void import('@/lib/firebase')
      .then((mod) => mod.initFirebaseAnalytics())
      .catch(() => undefined);
  }, []);

  return null;
}
