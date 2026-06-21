import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useMemo, useState } from 'react'
import {
  ACCENT_SWATCHES,
  ASPIRATION_OPTIONS,
  BOTTOM_SWATCHES,
  CREATOR_SKILL_BUDGET,
  EYE_SWATCHES,
  HAIR_SWATCHES,
  MAX_HOUSEHOLD_SIZE,
  OUTFIT_SWATCHES,
  PRONOUN_OPTIONS,
  SKIN_SWATCHES,
  TRAIT_OPTIONS,
  characterToCreatorInput,
  createDefaultCreatorInput,
  makeRandomCreatorInput,
  validateCharacterInput,
} from '../game/characterCreator'
import { useGameStore } from '../game/store'
import type {
  AccessoryStyle,
  BodyBuild,
  CharacterAppearance,
  CharacterCreatorInput,
  CharacterId,
  FaceShape,
  HairStyle,
  SkillKey,
} from '../game/types'
import { CharacterGeometry } from '../scene/CharacterGeometry'

const steps = [
  { id: 'identity', label: 'Identity', description: 'Who they are' },
  { id: 'style', label: 'Style', description: 'How they look' },
  { id: 'personality', label: 'Personality', description: 'How they behave' },
  { id: 'skills', label: 'Skills', description: 'What they know' },
  { id: 'review', label: 'Review', description: 'Move-in check' },
] as const

type StepId = (typeof steps)[number]['id']
type HouseholdAction = 'add' | 'replace'

const skillLabels: Record<SkillKey, { label: string; detail: string }> = {
  coding: { label: 'Coding', detail: 'Remote work and computer practice' },
  cooking: { label: 'Cooking', detail: 'Meal quality and kitchen gains' },
  wellness: { label: 'Wellness', detail: 'Stress recovery and calming actions' },
  creativity: { label: 'Creativity', detail: 'Inspired outcomes and creative growth' },
  social: { label: 'Social', detail: 'Relationships and group interactions' },
}

const hairStyles: Array<{ id: HairStyle; label: string }> = [
  { id: 'buzz', label: 'Buzz' },
  { id: 'crop', label: 'Crop' },
  { id: 'waves', label: 'Waves' },
  { id: 'bob', label: 'Bob' },
  { id: 'bun', label: 'Bun' },
  { id: 'locs', label: 'Locs' },
  { id: 'mohawk', label: 'Mohawk' },
  { id: 'long', label: 'Long' },
]

const bodyBuilds: Array<{ id: BodyBuild; label: string }> = [
  { id: 'slim', label: 'Slim' },
  { id: 'average', label: 'Average' },
  { id: 'soft', label: 'Soft' },
  { id: 'athletic', label: 'Athletic' },
]

const faceShapes: Array<{ id: FaceShape; label: string }> = [
  { id: 'round', label: 'Round' },
  { id: 'oval', label: 'Oval' },
  { id: 'square', label: 'Square' },
  { id: 'heart', label: 'Heart' },
]

const accessories: Array<{ id: AccessoryStyle; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'glasses', label: 'Glasses' },
  { id: 'earrings', label: 'Earrings' },
  { id: 'headphones', label: 'Headphones' },
]

const cloneInput = (input: CharacterCreatorInput): CharacterCreatorInput => ({
  ...input,
  traits: [...input.traits],
  appearance: { ...input.appearance },
  skills: { ...input.skills },
})

const titleCase = (value: string) => value.replace(/(^|[-_ ])\w/g, (match) => match.toUpperCase())

const ChoiceGrid = <T extends string>({
  value,
  choices,
  onChange,
  label,
}: {
  value: T
  choices: Array<{ id: T; label: string }>
  onChange: (value: T) => void
  label: string
}) => (
  <div className="creator-choice-grid" role="radiogroup" aria-label={label}>
    {choices.map((choice) => (
      <button
        type="button"
        role="radio"
        aria-checked={value === choice.id}
        className={value === choice.id ? 'is-selected' : ''}
        key={choice.id}
        onClick={() => onChange(choice.id)}
      >
        {choice.label}
      </button>
    ))}
  </div>
)

const SwatchRow = ({
  label,
  value,
  colors,
  onChange,
}: {
  label: string
  value: string
  colors: string[]
  onChange: (value: string) => void
}) => (
  <fieldset className="creator-swatches">
    <legend>{label}</legend>
    <div>
      {colors.map((color) => (
        <button
          type="button"
          key={color}
          className={value.toLowerCase() === color.toLowerCase() ? 'is-selected' : ''}
          style={{ '--swatch': color } as React.CSSProperties}
          onClick={() => onChange(color)}
          aria-label={`${label}: ${color}`}
          title={color}
        />
      ))}
      <label className="custom-color" title={`Custom ${label.toLowerCase()}`}>
        <input type="color" value={value} onChange={(event) => onChange(event.target.value)} />
        <span>＋</span>
      </label>
    </div>
  </fieldset>
)

const CreatorPreview = ({ draft }: { draft: CharacterCreatorInput }) => (
  <div className="creator-preview-canvas" data-testid="character-preview">
    <Canvas camera={{ position: [3.7, 2.8, 5], fov: 34 }} dpr={[1, 1.5]} shadows>
      <color attach="background" args={['#141526']} />
      <fog attach="fog" args={['#141526', 8, 13]} />
      <ambientLight intensity={1.25} />
      <directionalLight position={[3, 6, 4]} intensity={2.2} castShadow />
      <pointLight position={[-3, 2.5, 2]} intensity={8} color={draft.accent} distance={8} />
      <group position={[0, -1.2, 0]} rotation={[0, Math.PI, 0]}>
        <CharacterGeometry character={draft} selected />
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.22, 0]} receiveShadow>
        <circleGeometry args={[2.15, 48]} />
        <meshStandardMaterial color="#202238" roughness={0.72} />
      </mesh>
      <gridHelper args={[8, 16, '#343856', '#24263a']} position={[0, -1.21, 0]} />
      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={4.2}
        maxDistance={7.2}
        minPolarAngle={Math.PI / 3.4}
        maxPolarAngle={Math.PI / 2.05}
        target={[0, 0.15, 0]}
      />
    </Canvas>
    <span className="creator-preview-hint">Drag to rotate · scroll to zoom</span>
  </div>
)

const CharacterCreatorSession = ({ editingId }: { editingId: CharacterId | null }) => {
  const characters = useGameStore((state) => state.characters)
  const closeCreator = useGameStore((state) => state.closeCharacterCreator)
  const commitCharacter = useGameStore((state) => state.commitCharacter)
  const setToast = useGameStore((state) => state.setToast)
  const characterIds = Object.keys(characters) as CharacterId[]
  const editingCharacter = editingId ? characters[editingId] : undefined
  const householdFull = characterIds.length >= MAX_HOUSEHOLD_SIZE
  const [step, setStep] = useState<StepId>('identity')
  const [draft, setDraft] = useState<CharacterCreatorInput>(() => cloneInput(
    editingCharacter ? characterToCreatorInput(editingCharacter) : createDefaultCreatorInput(),
  ))
  const [householdAction, setHouseholdAction] = useState<HouseholdAction>(householdFull ? 'replace' : 'add')
  const [replaceId, setReplaceId] = useState<CharacterId | ''>('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState('')

  const skillTotal = (Object.keys(draft.skills) as SkillKey[]).reduce((sum, key) => sum + draft.skills[key], 0)
  const pointsRemaining = CREATOR_SKILL_BUDGET - skillTotal
  const currentStepIndex = steps.findIndex((item) => item.id === step)

  const validationNames = useMemo(
    () => characterIds.filter((id) => id !== editingId && id !== replaceId).map((id) => characters[id].name),
    [characterIds, characters, editingId, replaceId],
  )

  const patch = (value: Partial<CharacterCreatorInput>) => {
    setDraft((current) => ({ ...current, ...value }))
    setSubmitError('')
  }
  const patchAppearance = (value: Partial<CharacterAppearance>) => {
    setDraft((current) => ({ ...current, appearance: { ...current.appearance, ...value } }))
    setSubmitError('')
  }
  const setSkill = (key: SkillKey, delta: number) => {
    if (editingId) return
    setDraft((current) => {
      const currentTotal = (Object.keys(current.skills) as SkillKey[]).reduce((sum, item) => sum + current.skills[item], 0)
      const next = Math.max(0, Math.min(5, current.skills[key] + delta))
      if (delta > 0 && currentTotal >= CREATOR_SKILL_BUDGET) return current
      return { ...current, skills: { ...current.skills, [key]: next } }
    })
  }
  const toggleTrait = (trait: string) => {
    setDraft((current) => {
      if (current.traits.includes(trait)) return { ...current, traits: current.traits.filter((item) => item !== trait) }
      if (current.traits.length >= 3) return current
      return { ...current, traits: [...current.traits, trait] }
    })
  }

  const runValidation = () => {
    const nextErrors = validateCharacterInput(draft, validationNames, { validateSkills: !editingId })
    if (!editingId && householdAction === 'replace' && !replaceId) nextErrors.household = 'Choose the resident who will move out.'
    if (!editingId && householdAction === 'add' && householdFull) nextErrors.household = 'The loft is full. Choose a resident to replace.'
    setErrors(nextErrors)
    return nextErrors
  }

  const submit = () => {
    const nextErrors = runValidation()
    if (Object.keys(nextErrors).length) {
      setSubmitError('A few details need attention before move-in.')
      if (nextErrors.name || nextErrors.age || nextErrors.household) setStep('identity')
      else if (nextErrors.traits) setStep('personality')
      else if (nextErrors.skills) setStep('skills')
      return
    }
    const result = commitCharacter(draft, !editingId && householdAction === 'replace' ? replaceId || undefined : undefined)
    if (!result.ok) {
      setSubmitError(result.reason ?? 'The character could not be saved.')
      setToast(result.reason ?? 'The character could not be saved.', 'warning')
    }
  }

  const goNext = () => {
    if (currentStepIndex < steps.length - 1) setStep(steps[currentStepIndex + 1].id)
  }
  const goBack = () => {
    if (currentStepIndex > 0) setStep(steps[currentStepIndex - 1].id)
  }

  return (
    <div className="creator-backdrop" role="dialog" aria-modal="true" aria-labelledby="creator-title" data-testid="character-creator">
      <section className="creator-modal glass-panel">
        <header className="creator-header">
          <div>
            <span className="eyebrow">Character studio</span>
            <h2 id="creator-title">{editingCharacter ? `Customize ${editingCharacter.name}` : 'Create a Neon Loft resident'}</h2>
            <p>{editingCharacter ? 'Appearance and profile changes preserve their life, needs, relationships, and current progress.' : 'Build an adult resident with a distinct look, personality, strengths, and simulation behavior.'}</p>
          </div>
          <div className="creator-header-actions">
            <button
              type="button"
              onClick={() => {
                const random = makeRandomCreatorInput()
                setDraft(random)
                setErrors({})
                setSubmitError('')
              }}
              title="Randomize every editable detail"
              data-testid="randomize-character"
            >Surprise me</button>
            <button type="button" className="icon-button" onClick={closeCreator} aria-label="Close character creator">×</button>
          </div>
        </header>

        <nav className="creator-tabs" aria-label="Character creator steps">
          {steps.map((item, index) => (
            <button
              type="button"
              key={item.id}
              className={step === item.id ? 'is-active' : index < currentStepIndex ? 'is-complete' : ''}
              onClick={() => setStep(item.id)}
            >
              <span>{index + 1}</span>
              <span><strong>{item.label}</strong><small>{item.description}</small></span>
            </button>
          ))}
        </nav>

        <div className="creator-layout">
          <aside className="creator-preview-panel">
            <CreatorPreview draft={draft} />
            <div className="creator-preview-profile">
              <span className="eyebrow">Live resident preview</span>
              <h3>{draft.name.trim() || 'Unnamed resident'}</h3>
              <p>{draft.pronouns || 'pronouns'} · {draft.age || 21} · {draft.aspiration}</p>
              <div className="trait-row">{draft.traits.map((trait) => <span key={trait}>{trait}</span>)}</div>
              <div className="preview-stat-row"><span>Tolerance</span><strong>{Math.round(draft.tolerance)}</strong></div>
              <div className="preview-stat-row"><span>Starting skills</span><strong>{skillTotal}/{CREATOR_SKILL_BUDGET}</strong></div>
            </div>
          </aside>

          <main className="creator-form">
            {step === 'identity' && (
              <section className="creator-step" data-testid="creator-identity-step">
                <div className="creator-section-heading"><span>01</span><div><h3>Identity & household role</h3><p>These details appear throughout the HUD, activity feed, relationships, and autonomous reactions.</p></div></div>

                {!editingCharacter && (
                  <fieldset className="creator-household-choice">
                    <legend>Household action</legend>
                    <label className={householdAction === 'add' ? 'is-selected' : ''}>
                      <input type="radio" name="household-action" value="add" checked={householdAction === 'add'} disabled={householdFull} onChange={() => setHouseholdAction('add')} />
                      <span><strong>Add resident</strong><small>{householdFull ? 'No open slots' : `${MAX_HOUSEHOLD_SIZE - characterIds.length} slot${MAX_HOUSEHOLD_SIZE - characterIds.length === 1 ? '' : 's'} open`}</small></span>
                    </label>
                    <label className={householdAction === 'replace' ? 'is-selected' : ''}>
                      <input type="radio" name="household-action" value="replace" checked={householdAction === 'replace'} onChange={() => setHouseholdAction('replace')} />
                      <span><strong>Replace resident</strong><small>The selected loftmate moves out</small></span>
                    </label>
                    {householdAction === 'replace' && (
                      <select value={replaceId} onChange={(event) => setReplaceId(event.target.value)} aria-label="Resident to replace" data-testid="replace-resident-select">
                        <option value="">Choose who moves out…</option>
                        {characterIds.map((id) => <option value={id} key={id}>{characters[id].name} · {characters[id].aspiration}</option>)}
                      </select>
                    )}
                    {errors.household && <small className="field-error">{errors.household}</small>}
                  </fieldset>
                )}

                <div className="creator-field-grid">
                  <label className="creator-field">
                    <span>Name</span>
                    <input
                      value={draft.name}
                      maxLength={18}
                      onChange={(event) => patch({ name: event.target.value })}
                      placeholder="Avery"
                      autoFocus
                      data-testid="creator-name"
                    />
                    <small>{errors.name ?? `${draft.name.length}/18 characters`}</small>
                  </label>
                  <label className="creator-field">
                    <span>Pronouns</span>
                    <input value={draft.pronouns} list="pronoun-options" onChange={(event) => patch({ pronouns: event.target.value })} placeholder="they/them" data-testid="creator-pronouns" />
                    <datalist id="pronoun-options">{PRONOUN_OPTIONS.map((pronouns) => <option value={pronouns} key={pronouns} />)}</datalist>
                    <small>{errors.pronouns ?? 'Choose a preset or enter a custom form.'}</small>
                  </label>
                  <label className="creator-field">
                    <span>Age</span>
                    <input type="number" min={21} max={90} value={draft.age} onChange={(event) => patch({ age: Number(event.target.value) })} data-testid="creator-age" />
                    <small>{errors.age ?? 'All controllable residents are 21+.'}</small>
                  </label>
                  <label className="creator-field">
                    <span>Aspiration</span>
                    <select value={draft.aspiration} onChange={(event) => patch({ aspiration: event.target.value })}>
                      {ASPIRATION_OPTIONS.map((aspiration) => <option key={aspiration}>{aspiration}</option>)}
                    </select>
                    <small>Guides thought bubbles and future goals.</small>
                  </label>
                  <label className="creator-field creator-field-wide">
                    <span>Bio</span>
                    <textarea value={draft.bio} maxLength={180} rows={4} onChange={(event) => patch({ bio: event.target.value })} />
                    <small>{errors.bio ?? `${draft.bio.length}/180 characters`}</small>
                  </label>
                </div>
              </section>
            )}

            {step === 'style' && (
              <section className="creator-step" data-testid="creator-style-step">
                <div className="creator-section-heading"><span>02</span><div><h3>Appearance studio</h3><p>The live model is the same geometry used in the playable 3D loft.</p></div></div>
                <div className="creator-style-section">
                  <h4>Hair style</h4>
                  <ChoiceGrid value={draft.appearance.hairStyle} choices={hairStyles} onChange={(hairStyle) => patchAppearance({ hairStyle })} label="Hair style" />
                </div>
                <div className="creator-two-column">
                  <div className="creator-style-section"><h4>Body build</h4><ChoiceGrid value={draft.appearance.bodyBuild} choices={bodyBuilds} onChange={(bodyBuild) => patchAppearance({ bodyBuild })} label="Body build" /></div>
                  <div className="creator-style-section"><h4>Face shape</h4><ChoiceGrid value={draft.appearance.faceShape} choices={faceShapes} onChange={(faceShape) => patchAppearance({ faceShape })} label="Face shape" /></div>
                </div>
                <div className="creator-style-section"><h4>Accessory</h4><ChoiceGrid value={draft.appearance.accessory} choices={accessories} onChange={(accessory) => patchAppearance({ accessory })} label="Accessory" /></div>
                <label className="creator-slider-field">
                  <span><strong>Height</strong><em>{Math.round(draft.appearance.height * 100)}%</em></span>
                  <input type="range" min="0.88" max="1.12" step="0.01" value={draft.appearance.height} onChange={(event) => patchAppearance({ height: Number(event.target.value) })} />
                  <small>Changes the playable avatar silhouette while keeping interaction reach consistent.</small>
                </label>
                <div className="creator-color-grid">
                  <SwatchRow label="Skin tone" value={draft.skin} colors={SKIN_SWATCHES} onChange={(skin) => patch({ skin })} />
                  <SwatchRow label="Hair color" value={draft.hair} colors={HAIR_SWATCHES} onChange={(hair) => patch({ hair })} />
                  <SwatchRow label="Top" value={draft.color} colors={OUTFIT_SWATCHES} onChange={(color) => patch({ color })} />
                  <SwatchRow label="Accent" value={draft.accent} colors={ACCENT_SWATCHES} onChange={(accent) => patch({ accent })} />
                  <SwatchRow label="Eyes" value={draft.appearance.eyeColor} colors={EYE_SWATCHES} onChange={(eyeColor) => patchAppearance({ eyeColor })} />
                  <SwatchRow label="Bottom" value={draft.appearance.bottomColor} colors={BOTTOM_SWATCHES} onChange={(bottomColor) => patchAppearance({ bottomColor })} />
                  <SwatchRow label="Shoes" value={draft.appearance.shoeColor} colors={BOTTOM_SWATCHES} onChange={(shoeColor) => patchAppearance({ shoeColor })} />
                </div>
              </section>
            )}

            {step === 'personality' && (
              <section className="creator-step" data-testid="creator-personality-step">
                <div className="creator-section-heading"><span>03</span><div><h3>Traits & comfort profile</h3><p>Traits directly influence autonomy, moods, skill growth, object preferences, and social outcomes.</p></div></div>
                <div className="trait-picker-heading"><h4>Choose exactly three traits</h4><span>{draft.traits.length}/3 selected</span></div>
                <div className="creator-trait-grid">
                  {TRAIT_OPTIONS.map((trait) => {
                    const selected = draft.traits.includes(trait.id)
                    return (
                      <button type="button" key={trait.id} className={selected ? 'is-selected' : ''} onClick={() => toggleTrait(trait.id)}>
                        <span>{selected ? '✓' : '+'}</span>
                        <strong>{trait.id}</strong>
                        <small>{trait.description}</small>
                      </button>
                    )
                  })}
                </div>
                {errors.traits && <small className="field-error">{errors.traits}</small>}

                <label className="creator-slider-field tolerance-slider">
                  <span><strong>Starting tolerance</strong><em>{Math.round(draft.tolerance)}/100 · {draft.tolerance < 30 ? 'Low' : draft.tolerance < 60 ? 'Medium' : 'High'}</em></span>
                  <input type="range" min="0" max="100" step="1" value={draft.tolerance} disabled={Boolean(editingId)} onChange={(event) => patch({ tolerance: Number(event.target.value) })} data-testid="creator-tolerance" />
                  <small>{editingId ? 'Existing tolerance is preserved because it evolves through simulation.' : 'Lower tolerance means stronger fictional High effects from sessions; higher tolerance means milder effects. It evolves through simulation.'}</small>
                </label>

                <div className="creator-comfort-grid">
                  <button type="button" className={draft.comfortableSolo ? 'is-selected' : ''} onClick={() => patch({ comfortableSolo: !draft.comfortableSolo })}>
                    <span>{draft.comfortableSolo ? '✓' : '–'}</span><div><strong>Comfortable with solo sessions</strong><small>Allows voluntary solo e-rig autonomy when mood and cooldown rules agree.</small></div>
                  </button>
                  <button type="button" className={draft.comfortableSocial ? 'is-selected' : ''} onClick={() => patch({ comfortableSocial: !draft.comfortableSocial })}>
                    <span>{draft.comfortableSocial ? '✓' : '–'}</span><div><strong>Comfortable with group sessions</strong><small>Makes joining a group more likely; relationships and mood still matter.</small></div>
                  </button>
                </div>
                <p className="creator-adult-note">This remains a stylized, non-instructional adult simulation preference. It does not change real-world guidance or provide use instructions.</p>
              </section>
            )}

            {step === 'skills' && (
              <section className="creator-step" data-testid="creator-skills-step">
                <div className="creator-section-heading"><span>04</span><div><h3>Starting skills</h3><p>Allocate up to {CREATOR_SKILL_BUDGET} points. Residents continue improving through real actions.</p></div></div>
                <div className={`skill-budget ${!editingId && pointsRemaining < 0 ? 'is-over' : ''}`}>
                  <span>{editingId ? 'Progress protection' : 'Points remaining'}</span><strong>{editingId ? 'Locked' : pointsRemaining}</strong><small>{editingId ? 'Earned skill levels are preserved and cannot be reallocated here.' : `${skillTotal}/${CREATOR_SKILL_BUDGET} allocated`}</small>
                </div>
                <div className="creator-skill-list">
                  {(Object.keys(skillLabels) as SkillKey[]).map((key) => {
                    const skill = skillLabels[key]
                    return (
                      <article key={key}>
                        <div><strong>{skill.label}</strong><small>{skill.detail}</small></div>
                        <div className="skill-pips" aria-label={`${skill.label} level ${draft.skills[key]}`}>
                          {Array.from({ length: 5 }, (_, index) => <i key={index} className={index < draft.skills[key] ? 'is-filled' : ''} />)}
                        </div>
                        <div className="skill-stepper">
                          <button type="button" onClick={() => setSkill(key, -1)} disabled={Boolean(editingId) || draft.skills[key] <= 0} aria-label={`Decrease ${skill.label}`}>−</button>
                          <strong>{draft.skills[key]}</strong>
                          <button type="button" onClick={() => setSkill(key, 1)} disabled={Boolean(editingId) || draft.skills[key] >= 5 || pointsRemaining <= 0} aria-label={`Increase ${skill.label}`}>＋</button>
                        </div>
                      </article>
                    )
                  })}
                </div>
                {errors.skills && <small className="field-error">{errors.skills}</small>}
              </section>
            )}

            {step === 'review' && (
              <section className="creator-step" data-testid="creator-review-step">
                <div className="creator-section-heading"><span>05</span><div><h3>Ready for the loft?</h3><p>Review the resident’s gameplay identity before saving them into the simulation.</p></div></div>
                <div className="creator-review-grid">
                  <article><span>Identity</span><h4>{draft.name.trim() || 'Unnamed resident'}</h4><p>{draft.pronouns} · age {draft.age}</p><small>{draft.bio || 'No bio yet.'}</small></article>
                  <article><span>Aspiration</span><h4>{draft.aspiration}</h4><p>{draft.traits.join(' · ') || 'No traits selected'}</p><small>Traits shape autonomy and outcomes.</small></article>
                  <article><span>Style</span><h4>{titleCase(draft.appearance.hairStyle)} hair · {titleCase(draft.appearance.bodyBuild)} build</h4><p>{titleCase(draft.appearance.faceShape)} face · {titleCase(draft.appearance.accessory)}</p><small>Height {Math.round(draft.appearance.height * 100)}%</small></article>
                  <article><span>Session profile</span><h4>Tolerance {Math.round(draft.tolerance)}{editingId ? ' · preserved' : ''}</h4><p>{draft.comfortableSolo ? 'Solo comfortable' : 'Avoids solo'} · {draft.comfortableSocial ? 'Group comfortable' : 'Avoids groups'}</p><small>High remains independent per resident.</small></article>
                  <article className="review-skills"><span>Starting skills</span>{(Object.keys(skillLabels) as SkillKey[]).map((key) => <p key={key}><span>{skillLabels[key].label}</span><strong>{draft.skills[key]}</strong></p>)}</article>
                  <article className="review-household"><span>Household change</span><h4>{editingCharacter ? `Update ${editingCharacter.name}` : householdAction === 'replace' ? `Replace ${replaceId ? characters[replaceId]?.name : 'a resident'}` : 'Add a new resident'}</h4><p>{editingCharacter ? 'Simulation progress is preserved.' : householdAction === 'replace' ? 'The selected resident and their active references are removed safely.' : `${characterIds.length + 1}/${MAX_HOUSEHOLD_SIZE} household slots will be occupied.`}</p></article>
                </div>
                {submitError && <div className="creator-submit-error" role="alert">{submitError}</div>}
              </section>
            )}
          </main>
        </div>

        <footer className="creator-footer">
          <div>
            <button type="button" onClick={closeCreator}>Cancel</button>
            <button
              type="button"
              onClick={() => {
                const current = editingId ? useGameStore.getState().characters[editingId] : undefined
                setDraft(current ? characterToCreatorInput(current) : createDefaultCreatorInput())
                setErrors({})
                setSubmitError('')
              }}
            >Reset step data</button>
          </div>
          <div>
            <button type="button" onClick={goBack} disabled={currentStepIndex === 0}>Back</button>
            {step !== 'review' ? (
              <button type="button" className="primary-action" onClick={goNext}>Continue</button>
            ) : (
              <button type="button" className="primary-action" onClick={submit} data-testid="commit-character">
                {editingCharacter ? 'Save character' : householdAction === 'replace' ? 'Replace & move in' : 'Create & move in'}
              </button>
            )}
          </div>
        </footer>
      </section>
    </div>
  )
}

export const CharacterCreator = () => {
  const open = useGameStore((state) => state.characterCreatorOpen)
  const editingId = useGameStore((state) => state.editingCharacterId)
  if (!open) return null
  return <CharacterCreatorSession editingId={editingId} />
}
