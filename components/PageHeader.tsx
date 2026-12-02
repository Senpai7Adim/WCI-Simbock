import React from 'react';

interface PageHeaderProps {
  title: string;
  eyebrow?: string;
  scripture?: string;
  verse?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, eyebrow, scripture, verse }) => (
  <header className="page-hero">
    <div className="container mx-auto px-6 max-w-3xl text-center">
      {eyebrow && <span className="section-label mb-5">{eyebrow}</span>}
      <h1 className="font-serif text-4xl sm:text-5xl md:text-[3.35rem] font-bold text-stone-900 tracking-tight leading-[1.08]">
        {title}
      </h1>
      {(scripture || verse) && (
        <div className="mt-6 max-w-xl mx-auto">
          {scripture && (
            <p className="text-nobel-gold font-serif text-base font-semibold tracking-wide">{scripture}</p>
          )}
          {verse && (
            <p className="text-stone-500 italic text-sm sm:text-base mt-2 leading-relaxed">“{verse}”</p>
          )}
        </div>
      )}
    </div>
  </header>
);
