import React, { createContext, useContext, useState } from 'react';

const TopicContext = createContext();

export const topics = [
  'All',
  'Alltag',
  'Reisen',
  'Arbeit',
  'Gesundheit',
  'Bildung',
  'Technologie',
  'Einkaufen',
  'Essen',
  'Kultur',
  'Pruefung',
  'Sonstiges',
];

export function TopicProvider({ children }) {
  const [topic, setTopic] = useState('All');

  return <TopicContext.Provider value={{ topic, setTopic }}>{children}</TopicContext.Provider>;
}

export const useTopic = () => useContext(TopicContext);
