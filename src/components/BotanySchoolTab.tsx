import {
  BookOpen,
  Bug,
  Droplets,
  GraduationCap,
  Scissors,
  ShieldAlert,
  Sparkles,
  Thermometer,
} from 'lucide-react'
import { memo, useState } from 'react'
import { SPECIES_PRESETS } from '../data/careGuides'
import {
  PESTS_AND_DISEASES,
  type PestCategory,
} from '../data/pestsAndDiseases'
import {
  CUTTING_METHOD_LABELS,
  IDEAL_PROPAGATION_CONDITIONS,
  OFTEN_FORGOTTEN_TIPS,
  getPropagationGuide,
} from '../data/propagationGuides'
import type { ArtworkKey } from '../types/models'
import { AMBIENT_TEMP_OPTIONS } from '../utils/seasonalWatering'

export type BotanySchoolTopic = 'boutures' | 'maladies' | 'arrosage'

const TOPICS: {
  key: BotanySchoolTopic
  label: string
  titleSuffix: string
  tooltip: string
}[] = [
  {
    key: 'boutures',
    label: 'Boutures',
    titleSuffix: 'Boutures',
    tooltip: 'Guide de bouturage par espèce, conditions idéales et 5 erreurs à éviter',
  },
  {
    key: 'maladies',
    label: 'Maladies & nuisibles',
    titleSuffix: 'Maladies & nuisibles',
    tooltip: 'Reconnaître et traiter naturellement les 8 maladies et parasites d’intérieur',
  },
  {
    key: 'arrosage',
    label: 'Arrosage & climat',
    titleSuffix: 'Arrosage & climat (Paris)',
    tooltip: 'Adapter l’arrosage aux saisons, radiateurs, canicules et eau calcaire à Paris',
  },
]

type PestFilter = 'all' | PestCategory

const PEST_FILTERS: { key: PestFilter; label: string }[] = [
  { key: 'all', label: 'Tous (8)' },
  { key: 'parasite', label: 'Parasites' },
  { key: 'maladie', label: 'Maladies' },
  { key: 'stress', label: 'Stress' },
]

export const BotanySchoolTab = memo(function BotanySchoolTab() {
  const [topic, setTopic] = useState<BotanySchoolTopic>('boutures')
  const [guideSpecies, setGuideSpecies] = useState<ArtworkKey>('pilea')
  const [pestFilter, setPestFilter] = useState<PestFilter>('all')

  const activeTopic = TOPICS.find((t) => t.key === topic) ?? TOPICS[0]
  const currentPropGuide = getPropagationGuide(guideSpecies)
  const filteredPests = PESTS_AND_DISEASES.filter(
    (item) => pestFilter === 'all' || item.category === pestFilter,
  )

  return (
    <section
      className="botany-school-shell"
      aria-labelledby="botany-school-heading"
    >
      <div className="botany-school-head">
        <div className="botany-school-title-row">
          <span className="cuttings-hero-icon" aria-hidden="true">
            <GraduationCap size={19} />
          </span>
          <div>
            <h2 id="botany-school-heading" className="cuttings-hero-title">
              École de Botanique — {activeTopic.titleSuffix}
            </h2>
            <p className="cuttings-hero-sub">
              Toutes les fiches pédagogiques regroupées par thème.
            </p>
          </div>
        </div>

        <div
          className="filter-row"
          role="tablist"
          aria-label="Sujets de l’École de Botanique"
        >
          {TOPICS.map((t) => {
            const active = t.key === topic
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                className={`filter-pill ${active ? 'active' : ''}`}
                title={t.tooltip}
                onClick={() => setTopic(t.key)}
              >
                {t.key === 'boutures' ? (
                  <Scissors size={13} aria-hidden="true" />
                ) : t.key === 'maladies' ? (
                  <Bug size={13} aria-hidden="true" />
                ) : (
                  <Droplets size={13} aria-hidden="true" />
                )}
                {t.label}
              </button>
            )
          })}
        </div>
      </div>

      {topic === 'boutures' ? (
        <div className="botany-school-stack">
          <section
            className="card cutting-guide-card"
            aria-labelledby="school-cutting-species-heading"
          >
            <div className="cutting-guide-head">
              <div>
                <h3
                  id="school-cutting-species-heading"
                  className="cutting-guide-title"
                >
                  Comment bien bouturer selon l’espèce
                </h3>
                <p className="cutting-guide-sub">
                  Sélectionnez une espèce pour voir où couper, la meilleure méthode
                  et le temps d’enracinement.
                </p>
              </div>
              <select
                className="select cutting-guide-select"
                aria-label="Choisir une espèce pour le guide de bouturage"
                value={guideSpecies}
                onChange={(e) => setGuideSpecies(e.target.value as ArtworkKey)}
              >
                {SPECIES_PRESETS.filter((p) => p.key !== 'generic').map(
                  (preset) => (
                    <option key={preset.key} value={preset.key}>
                      {preset.label}
                    </option>
                  ),
                )}
              </select>
            </div>

            <div className="cutting-guide-metrics">
              <span className="chip chip-green">
                Méthode : {CUTTING_METHOD_LABELS[currentPropGuide.bestMethod].label}
              </span>
              <span className="chip">
                Saison : {currentPropGuide.bestSeason}
              </span>
              <span className="chip">
                Racines : {currentPropGuide.rootingDuration}
              </span>
              <span className="chip">
                Température : {currentPropGuide.idealTemp}
              </span>
            </div>

            <p className="cutting-guide-where">
              <strong>Où et comment couper :</strong>{' '}
              {currentPropGuide.whereToCut}
            </p>
            <p className="cutting-guide-tip">
              <Sparkles size={14} aria-hidden="true" />
              <span>{currentPropGuide.keyTip}</span>
            </p>
          </section>

          <section
            className="card cutting-conditions-card"
            aria-labelledby="school-conditions-heading"
          >
            <h3 id="school-conditions-heading" className="cutting-guide-title">
              Conditions idéales de bouturage
            </h3>
            <div className="cutting-conditions-grid">
              {IDEAL_PROPAGATION_CONDITIONS.map((cond) => (
                <div key={cond.title} className="cutting-condition-box">
                  <strong>{cond.title}</strong>
                  <p>{cond.detail}</p>
                </div>
              ))}
            </div>
          </section>

          <section
            className="card cutting-forgotten-card"
            aria-labelledby="school-forgotten-heading"
          >
            <h3 id="school-forgotten-heading" className="cutting-guide-title">
              Les 5 points qu’on oublie souvent
            </h3>
            <ul className="cutting-forgotten-list">
              {OFTEN_FORGOTTEN_TIPS.map((tip) => (
                <li key={tip.title}>
                  <strong>{tip.title} :</strong> {tip.detail}
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : topic === 'maladies' ? (
        <section
          className="card pests-library-card"
          aria-labelledby="school-pests-heading"
        >
          <div className="pests-library-head">
            <div>
              <h3 id="school-pests-heading" className="pests-library-title">
                <Bug size={17} aria-hidden="true" />
                Les 8 maladies &amp; nuisibles d’intérieur (protocoles naturels)
              </h3>
              <p className="pests-library-sub">
                Reconnaître les signes, évaluer la contagion et traiter sans
                chimie agressive.
              </p>
            </div>
            <div
              className="filter-pills pests-filter-pills"
              role="group"
              aria-label="Filtrer maladies et nuisibles"
            >
              {PEST_FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  className={`filter-pill ${pestFilter === f.key ? 'active' : ''}`}
                  aria-pressed={pestFilter === f.key}
                  title={`Filtrer par : ${f.label}`}
                  onClick={() => setPestFilter(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pests-grid">
            {filteredPests.map((item) => (
              <article key={item.id} className="pest-card">
                <div className="pest-card-head">
                  <h4 className="pest-card-title">{item.name}</h4>
                  <div className="meta-row" style={{ marginTop: 0 }}>
                    <span
                      className={`chip ${
                        item.contagion === 'Élevée'
                          ? 'chip-due'
                          : item.contagion === 'Modérée'
                            ? 'chip-teal'
                            : 'chip-green'
                      }`}
                    >
                      <ShieldAlert size={11} aria-hidden="true" />
                      Contagion : {item.contagion}
                    </span>
                  </div>
                </div>

                <p className="pest-card-signs">
                  <strong>Signes :</strong> {item.signs}
                </p>

                <ol className="pest-protocol-list">
                  {item.naturalProtocol.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>

                <p className="pest-repeat-line">
                  <strong>Rythme :</strong> {item.repeatSchedule}
                </p>
              </article>
            ))}
          </div>
        </section>
      ) : (
        <div className="botany-school-stack">
          <section
            className="card cutting-conditions-card"
            aria-labelledby="school-paris-seasons-heading"
          >
            <h3
              id="school-paris-seasons-heading"
              className="cutting-guide-title"
            >
              <Thermometer size={16} aria-hidden="true" /> Adapter l’arrosage aux
              4 saisons à Paris
            </h3>
            <div className="cutting-conditions-grid">
              <div className="cutting-condition-box">
                <div className="cutting-condition-title">Hiver (Nov. – Fév.)</div>
                <div className="cutting-condition-val">Espacer +30 à +65 %</div>
                <p className="cutting-condition-detail">
                  Jours courts (8–9 h) et radiateurs : la surface sèche vite mais
                  le fond reste humide. Enfoncez toujours le doigt sur 3–4 cm.
                </p>
              </div>
              <div className="cutting-condition-box">
                <div className="cutting-condition-title">
                  Printemps (Mars – Mai)
                </div>
                <div className="cutting-condition-val">Rythme de référence</div>
                <p className="cutting-condition-detail">
                  Lumière en hausse, nouvelles feuilles : retour au rythme normal
                  et reprise progressive de l’engrais.
                </p>
              </div>
              <div className="cutting-condition-box">
                <div className="cutting-condition-title">Été (Juin – Août)</div>
                <div className="cutting-condition-val">Rapprocher -20 %</div>
                <p className="cutting-condition-detail">
                  Journées longues et pics chauds : arrosez tôt le matin ou le
                  soir et surveillez les plantes près des fenêtres plein sud.
                </p>
              </div>
              <div className="cutting-condition-box">
                <div className="cutting-condition-title">
                  Automne (Sept. – Oct.)
                </div>
                <div className="cutting-condition-val">Transition douce</div>
                <p className="cutting-condition-detail">
                  Lumière qui diminue : espacez progressivement les contrôles et
                  mettez l’engrais en pause.
                </p>
              </div>
            </div>
          </section>

          <section
            className="card cutting-forgotten-card"
            aria-labelledby="school-paris-tips-heading"
          >
            <h3 id="school-paris-tips-heading" className="cutting-guide-title">
              <BookOpen size={16} aria-hidden="true" /> Températures d’appartement
              &amp; eau calcaire parisienne
            </h3>
            <ul className="cutting-forgotten-list">
              {AMBIENT_TEMP_OPTIONS.map((opt) => (
                <li key={opt.key}>
                  <strong>
                    {opt.label} ({opt.tempRange}) :
                  </strong>{' '}
                  {opt.hint}.
                </li>
              ))}
              <li>
                <strong>Eau du robinet à Paris (calcaire) :</strong> les
                Calathea, Maranta, Fougères, Dracaena et Orchidées préfèrent une
                eau filtrée (carafe), de pluie ou reposée 24 h à température
                ambiante.
              </li>
            </ul>
          </section>
        </div>
      )}
    </section>
  )
})
