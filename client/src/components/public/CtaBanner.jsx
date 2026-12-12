import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { useLocalizedPath } from '../../hooks/useLocalizedPath.js';
import { getLocalizedValue } from '../../utils/formatters.js';

const CtaBanner = () => {
  const { content } = useSite();
  const { currentLang, buildPath } = useLocalizedPath();

  const cta = content?.cta?.translations;
  const headline = getLocalizedValue(cta, currentLang, 'headline', 'Have a molecule in mind?');
  const description = getLocalizedValue(
    cta,
    currentLang,
    'description',
    'Tell us about the structure, quantity and timeline. A chemist will review it and reply with questions or a proposal.'
  );
  const buttonLabel = getLocalizedValue(cta, currentLang, 'buttonLabel', 'Request a Quote');

  return (
    <section className="bg-[#1F2430] py-14 text-white">
      <div className="container-corporate flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">{headline}</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#D0D5DD] sm:text-base">{description}</p>
        </div>
        <Link
          to={buildPath('/request-quote')}
          className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded bg-[#D7262E] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B81E25] md:w-auto"
        >
          <span>{buttonLabel}</span>
          <ArrowRight className="h-4 w-4 text-white" />
        </Link>
      </div>
    </section>
  );
};

export default CtaBanner;
