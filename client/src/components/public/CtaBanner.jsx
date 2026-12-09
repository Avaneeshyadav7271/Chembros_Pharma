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
  const headline = getLocalizedValue(cta, currentLang, 'headline', 'Have a Complex Synthesis Requirement?');
  const description = getLocalizedValue(
    cta,
    currentLang,
    'description',
    'Connect with our scientific team to discuss your next research project.'
  );
  const buttonLabel = getLocalizedValue(cta, currentLang, 'buttonLabel', 'Request a Quote');

  return (
    <section className="bg-[#183153] py-14 text-white">
      <div className="container-corporate flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">{headline}</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-200 sm:text-base">{description}</p>
        </div>
        <Link
          to={buildPath('/request-quote')}
          className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded bg-white px-6 py-3 text-sm font-semibold text-[#142B3B] transition-colors hover:bg-[#F5F7F9] md:w-auto"
        >
          <span>{buttonLabel}</span>
          <ArrowRight className="h-4 w-4 text-[#25A69A]" />
        </Link>
      </div>
    </section>
  );
};

export default CtaBanner;
