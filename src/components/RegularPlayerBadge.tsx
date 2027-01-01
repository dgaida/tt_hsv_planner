import React from 'react';
import { Star } from 'lucide-react';

/** Marks a player as regular player ("Stammspieler") next to the name. */
export default function RegularPlayerBadge() {
  return (
    <span role="img" aria-label="Stammspieler" title="Stammspieler" className="inline-flex shrink-0 text-teal-600">
      <Star className="h-3 w-3 fill-current" />
    </span>
  );
}
