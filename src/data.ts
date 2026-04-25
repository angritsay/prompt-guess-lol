import type { Round } from './types'

// 30 LoL-flavored prompts. Each AI answer leans into a specific community pain
// point or copypasta, and the *correct* prompt is the least obvious of the four
// — but the only one that actually produces that exact answer.
export const ALL_ROUNDS: Round[] = [
  {
    id: 'r01',
    aiAnswer: `Round 1 (15:00): 4–1 (no). Round 2 (18:30): 4–0–1 (no, abstain). Round 3 (21:11): "BRO." Round 4 (23:42): passes 4–0. The game continues for 14 more minutes because your Nasus has "a plan" in the bot side jungle. He has always had a plan.`,
    options: [
      'Why does my team always vote no on the FF15?',
      'When should you actually vote yes to surrender?',
      'What happens when I keep voting to surrender?',
      'How does the surrender system work in League?',
    ],
    correctIndex: 2,
  },
  {
    id: 'r02',
    aiAnswer: `Yes, your mid won lane. Yes, they have priority. No, they will not come help your 1v2. They have selected the side lane opposite to yours, where they will solo a wave and return to mid to type "mid diff" in /all chat. You are alone. You have always been alone.`,
    options: [
      "Why won't my mid laner ever roam to help botlane?",
      'How do I roam effectively as a mid laner?',
      'When should mid leave their wave to help botlane?',
      'What mid champions are best for roaming?',
    ],
    correctIndex: 0,
  },
  {
    id: 'r03',
    aiAnswer: `He sees the wave pushed under your tower. He sees the enemy laner ping. He sees, on some level, everything. He is not coming. He has selected the camp on the opposite side of the map. He believes in you. He believes in your ability to survive a 1v3 dive at minute four. His belief is unwavering and, frankly, misplaced.`,
    options: [
      'How should a jungler path in the early game?',
      "Why doesn't my jungler ever gank top lane?",
      'How do I ping for ganks without being toxic?',
      'Why do junglers always farm instead of ganking?',
    ],
    correctIndex: 1,
  },
  {
    id: 'r04',
    aiAnswer: `Take three slow breaths. Acknowledge that the four strangers in your lobby owe you nothing — not coordination, not skill, not basic motor control. They were assigned by an algorithm that may, in fact, hate you specifically. There is no conspiracy. There is only variance. Now lock in Master Yi.`,
    options: [
      'How do I deal with tilt during ranked?',
      "What's the best champion to climb solo queue?",
      "How does Riot's matchmaking actually work?",
      'Help me calm down before my promo game.',
    ],
    correctIndex: 3,
  },
  {
    id: 'r05',
    aiAnswer: `Everyone in your games is, by every measurable definition, the same skill level as you. This is not an opinion. The matchmaker has a 96% confidence interval on this. The reason you are still here — let's be very kind about this — is structural. Yes. Structural. Now please don't open mid this time.`,
    options: [
      'Why am I hardstuck Iron 4?',
      'Is matchmaking actually broken in low elo?',
      'Why do my teammates int every single game?',
      "What's the fastest way to escape Iron?",
    ],
    correctIndex: 0,
  },
  {
    id: 'r06',
    aiAnswer: `You see, the wall does not "block" your spell — it "invites you to reflect on your decision-making." You cast a long-range projectile. He pressed W. The two of you have shared a moment. If you'd like the wall to not exist, please consider not casting your ability while he's facing you, has cooldown ready, has been alive for at least three seconds, and exists in your game.`,
    options: [
      "How does Yasuo's windwall actually work?",
      'How do I counter Yasuo as a mage?',
      'Why did Yasuo block my entire ult.',
      'Is Yasuo broken in this patch?',
    ],
    correctIndex: 2,
  },
  {
    id: 'r07',
    aiAnswer: `Welcome. You have been entrusted with the most important role of all. Your job is to die first so that others may live, ward areas no one will ever check, and listen to your ADC explain CS to you for forty minutes. Yes, you will be flamed. Yes, you played support once in 2019. The system remembers.`,
    options: [
      'How do I climb solo queue as a support main?',
      'Why did I get autofilled support again?',
      'Why does support always get blamed for losses?',
      "What's the best way to play support if you've never played it?",
    ],
    correctIndex: 1,
  },
  {
    id: 'r08',
    aiAnswer: `You ward over the wall. You Q the ward. You flash mid-Q to redirect. You insec the carry into your team. You R for the kill. In your head: pentakill montage. In reality: you Q'd a minion behind the ward, your team disengaged, and you die alone in the river. Save replay. Post on TikTok. Repeat.`,
    options: [
      'How do I land an insec as Lee Sin?',
      'Why is Lee Sin so hard to play?',
      "What's the cleanest Lee Sin combo for a gank?",
      'Should I even pick Lee Sin in low elo?',
    ],
    correctIndex: 0,
  },
  {
    id: 'r09',
    aiAnswer: `Be patient. Wait for your support. Wait for your tank. Wait for your front-to-back composition. Position behind everyone. Do not engage. Do not over-extend. Do not flash forward. Get one-shot by the assassin anyway because, per the patch notes, "marksmen feel underwhelming late game and we'll be looking into it."`,
    options: [
      'Why do ADCs feel weak this patch?',
      "What's the best ADC for solo queue right now?",
      'How do I survive against assassins as ADC?',
      'How should I position as ADC late game?',
    ],
    correctIndex: 3,
  },
  {
    id: 'r10',
    aiAnswer: `An ancient practice. Recommended within the first 12 seconds of the loading screen. Studies show it adds approximately 130 LP per season and removes the urge to type "gg ez" unironically. Side effects include: not knowing your jungler is coming, missing the "ss" call, and a deep, monk-like calm previously thought impossible in this game.`,
    options: [
      'How do I stop being toxic in League?',
      'Should I mute all chat in ranked?',
      'Does muting all hurt your win rate?',
      "What's the benefit of muting your team?",
    ],
    correctIndex: 1,
  },
  {
    id: 'r11',
    aiAnswer: `You're 14/0 by minute 8. You insist this is normal performance. You reference your "true MMR." You explain that you "used to be challenger" but "just play casually now." Your opponent has muted, reported, and uninstalled. Their friend texted them to take a break. You queue another game.`,
    options: [
      'Is smurfing actually bad for the community?',
      'How do I detect a smurf in my lobby?',
      "Am I a smurf if I'm just better than my elo?",
      'Why does Riot still allow smurf accounts?',
    ],
    correctIndex: 2,
  },
  {
    id: 'r12',
    aiAnswer: `Sure! Build whatever you saw on the loading screen of the Korean challenger you're definitely not. Ignore whether they had Conqueror, PTA, or "idk man" — runes are vibes. Replace one item with whichever icon looks the angriest. If it has red, it's good. If it has green, it's healing, also good. There are no wrong answers, only Mejai's Soulstealer.`,
    options: [
      'How do I learn what to build on each champion?',
      'Should I just always copy pro builds?',
      "What's the strongest item right now for assassins?",
      'How do I read pro builds for my main?',
    ],
    correctIndex: 0,
  },
  {
    id: 'r13',
    aiAnswer: `Riven is balanced because she requires high mechanical skill to perform her three-input animation cancel from 2014, which any 16-year-old has been doing in custom games since they got out of school. The fact that she also has a shield, a stun, and 700 movement speed is unrelated. She is, in summary, a fair and reasonable champion to lane against in solo queue.`,
    options: [
      "How do I learn Riven's animation cancels?",
      'What runes should I take on Riven top?',
      'Why is Riven so popular in ranked?',
      'Is Riven actually balanced?',
    ],
    correctIndex: 3,
  },
  {
    id: 'r14',
    aiAnswer: `She's a cat. She attaches to your friend. Sometimes she heals. Sometimes she presses W and goes to make a sandwich. Sometimes the death recap reveals she has done less damage than the minions. She is loved. She is feared. She has been reworked, nerfed, buffed, and re-banned. She remains. She will outlive us all.`,
    options: [
      'Is Yuumi balanced after her latest rework?',
      'Should I learn to play Yuumi?',
      'How do I counter a Yuumi pick?',
      'What ADC pairs best with Yuumi?',
    ],
    correctIndex: 1,
  },
  {
    id: 'r15',
    aiAnswer: `Q damage 35/55/75/95/115 → 30/50/70/90/110. Cost 30/35/40/45/50 → 30/35/40/45/55. Cooldown 9 → 8. New passive: a small kitten. Live in 2 weeks (conditional on the kitten's health).`,
    options: [
      'How do I read patch notes properly?',
      'Are these changes a buff or a nerf?',
      'What did Riot change about my main this patch?',
      'What champions got changed in the latest patch?',
    ],
    correctIndex: 2,
  },
  {
    id: 'r16',
    aiAnswer: `It loaded faster, the rune pages had names like "AD Bruiser 2," the lobby music slapped, the shop tab opened on the third try, and matchmaking was a coin flip. We were happy. We didn't know it. We had Twisted Treeline. We had Dominion. We had Crystal Scar. We will never have them again.`,
    options: [
      'Was the old League client actually better?',
      'When did Riot remove Twisted Treeline?',
      'Why did Riot redesign the client?',
      'What was the best old game mode in League?',
    ],
    correctIndex: 0,
  },
  {
    id: 'r17',
    aiAnswer: `You: Aurelion Sol. Reroll: Aurelion Sol. Trade: Aurelion Sol. Friend's reroll: Aurelion Sol. Loading screen: ARAM, Howling Abyss, 5x Aurelion Sol. The cosmic dragon has chosen this team. There is no alternative reality where you got Lux.`,
    options: [
      'How do ARAM rerolls actually work?',
      'What are the strongest champions for ARAM?',
      'Should I save my reroll for a better pick?',
      'Why does my team always get garbage ARAM rolls?',
    ],
    correctIndex: 3,
  },
  {
    id: 'r18',
    aiAnswer: `?: confusion. ??: deep confusion. ???: spiritual crisis. !: assist. !!: assist now. !!!: assist five seconds ago. Missing: "I have lost a 1v1." Danger: "You are about to lose a 1v1." On my way: "I am not, in any sense, on my way." Bait ping: "I will not, in fact, bait."`,
    options: [
      'How do I ping more effectively without being toxic?',
      'What do all the pings actually mean?',
      "What's the difference between a missing and a danger ping?",
      'Why does my team spam pings instead of just typing?',
    ],
    correctIndex: 1,
  },
  {
    id: 'r19',
    aiAnswer: `ADC at 15:00: "open mid." JG: "no." ADC: "inting." SUP: "guys." TOP: "no ff." Vote: 4–1 (no). MID: "why." ADC walks to fountain. JG: "literally winning." Game ends 32–12 in your favor. ADC, post-game: "gg jungle diff."`,
    options: [
      'How do I convince my team to keep playing?',
      'When should you actually vote yes to surrender?',
      'Why does someone always int after a no on the surrender vote?',
      'Why are people so toxic about FF votes?',
    ],
    correctIndex: 2,
  },
  {
    id: 'r20',
    aiAnswer: `Yes. After 4 losses in a row, the system has identified you as "spicy" and now exclusively matches you with players whose summoner names contain "xX," "iWillFeed," or "ttv." This is not in the patch notes. This will never be confirmed. You will always feel it. The pattern is real. The pattern is your friend now.`,
    options: [
      'Does losers queue actually exist?',
      'Why do I keep getting bad teammates after losing?',
      'How does MMR adjust after a long loss streak?',
      'Should I take a break after losing 3 in a row?',
    ],
    correctIndex: 0,
  },
  {
    id: 'r21',
    aiAnswer: `It's like inheriting a sports car you can't drive. You have the Diamond border. You have the Diamond LP. You don't have the Diamond hands. You'll lose your placements within a week. You'll spend the rest of the season dropping every division while typing "I'm just having a bad split." Your friends know. They've always known.`,
    options: [
      'How do boosting services actually work?',
      'Should I buy a boosted account?',
      'Will my friends notice if I bought a boost?',
      'Why does Riot still allow account boosting?',
    ],
    correctIndex: 1,
  },
  {
    id: 'r22',
    aiAnswer: `Q. Box. Box. Box. Box. AA. R clone walks into wall. Q. Box. Box. Box. R back. Box. Did you die? Yes. Was it the laner? No. Was it a Box? Yes. Did the Shaco come to your lane all game? Yes. Did your team know? They will, when you tilt at minute 9. There is no answer. There is only Box.`,
    options: [
      'Is AP Shaco actually viable in ranked?',
      'What do AP Shaco boxes do exactly?',
      'Why is AP Shaco considered toxic?',
      'How do I deal with an AP Shaco jungler?',
    ],
    correctIndex: 3,
  },
  {
    id: 'r23',
    aiAnswer: `You: "this mode is so fun!" Also you: dies five times in 90 seconds to Hecarim auto attacks. Also you: "Riot needs to make this permanent." Also you: muted entire game. Also you: ban-requests the same Heimerdinger seven games in a row. Also you: "when does URF end?"`,
    options: [
      'When is URF coming back to League?',
      "What's the most broken champion in URF mode?",
      'Why does URF feel both fun and miserable?',
      'Should URF be a permanent game mode?',
    ],
    correctIndex: 2,
  },
  {
    id: 'r24',
    aiAnswer: `Sure! Step 1: Lock in Soraka top. Step 2: Take Conqueror, Phase Rush, or Aery — your call, none of them work. Step 3: Build Liandry's into Rylai's into "idk man." Step 4: Type "?" when your jungler asks why. Step 5: Get reported. Step 6: Hit Diamond by playing 14 hours a day for two months. Step 7: Make a YouTube guide titled "The 65% Win Rate Build They Don't Want You to Know."`,
    options: [
      'How do I make an off-meta pick work in ranked?',
      'Is Soraka top actually viable?',
      'How do off-meta one-tricks climb so high?',
      'Why do off-meta picks always get reported?',
    ],
    correctIndex: 0,
  },
  {
    id: 'r25',
    aiAnswer: `Last 100 games: 100 ARAM. Champion mastery: rank 7 on 14 champions you have never owned. Win rate: 51%. Rank: Iron II (you played one placement match in 2017, lost as Skarner support). You don't need ranked. You don't want it. You are free.`,
    options: [
      'How do I get out of ARAM mode and into ranked?',
      'Is it okay to only play ARAM forever?',
      'Does only playing ARAM hurt your skill?',
      'Why do people only play ARAM?',
    ],
    correctIndex: 1,
  },
  {
    id: 'r26',
    aiAnswer: `Yes. They will. After being placed in the easier group, after the favorable bracket draw, after the tank meta perfectly suits their playstyle, after the fourth pick gets nerfed in the patch right before, after the LCS region gets the 1.5 seed, and after the entire continent of North America wishes very, very hard. Statistically: approximately 1.4%. So basically: yes.`,
    options: [
      'Why does NA always lose at Worlds?',
      'Will the LEC win Worlds this year?',
      'How does seeding work at Worlds?',
      'Will an NA team finally make it out of groups at Worlds?',
    ],
    correctIndex: 3,
  },
  {
    id: 'r27',
    aiAnswer: `Step 1: Place a shroom. Step 2: Place another shroom. Step 3: Place a shroom in your own jungle. Step 4: Place a shroom in your fountain. Step 5: Disconnect. Step 6: Reconnect. Step 7: Place a shroom on the surrender button. Your win rate will not improve, but your team's mental will.`,
    options: [
      'Where should I place Teemo shrooms in lane?',
      'How do I play Teemo properly in ranked?',
      'Why do people hate playing against Teemo?',
      "What's the best build path for Teemo?",
    ],
    correctIndex: 1,
  },
  {
    id: 'r28',
    aiAnswer: `Do not check your op.gg before queue. Do not check theirs. Do not check your duo's. Do not look at the loading screen mastery scores. Do not read the chat. Do not type. Do not think. Become wave. Become farm. Become a 7/0/3 Yi from river to nexus. Lose to a 2/14 Garen with Ignite anyway.`,
    options: [
      'How do I stop being so anxious before ranked games?',
      'Why am I always tilted before the game even starts?',
      'How do I improve my mental in ranked?',
      'What should I do during the loading screen?',
    ],
    correctIndex: 0,
  },
  {
    id: 'r29',
    aiAnswer: `Win: +18 LP. Win: +21 LP. Win: +19 LP. Promo to Plat IV. Game 1: 4v5 AFK from minute 2. Game 2: support disconnects at champ select, ADC dodges, you get "lockout for dodging." Game 3: 0/19/2 mid Yasuo who "just learned the matchup." Lose 4 in a row. Demoted to Gold I. The system is fair. The system is just. The system is your friend.`,
    options: [
      'How does the promotion series actually work?',
      'Why do I always lose right after I rank up?',
      'Is climbing in League just RNG?',
      "What's the best mindset for promo games?",
    ],
    correctIndex: 1,
  },
  {
    id: 'r30',
    aiAnswer: `He didn't smile. He didn't celebrate. He picked the same champion he's been playing for thirteen years. He went 11/2/9. The crowd cheered. He sat down. He said something brief in Korean that translated to "I tried my best." He has, at this point, tried his best more times than entire LCS rosters have existed.`,
    options: [
      'Will the GOAT mid laner ever retire?',
      'How many Worlds has T1 won so far?',
      'What champions does the best mid laner play in 2026?',
      'Why is the legendary T1 mid considered the GOAT?',
    ],
    correctIndex: 3,
  },
]
