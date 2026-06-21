import { DAILY_BILLS, LED_COLORS } from './constants'
import {
  chargePuffco,
  cleanPuffco,
  getHighPhase,
  getWorkEfficiency,
  runSoloSession,
  setPuffcoLedColor,
} from './highSystem'
import { applyNeedDeltas } from './needs'
import type {
  Achievement,
  Character,
  CharacterId,
  FeedItem,
  FloatingText,
  GameAction,
  GameObject,
  LedColorName,
  SkillKey,
} from './types'
import { clamp, uid } from './utils'

export interface ActionResolutionContext {
  characters: Record<CharacterId, Character>
  objects: GameObject[]
  money: number
  billsDue: boolean
  totalMinutes: number
  feed: FeedItem[]
  floatingTexts: FloatingText[]
  achievements: Achievement[]
}

const feed = (
  context: ActionResolutionContext,
  text: string,
  tone: FeedItem['tone'] = 'neutral',
) => {
  context.feed.unshift({ id: uid('feed'), time: context.totalMinutes, text, tone })
  context.feed = context.feed.slice(0, 50)
}

const floating = (
  context: ActionResolutionContext,
  text: string,
  character: Character,
) => {
  context.floatingTexts.push({
    id: uid('float'),
    text,
    position: [character.position[0], 2.65, character.position[1]],
    createdAt: Date.now(),
  })
}

const unlock = (context: ActionResolutionContext, id: string) => {
  const achievement = context.achievements.find((item) => item.id === id)
  if (!achievement || achievement.unlockedAt !== null) return
  achievement.unlockedAt = context.totalMinutes
  feed(context, `Achievement unlocked: ${achievement.name}.`, 'positive')
}

const needs = (character: Character, deltas: Parameters<typeof applyNeedDeltas>[1]) => {
  character.needs = applyNeedDeltas(character.needs, deltas)
}

const skill = (character: Character, key: SkillKey, amount: number) => {
  character.skills[key] = clamp(character.skills[key] + amount, 0, 10)
}

const relationship = (
  context: ActionResolutionContext,
  a: CharacterId,
  b: CharacterId,
  amount: number,
) => {
  const first = context.characters[a]
  const second = context.characters[b]
  if (!first || !second) return
  first.relationships[b] = clamp((first.relationships[b] ?? 50) + amount)
  second.relationships[a] = clamp((second.relationships[a] ?? 50) + amount)
}

const getObject = (context: ActionResolutionContext, action: GameAction) =>
  action.objectId ? context.objects.find((object) => object.id === action.objectId) : undefined

const markReaction = (character: Character, reaction: string, thought?: string) => {
  character.recentReaction = reaction
  if (thought) character.thought = thought
}

const finalizeCommon = (context: ActionResolutionContext, character: Character, action: GameAction) => {
  character.recentKinds = [action.kind, ...character.recentKinds.filter((kind) => kind !== action.kind)].slice(0, 6)
  if ((Object.values(character.skills) as number[]).some((value) => value >= 5)) unlock(context, 'skill-builder')
  if (
    character.recentKinds.includes('workGig') &&
    character.recentKinds.includes('shower') &&
    (character.recentKinds.includes('cookMeal') || character.recentKinds.includes('cookSimple'))
  ) {
    unlock(context, 'productive-day')
  }
}

export const resolveCompletedAction = (
  context: ActionResolutionContext,
  characterId: CharacterId,
  action: GameAction,
) => {
  const character = context.characters[characterId]
  const object = getObject(context, action)

  switch (action.kind) {
    case 'sleep': {
      needs(character, { energy: 72, stress: -28, comfort: 16, hygiene: -6 })
      if (object) object.state.made = false
      markReaction(character, `${character.name} slept deeply and woke up reset.`, 'Fresh start')
      feed(context, `${character.name} woke up feeling restored.`, 'positive')
      floating(context, '+Energy', character)
      break
    }
    case 'nap': {
      needs(character, { energy: 34, stress: -12, comfort: 8 })
      if (object) object.state.made = false
      markReaction(character, `${character.name} squeezed in a genuinely useful nap.`, 'Five more minutes?')
      feed(context, `${character.name} took a power nap.`, 'positive')
      floating(context, '+Energy', character)
      break
    }
    case 'makeBed': {
      if (object) object.state.made = true
      needs(character, { comfort: 7, focus: 4, stress: character.traits.includes('Neat') ? -8 : -3 })
      markReaction(character, `${character.name} made the sleeping nook look put together.`, 'Tiny win')
      feed(context, `${character.name} made the bed. The loft looks 12% more responsible.`)
      break
    }
    case 'snack': {
      needs(character, { hunger: 38, fun: 6, comfort: 3 })
      markReaction(character, `${character.name} found exactly the snack the moment required.`, 'Snack secured')
      if (character.high > 20) {
        feed(context, `${character.name} is raiding the fridge. Classic.`, 'high')
        unlock(context, 'munchies')
        character.vibe = 'Munchies'
      } else {
        feed(context, `${character.name} grabbed a quick snack.`, 'positive')
      }
      floating(context, '+Hunger', character)
      break
    }
    case 'cookSimple':
    case 'cookMeal': {
      const boost = 53 + character.skills.cooking * 2.2
      needs(character, { hunger: boost, fun: 7, energy: -5, stress: -3 })
      skill(character, 'cooking', action.kind === 'cookMeal' ? 0.55 : 0.35)
      const counter = context.objects.find((item) => item.type === 'counter')
      const stove = context.objects.find((item) => item.type === 'stove')
      if (counter) counter.state.dirty = true
      if (stove) stove.state.dirty = true
      markReaction(character, `${character.name} made a warm meal that actually hit the spot.`, 'Kitchen confidence')
      feed(context, `${character.name} cooked a satisfying loft meal.`, 'positive')
      floating(context, '+Hunger  +Cooking', character)
      break
    }
    case 'cleanCounter': {
      context.objects.filter((item) => item.type === 'counter' || item.type === 'stove').forEach((item) => {
        item.state.dirty = false
      })
      needs(character, { focus: 6, comfort: 7, stress: character.traits.includes('Neat') ? -12 : -5 })
      markReaction(character, `${character.name} reset the kitchen surfaces.`, 'Clear counter, clear mind')
      feed(context, `${character.name} cleaned the counter until it caught the neon reflection.`, 'positive')
      const rig = context.objects.find((item) => item.type === 'erig')?.state.puffco
      if (rig?.cleanliness === 100) unlock(context, 'clean-loft')
      break
    }
    case 'sit': {
      needs(character, { comfort: 18, stress: -7, energy: 3 })
      markReaction(character, `${character.name} took a quiet beat.`, 'Just sitting')
      feed(context, `${character.name} settled in for a minute.`)
      floating(context, '+Comfort', character)
      break
    }
    case 'relax': {
      const wellness = character.skills.wellness
      needs(character, { comfort: 32, stress: -(21 + wellness * 1.5), fun: 9, energy: 4 })
      skill(character, 'wellness', 0.28)
      markReaction(character, `${character.name} let the room go quiet around them.`, 'Unclench everything')
      feed(context, `${character.name} sank into the sofa and decompressed.`, 'positive')
      floating(context, '-Stress  +Comfort', character)
      if ((context.totalMinutes % 1440) / 60 >= 18 && character.recentKinds.includes('watchTv')) unlock(context, 'cozy-night')
      break
    }
    case 'watchTv': {
      const tv = context.objects.find((item) => item.type === 'tv')
      if (tv) tv.state.on = true
      needs(character, { fun: 37, comfort: 18, focus: -6, social: 3 })
      markReaction(character, `${character.name} got pulled into a surprisingly good episode.`, 'One more episode')
      feed(context, `${character.name} is watching the HaloFrame.`)
      floating(context, '+Fun', character)
      if ((context.totalMinutes % 1440) / 60 >= 18 && character.recentKinds.includes('relax')) unlock(context, 'cozy-night')
      break
    }
    case 'playGame': {
      const tv = context.objects.find((item) => item.type === 'tv')
      if (tv) tv.state.on = true
      needs(character, { fun: 45, focus: 8, stress: -6, energy: -6 })
      markReaction(character, `${character.name} locked in and barely survived the last round.`, 'Run it back')
      feed(context, `${character.name} played a game and got extremely invested.`)
      floating(context, '+Fun  +Focus', character)
      break
    }
    case 'toggleTv': {
      if (object) object.state.on = !object.state.on
      feed(context, `${character.name} turned the TV ${object?.state.on ? 'on' : 'off'}.`)
      break
    }
    case 'workGig': {
      const efficiency = getWorkEfficiency(character)
      const earned = Math.max(12, Math.round((28 + character.skills.coding * 7.5) * efficiency))
      context.money += earned
      needs(character, { focus: -15, energy: -11, stress: 9, fun: -4 })
      skill(character, 'coding', 0.62)
      const highPhase = getHighPhase(character)
      if (highPhase === 'Very high' || highPhase === 'Too high') {
        markReaction(character, `${character.name} kept losing the thread and turned in a smaller gig.`, 'Where was that variable?')
        feed(context, `${character.name} was too high to focus cleanly, but still earned $${earned}.`, 'warning')
      } else {
        markReaction(character, `${character.name} shipped a clean remote deliverable.`, 'Invoice sent')
        feed(context, `${character.name} earned $${earned} from a remote coding gig.`, 'money')
      }
      floating(context, `+$${earned}  +Coding`, character)
      unlock(context, 'first-paycheck')
      break
    }
    case 'browseWeb': {
      needs(character, { fun: 23, focus: -7, stress: -4 })
      markReaction(character, `${character.name} fell into a harmless little internet rabbit hole.`, 'How is it already later?')
      feed(context, `${character.name} browsed the web for “five minutes.”`)
      break
    }
    case 'practiceCoding': {
      const efficiency = getWorkEfficiency(character)
      skill(character, 'coding', 0.72 * efficiency)
      needs(character, { focus: -11, energy: -8, fun: 3, stress: 4 })
      markReaction(character, `${character.name} untangled a tricky coding exercise.`, 'It finally compiles')
      feed(context, `${character.name} practiced coding.`, 'positive')
      floating(context, '+Coding', character)
      break
    }
    case 'payBills': {
      if (!context.billsDue) {
        feed(context, `${character.name} checked the account. No bills are due.`)
      } else if (context.money < DAILY_BILLS) {
        feed(context, `Not enough money to pay the $${DAILY_BILLS} bill.`, 'warning')
        markReaction(character, `${character.name} closed the banking tab very slowly.`, 'Budget triage')
      } else {
        context.money -= DAILY_BILLS
        context.billsDue = false
        needs(character, { stress: -6, focus: 5 })
        feed(context, `Bills paid: -$${DAILY_BILLS}.`, 'money')
        floating(context, `-$${DAILY_BILLS}`, character)
      }
      break
    }
    case 'shower': {
      needs(character, { hygiene: 78, stress: -19, comfort: 13, energy: 3 })
      skill(character, 'wellness', 0.18)
      markReaction(character, `${character.name} stepped out feeling reset.`, 'Steam cleared the static')
      feed(context, `${character.name} took a restorative shower.`, 'positive')
      floating(context, '+Hygiene  -Stress', character)
      break
    }
    case 'washHands': {
      needs(character, { hygiene: 23, comfort: 4 })
      markReaction(character, `${character.name} freshened up.`, 'Clean hands')
      feed(context, `${character.name} washed up.`)
      break
    }
    case 'brushTeeth': {
      needs(character, { hygiene: 31, comfort: 8, focus: 3 })
      markReaction(character, `${character.name} is minty and marginally more prepared.`, 'Mint condition')
      feed(context, `${character.name} brushed their teeth.`)
      break
    }
    case 'useToilet': {
      needs(character, { comfort: 27, stress: -4 })
      markReaction(character, `${character.name} handled a basic human requirement.`, 'Much better')
      feed(context, `${character.name} took a bathroom break.`)
      break
    }
    case 'readBook': {
      const creative = character.traits.includes('Creative')
      needs(character, { focus: 27, stress: -13, fun: 12, comfort: 5 })
      skill(character, creative ? 'creativity' : 'wellness', 0.35)
      markReaction(character, `${character.name} found a chapter worth slowing down for.`, 'Just one more page')
      feed(context, `${character.name} read for a while.`, 'positive')
      floating(context, '+Focus', character)
      break
    }
    case 'studySkill': {
      const lowest = (Object.entries(character.skills) as Array<[SkillKey, number]>).sort((a, b) => a[1] - b[1])[0][0]
      skill(character, lowest, 0.82)
      needs(character, { focus: -10, fun: 5, stress: 3 })
      markReaction(character, `${character.name} put real time into ${lowest}.`, 'Skill issue: improving')
      feed(context, `${character.name} studied ${lowest}.`, 'positive')
      floating(context, `+${lowest}`, character)
      break
    }
    case 'waterPlant': {
      if (object) object.state.plantHealth = clamp((object.state.plantHealth ?? 50) + 45)
      needs(character, { comfort: 9, stress: -7, fun: 4 })
      markReaction(character, `${character.name} gave the plant a much-needed drink.`, 'Leaf management')
      feed(context, `${character.name} watered ${object?.name ?? 'the plant'}.`, 'positive')
      if ((object?.state.plantHealth ?? 0) >= 90) unlock(context, 'plant-parent')
      break
    }
    case 'talkPlant': {
      needs(character, { social: 9, fun: 8, stress: -5 })
      markReaction(character, `${character.name} told the plant something confidential.`, 'Miso understands')
      feed(context, `${character.name} talked to the plant. The plant will not be taking questions.`)
      break
    }
    case 'playMusic': {
      if (object) object.state.on = true
      needs(character, { fun: 9, comfort: 5, stress: -4 })
      markReaction(character, `${character.name} put on something that fits the room perfectly.`, 'Good track')
      feed(context, `${character.name} started the loft playlist.`)
      break
    }
    case 'dance': {
      const speaker = context.objects.find((item) => item.type === 'speaker')
      if (speaker) speaker.state.on = true
      needs(character, { fun: 39, social: 14, stress: -10, energy: -8 })
      skill(character, 'social', 0.25)
      skill(character, 'creativity', 0.18)
      markReaction(character, `${character.name} found the beat and committed.`, 'No witnesses')
      feed(context, `${character.name} danced through the living room.`, 'positive')
      floating(context, '+Fun  +Social', character)
      break
    }
    case 'stopMusic': {
      if (object) object.state.on = false
      feed(context, `${character.name} turned the music off.`)
      break
    }
    case 'toggleLamp': {
      if (object) object.state.on = !object.state.on
      needs(character, { comfort: object?.state.on ? 3 : 0 })
      feed(context, `${character.name} turned the lamp ${object?.state.on ? 'on' : 'off'}.`)
      break
    }
    case 'changeWarmth': {
      if (object) object.state.warmth = ((object.state.warmth ?? 65) + 24) % 100
      needs(character, { comfort: 6 })
      skill(character, 'creativity', 0.12)
      markReaction(character, `${character.name} tuned the light until the room felt right.`, 'Warmer. No, cooler.')
      feed(context, `${character.name} adjusted the lamp warmth.`)
      break
    }
    case 'admireDecor': {
      needs(character, { comfort: 10, fun: 4, stress: -3 })
      skill(character, 'creativity', 0.1)
      markReaction(character, `${character.name} appreciated the loft’s little details.`, 'This corner works')
      feed(context, `${character.name} admired ${object?.name ?? 'the decor'}.`)
      break
    }
    case 'inspectRig': {
      const rig = object?.state.puffco
      if (!rig) break
      needs(character, { fun: 6, focus: 5 })
      markReaction(
        character,
        `${character.name} checked the Peak: ${Math.round(rig.battery)}% battery, ${Math.round(rig.cleanliness)}% clean, ${rig.condition}.`,
        `${rig.ledColor} looks good`,
      )
      feed(context, `${character.name} inspected the Peak.`)
      break
    }
    case 'chargeRig': {
      const rig = object?.state.puffco
      if (!rig) break
      object!.state.puffco = chargePuffco(rig)
      markReaction(character, `${character.name} set the device down with a soft magnetic click.`, 'Charging')
      if (rig.battery >= 100) feed(context, 'The Peak is already fully charged.')
      else feed(context, `${character.name} set the Peak on the charger.`, 'high')
      break
    }
    case 'cleanRig': {
      const rig = object?.state.puffco
      if (!rig) break
      object!.state.puffco = cleanPuffco(rig)
      needs(character, {
        focus: character.traits.includes('Neat') ? 8 : 4,
        comfort: character.traits.includes('Neat') ? 10 : 5,
        stress: character.traits.includes('Neat') ? -8 : -3,
      })
      markReaction(character, `${character.name} refreshed the device until the glass looked brand new.`, 'Pristine')
      feed(context, `${character.name} cleaned the glass. The rig looks brand new.`, 'positive')
      unlock(context, 'clean-glass')
      const counterDirty = context.objects.some((item) => (item.type === 'counter' || item.type === 'stove') && item.state.dirty)
      if (!counterDirty) unlock(context, 'clean-loft')
      break
    }
    case 'customizeLed': {
      const rig = object?.state.puffco
      const color = action.payload?.ledColor as LedColorName | undefined
      if (!rig || !color || !LED_COLORS[color]) break
      object!.state.puffco = setPuffcoLedColor(rig, color)
      needs(character, { fun: 11, comfort: 5 })
      skill(character, 'creativity', character.traits.includes('Creative') ? 0.35 : 0.18)
      character.mood = character.traits.includes('Creative') ? 'Inspired' : character.mood
      character.vibe = character.traits.includes('Creative') ? 'Inspired' : character.vibe
      markReaction(character, `${character.name} dialed the light ring into ${color}.`, 'Perfect glow')
      feed(context, `${character.name} set the Peak LED to ${color}.`, 'high')
      floating(context, '✦ Inspired', character)
      unlock(context, 'led-artist')
      break
    }
    case 'soloSession':
    case 'groupSession': {
      if (!object?.state.puffco) break
      const oldTolerance = character.tolerance
      const result = runSoloSession(character, object, context.totalMinutes)
      context.characters[characterId] = result.character
      object.state.puffco = result.puffco
      const updated = context.characters[characterId]
      if (action.kind === 'groupSession') {
        needs(updated, { social: 18, fun: 5 })
        const participants = (action.payload?.participants as CharacterId[] | undefined) ?? []
        if (action.leaderId === characterId) {
          const names = participants.map((id) => context.characters[id].name)
          const displayNames = names.length > 2 ? `${names.slice(0, -1).join(', ')}, and ${names.at(-1)}` : names.join(' and ')
          feed(context, `${displayNames} shared a relaxed living-room session.`, 'high')
          unlock(context, 'group-chill')
          participants.filter((id) => id !== characterId).forEach((id) => {
            const vibeMatch = result.effect.harsh ? -1 : 3
            relationship(context, characterId, id, vibeMatch)
          })
        }
      } else {
        feed(context, result.effect.reaction, result.effect.harsh ? 'warning' : 'high')
      }
      floating(context, `High +${Math.round(result.effect.highDelta)}`, updated)
      unlock(context, 'first-session')
      if (!result.effect.harsh && result.puffco.cleanliness > 72 && updated.high < 70) unlock(context, 'perfect-vibe')
      if (updated.high > 75) unlock(context, 'too-high')
      if (Math.floor(oldTolerance / 5) < Math.floor(updated.tolerance / 5)) unlock(context, 'tolerance-shift')
      break
    }
    case 'toggleDisplay': {
      const rig = object?.state.puffco
      if (!rig) break
      rig.displayMode = !rig.displayMode
      needs(character, { comfort: rig.displayMode ? 5 : 0, fun: rig.displayMode ? 3 : 0 })
      feed(context, rig.displayMode ? 'Display Mode is making the loft glow.' : `${character.name} turned Display Mode off.`, 'high')
      break
    }
    case 'moveRig': {
      const rig = object?.state.puffco
      if (!rig || !object) break
      const locations = [
        { name: 'Coffee table', position: [-3.1, 0.83, -1.2] as [number, number, number] },
        { name: 'Display stand', position: [1.15, 1.18, -4.4] as [number, number, number] },
        { name: 'Workstation shelf', position: [0.65, 1.08, 3.9] as [number, number, number] },
        { name: 'Bookcase shelf', position: [-0.15, 2.0, -4.62] as [number, number, number] },
      ]
      const currentIndex = Math.max(0, locations.findIndex((location) => location.name === rig.location))
      const next = locations[(currentIndex + 1) % locations.length]
      object.position = next.position
      rig.location = next.name
      markReaction(character, `${character.name} moved the CloudDock Peak to the ${next.name.toLowerCase()}.`, 'New display spot')
      feed(context, `${character.name} moved the Peak to the ${next.name.toLowerCase()}.`, 'high')
      break
    }
    case 'chat':
    case 'joke':
    case 'vent':
    case 'comfortCharacter':
    case 'danceTogether': {
      const targetId = action.targetCharacterId
      if (!targetId) break
      const target = context.characters[targetId]
      if (action.kind === 'chat') {
        needs(character, { social: 23, fun: 7, stress: -4 })
        needs(target, { social: 18, fun: 5 })
        relationship(context, characterId, targetId, 2.5)
        feed(context, `${character.name} and ${target.name} caught up by the windows.`, 'positive')
      } else if (action.kind === 'joke') {
        const landed = !(target.mood === 'Anxious' && target.high > 50)
        needs(character, { social: 18, fun: landed ? 18 : 4 })
        needs(target, { social: 13, fun: landed ? 20 : -3 })
        relationship(context, characterId, targetId, landed ? 3 : -1)
        feed(context, landed ? `${character.name} made ${target.name} laugh.` : `${character.name} picked a bad moment for that joke.`, landed ? 'positive' : 'warning')
      } else if (action.kind === 'vent') {
        needs(character, { stress: -21, social: 14, comfort: 6 })
        needs(target, { social: 9, stress: 3 })
        relationship(context, characterId, targetId, 2)
        feed(context, `${character.name} vented; ${target.name} actually listened.`)
      } else if (action.kind === 'comfortCharacter') {
        needs(target, { stress: -25, comfort: 17, social: 14 })
        needs(character, { social: 11, comfort: 6 })
        relationship(context, characterId, targetId, 4)
        feed(context, `${character.name} helped ${target.name} settle down.`, 'positive')
      } else {
        const speaker = context.objects.find((item) => item.type === 'speaker')
        if (speaker) speaker.state.on = true
        needs(character, { fun: 29, social: 20, energy: -6 })
        needs(target, { fun: 25, social: 18, energy: -5 })
        relationship(context, characterId, targetId, 3)
        feed(context, `${character.name} and ${target.name} danced together.`, 'positive')
      }
      markReaction(character, `${character.name} shared a moment with ${target.name}.`, 'Good company')
      markReaction(target, `${target.name} feels a little closer to ${character.name}.`, 'Good company')
      skill(character, 'social', 0.3)
      skill(target, 'social', 0.18)
      break
    }
    default:
      feed(context, `${character.name} finished ${action.label.toLowerCase()}.`)
  }

  finalizeCommon(context, context.characters[characterId], action)
}
