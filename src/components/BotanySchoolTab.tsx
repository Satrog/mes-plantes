import {
  BookOpen,
  Bug,
  Droplets,
  FlaskConical,
  GraduationCap,
  Layers,
  Scissors,
  ShieldAlert,
  Sparkles,
  Sun,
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

export type BotanySchoolTopic =
  | 'boutures'
  | 'maladies'
  | 'arrosage'
  | 'lumiere'
  | 'rempotage'
  | 'engrais'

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
  {
    key: 'lumiere',
    label: 'Lumière & fenêtres',
    titleSuffix: 'Lumière & fenêtres',
    tooltip: 'Orientations (Nord/Est/Sud/Ouest), distance à la vitre et lampes LED',
  },
  {
    key: 'rempotage',
    label: 'Substrat & rempotage',
    titleSuffix: 'Substrat & rempotage',
    tooltip: 'Recettes de mélanges drainants, terre cuite vs plastique et bon moment',
  },
  {
    key: 'engrais',
    label: 'Engrais & croissance',
    titleSuffix: 'Engrais & croissance',
    tooltip: 'Comprendre NPK, fréquence printemps–été et dosage sans brûler les racines',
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
                ) : t.key === 'arrosage' ? (
                  <Droplets size={13} aria-hidden="true" />
                ) : t.key === 'lumiere' ? (
                  <Sun size={13} aria-hidden="true" />
                ) : t.key === 'rempotage' ? (
                  <Layers size={13} aria-hidden="true" />
                ) : (
                  <FlaskConical size={13} aria-hidden="true" />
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
      ) : topic === 'arrosage' ? (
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
      ) : topic === 'lumiere' ? (
        <div className="botany-school-stack">
          <section
            className="card cutting-conditions-card"
            aria-labelledby="school-light-orientations-heading"
          >
            <h3
              id="school-light-orientations-heading"
              className="cutting-guide-title"
            >
              <Sun size={16} aria-hidden="true" /> Lire les 4 orientations de
              fenêtre
            </h3>
            <div className="cutting-conditions-grid">
              <div className="cutting-condition-box">
                <div className="cutting-condition-title">Plein Sud</div>
                <div className="cutting-condition-val">Soleil direct fort</div>
                <p className="cutting-condition-detail">
                  Idéal pour cactus, succulentes, Strelitzia et Ficus. Reculez
                  les tropicales de 1,5 à 2 m ou filtrez avec un voilage en été.
                </p>
              </div>
              <div className="cutting-condition-box">
                <div className="cutting-condition-title">Est (matin)</div>
                <div className="cutting-condition-val">Soleil doux idéal</div>
                <p className="cutting-condition-detail">
                  La meilleure exposition polyvalente : soleil doux non brûlant
                  le matin, parfait pour Monstera, Pilea, Oxalis et Pothos.
                </p>
              </div>
              <div className="cutting-condition-box">
                <div className="cutting-condition-title">Ouest (après-midi)</div>
                <div className="cutting-condition-val">Chaud en été</div>
                <p className="cutting-condition-detail">
                  Lumière généreuse mais rayons rasants chauds de 15 h à 18 h en
                  juillet–août : protégez Calathea, Maranta et fougères.
                </p>
              </div>
              <div className="cutting-condition-box">
                <div className="cutting-condition-title">Nord / Cour</div>
                <div className="cutting-condition-val">Lumière douce</div>
                <p className="cutting-condition-detail">
                  Placez les plantes à moins d’1 m de la vitre : ZZ, Sansevière,
                  Pothos vert, Aspidistra et Fougère nid d’oiseau s’y adaptent.
                </p>
              </div>
            </div>
          </section>

          <section
            className="card cutting-forgotten-card"
            aria-labelledby="school-light-rules-heading"
          >
            <h3 id="school-light-rules-heading" className="cutting-guide-title">
              <Sparkles size={16} aria-hidden="true" /> Règles clés &amp; lampes
              de croissance LED
            </h3>
            <ul className="cutting-forgotten-list">
              <li>
                <strong>Règle de la distance :</strong> reculer une plante d’1 m
                de la fenêtre divise déjà la lumière reçue par 2 à 4.
              </li>
              <li>
                <strong>Manque de lumière :</strong> tiges qui s’allongent
                (étiolement), nouvelles feuilles plus petites, perte des
                panachures blanches ou jaunes.
              </li>
              <li>
                <strong>Lampe LED horticole :</strong> placez l’ampoule spectre
                complet (4 000–6 500 K) à 20–40 cm du feuillage pendant 8 à 12 h
                par jour sur programmateur.
              </li>
              <li>
                <strong>Tourner le pot :</strong> un quart de tour tous les 15
                jours garde un port droit et équilibré.
              </li>
            </ul>
          </section>
        </div>
      ) : topic === 'rempotage' ? (
        <div className="botany-school-stack">
          <section
            className="card cutting-conditions-card"
            aria-labelledby="school-soil-recipes-heading"
          >
            <h3
              id="school-soil-recipes-heading"
              className="cutting-guide-title"
            >
              <Layers size={16} aria-hidden="true" /> 4 recettes de substrats
              maison
            </h3>
            <div className="cutting-conditions-grid">
              <div className="cutting-condition-box">
                <div className="cutting-condition-title">
                  Tropicales aérées (Aracées)
                </div>
                <div className="cutting-condition-val">
                  Monstera, Philodendron, Pothos, Alocasia
                </div>
                <p className="cutting-condition-detail">
                  60 % terreau plantes vertes + 20 % perlite + 20 % écorces de
                  pin fines. Les racines respirent et ne pourrissent pas.
                </p>
              </div>
              <div className="cutting-condition-box">
                <div className="cutting-condition-title">
                  Arides &amp; succulentes
                </div>
                <div className="cutting-condition-val">
                  Cactus, Sansevière, ZZ, Crassula, Aloès
                </div>
                <p className="cutting-condition-detail">
                  50 % terreau léger + 50 % minéral (pouzzolane, perlite ou
                  sable grossier). Séchage rapide garanti.
                </p>
              </div>
              <div className="cutting-condition-box">
                <div className="cutting-condition-title">
                  Humidité constante
                </div>
                <div className="cutting-condition-val">
                  Fougères, Calathea, Maranta, Asparagus
                </div>
                <p className="cutting-condition-detail">
                  70 % terreau riche en humus + 20 % fibre de coco + 10 %
                  perlite pour retenir la fraîcheur sans asphyxier.
                </p>
              </div>
              <div className="cutting-condition-box">
                <div className="cutting-condition-title">Épiphytes</div>
                <div className="cutting-condition-val">Orchidées Phalaenopsis</div>
                <p className="cutting-condition-detail">
                  100 % écorces de pin calibrées (éventuellement un peu de
                  sphaigne) dans un pot transparent percé.
                </p>
              </div>
            </div>
          </section>

          <section
            className="card cutting-forgotten-card"
            aria-labelledby="school-repot-rules-heading"
          >
            <h3 id="school-repot-rules-heading" className="cutting-guide-title">
              <BookOpen size={16} aria-hidden="true" /> Quand et comment bien
              rempoter
            </h3>
            <ul className="cutting-forgotten-list">
              <li>
                <strong>Le bon moment :</strong> de mars à septembre, quand les
                racines sortent par les trous de drainage ou que le terreau
                sèche en 2 jours.
              </li>
              <li>
                <strong>Règle du +2 à +4 cm :</strong> ne choisissez jamais un
                pot trop grand, l’excès de terreau sans racines reste détrempé.
              </li>
              <li>
                <strong>Terre cuite vs plastique :</strong> la terre cuite
                respire et sèche plus vite (idéale cactus, ZZ, Sansevière) ; le
                plastique garde mieux l’humidité (idéal fougères, Calathea).
              </li>
              <li>
                <strong>Trou de drainage obligatoire :</strong> toujours un pot
                de culture percé, glissé dans un cache-pot qu’on vide 15 min
                après l’arrosage.
              </li>
            </ul>
          </section>
        </div>
      ) : (
        <div className="botany-school-stack">
          <section
            className="card cutting-conditions-card"
            aria-labelledby="school-npk-heading"
          >
            <h3 id="school-npk-heading" className="cutting-guide-title">
              <FlaskConical size={16} aria-hidden="true" /> Comprendre les 3
              lettres NPK
            </h3>
            <div className="cutting-conditions-grid">
              <div className="cutting-condition-box">
                <div className="cutting-condition-title">N — Azote</div>
                <div className="cutting-condition-val">Feuillage &amp; tiges</div>
                <p className="cutting-condition-detail">
                  Favorise des feuilles vertes et vigoureuses. Prioritaire pour
                  toutes vos plantes vertes (Monstera, Pothos, Ficus, Pilea).
                </p>
              </div>
              <div className="cutting-condition-box">
                <div className="cutting-condition-title">P — Phosphore</div>
                <div className="cutting-condition-val">Racines &amp; boutons</div>
                <p className="cutting-condition-detail">
                  Soutient l’enracinement après rempotage et l’apparition des
                  fleurs (Anthurium, Orchidée, Kalanchoé).
                </p>
              </div>
              <div className="cutting-condition-box">
                <div className="cutting-condition-title">K — Potassium</div>
                <div className="cutting-condition-val">Résistance globale</div>
                <p className="cutting-condition-detail">
                  Renforce les tiges, la floraison et la tolérance aux variations
                  de température en appartement.
                </p>
              </div>
              <div className="cutting-condition-box">
                <div className="cutting-condition-title">Calendrier</div>
                <div className="cutting-condition-val">Mars → Septembre</div>
                <p className="cutting-condition-detail">
                  1 fois toutes les 2 à 4 semaines en saison active. Pause totale
                  d’octobre à février quand la lumière baisse.
                </p>
              </div>
            </div>
          </section>

          <section
            className="card cutting-forgotten-card"
            aria-labelledby="school-fertilizer-rules-heading"
          >
            <h3
              id="school-fertilizer-rules-heading"
              className="cutting-guide-title"
            >
              <Sparkles size={16} aria-hidden="true" /> 4 règles d’or pour ne
              jamais brûler les racines
            </h3>
            <ul className="cutting-forgotten-list">
              <li>
                <strong>Jamais sur terreau sec :</strong> arrosez légèrement à
                l’eau claire avant, puis apportez l’engrais dilué.
              </li>
              <li>
                <strong>Mieux vaut demi-dose :</strong> divisez par 2 la dose du
                flacon pour les espèces sensibles (Calathea, Maranta, Fougères,
                Orchidées).
              </li>
              <li>
                <strong>Pas d’engrais après rempotage :</strong> attendez 6 à 8
                semaines, le terreau neuf contient déjà des nutriments.
              </li>
              <li>
                <strong>Plante malade = pause engrais :</strong> ne fertilisez
                jamais une plante stressée ou infestée, attendez sa reprise.
              </li>
            </ul>
          </section>
        </div>
      )}
    </section>
  )
})
