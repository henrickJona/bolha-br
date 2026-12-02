'use client';

import { useEffect } from 'react';
import { mountBolha } from './bolha/mount';
import type { RealInfluencerInput, RealNewsInput, RealPollInput } from './bolha/data';

/* Static shell of the prototype (prototype/index.html): all dynamic content
   is injected by mountBolha() directly into the DOM, outside React, to keep
   the original behavior 1:1. */
export default function BolhaMapa({
  realInfluencers,
  realNews = [],
  realPolls = [],
}: {
  realInfluencers: RealInfluencerInput[];
  realNews?: RealNewsInput[];
  realPolls?: RealPollInput[];
}) {
  useEffect(() => {
    const cleanup = mountBolha(realInfluencers, realNews, realPolls);
    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <canvas id="cv" aria-label="Mapa de influencers brasileiros em camadas. Arraste para explorar e dê zoom para entrar." />
      <header className="top">
        <div className="path">
          <button className="back" id="back" aria-label="Voltar" hidden>←</button>
          <nav className="crumbs" id="crumbs" aria-label="Onde você está" />
          <button className="follow" id="follow" hidden />
        </div>
        <div className="meta">
          <div className="steps" id="steps">
            <i /><i /><i /><i /><i />
          </div>
          <div className="lvl">Nível: <b id="lvl">Nichos</b></div>
          <div className="cnt"><b id="cnt">0</b> perfis carregados</div>
          <button className="bell" id="feedback" aria-label="Sugerir influencer ou dar feedback">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
          </button>
          <button className="bell" id="bell" aria-label="Avisos">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
            <b id="bellN" />
          </button>
        </div>
      </header>
      <div className="hint" id="hint">Arraste para explorar · toque numa bolha para entrar · as que pulsam têm novidade</div>
      <div className="zoom">
        <button id="zi" aria-label="Aproximar">+</button>
        <button id="zo" aria-label="Afastar">−</button>
      </div>
      <aside className="card" id="card" aria-live="polite" />
      <aside className="feed off" id="feed" aria-label="O que está rolando">
        <div className="fh">
          <div>
            <h3 id="ftitle" />
            <p id="fscope" />
          </div>
          <button className="x" id="fx" aria-label="Fechar painel">×</button>
        </div>
        <nav className="tabs" id="tabs">
          <button data-t="news" className="on">Rolando</button>
          <button data-t="you">Para você</button>
          <button data-t="up">Em alta</button>
          <button data-t="bet">Palpites</button>
        </nav>
        <div className="list" id="flist" />
      </aside>
      <aside className="alerts off" id="alerts" aria-label="Avisos" />
      <div className="modal off" id="modal">
        <div className="sheet" id="sheet" />
      </div>
      <div className="toast" id="toast" />
      <button className="pill" id="pill" hidden>
        <i className="live" />
        <span id="pilltxt">Painel</span>
      </button>
    </>
  );
}
