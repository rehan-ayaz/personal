import React from 'react';
import { safeSiteUrl } from '../../shared/site-content.js';

export default function FormattedText({ value }) {
  const parts = value.split(/(\*\*[^*\n]+\*\*|_[^_\n]+_|\[[^\]\n]+\]\([^\s)]+\))/g);
  if (parts.length === 1) return value;
  return parts.map((part, index) => {
    if (index % 2 === 0) return part;
    if (part.startsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('_')) return <em key={index}>{part.slice(1, -1)}</em>;
    const [, label, href] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    return safeSiteUrl(href, 'link') ? <a key={index} href={href}>{label}</a> : part;
  });
}

