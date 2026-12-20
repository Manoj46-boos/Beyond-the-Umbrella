/**
 * THE SCRIPT — "Beyond the Umbrella: The Excess Liability Gap".
 * The complete script (excess-liability-gap_script.md), structured as
 * chapters → beats. Every beat carries the exact voiceover text plus the
 * on-screen scene direction from the script's [VISUAL] / [SRC] notes.
 *
 * U scene families (scenes-umbrella.ts):
 *   clauseReveal · clauseStack · reversalStrip · statCards · bigText ·
 *   host · quoteCard · inflationChart · concernSplit · reasonChips ·
 *   coverageTower · dogbiteCard · litFunding · followFormCompare ·
 *   courtTimeline · plainCard · declarationsMismatch · llcDenial ·
 *   entityTable · valuationBars · collectorCards · agreedValueCard ·
 *   fireTimeline · esGrowth · stampCard · skepticPanel · receivableCard ·
 *   tieOutGrid · commentPrompt · endScreen
 */

export interface BeatSpec {
  /** Voiceover text (verbatim from the script) */
  vo: string;
  /** ms of silence after this beat */
  pauseAfter?: number;
  /** scene props; `sceneKey` groups consecutive beats into one continuous scene */
  scene: { type: string; sceneKey: string; [k: string]: unknown };
  /** per-beat vocal direction → TTS rate/pitch offsets */
  voStyle?: 'calm' | 'neutral' | 'urgent' | 'reveal' | 'quote';
  /** a completely different Edge voice for this beat */
  voice?: string;
  /** duck the BGM to near-silence just before this beat's payoff line */
  dropOut?: boolean;
}

export interface ChapterSpec {
  id: string;
  title: string;
  beats: BeatSpec[];
  /** U7: the VO-cache key namespace this chapter occupies (defaults to
   *  its cut-array position). */
  voiceKeyCi?: number;
}

const P = (type: string, sceneKey: string, props: Record<string, unknown> = {}) => ({
  type,
  sceneKey,
  ...props,
});

export const SCRIPT: ChapterSpec[] = [
  // ─────────────────────────────────────────────────────────────────────────────
  // 01 | COLD OPEN — two definitions of "loss" (0:00–0:55)
  // ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'ch1',
    title: 'Two definitions of "loss"',
    beats: [
      {
        vo: 'Here is a definition from an insurance policy. The word is "loss": sums actually paid in the settlement of a claim which the insured was legally obligated to pay as damages, after proper deductions for recoveries and salvage.',
        pauseAfter: 420,
        voStyle: 'calm',
        dropOut: true,
        scene: P('clauseReveal', 'c1-clause', {
          opening: true,
          doc: 'POLICY NO. 23-0006 · EXCESS LIABILITY',
          label: '"LOSS"',
          text: '"sums actually paid in the settlement or satisfaction of a claim which the insured was legally obligated to pay as damages, after making proper deductions for all recoveries and salvage."',
          cite: 'Ohio Casualty v. Patterson-UTI Energy · Tex. Sup. Ct. · Dec 2024',
        }),
      },
      {
        vo: 'And here is the definition from the policy beneath it: "ultimate net loss" — which expressly includes the cost of defending the lawsuit.',
        pauseAfter: 500,
        scene: P('clauseStack', 'c1-clause', {
          opening: true,
          second: {
            label: '"ULTIMATE NET LOSS"',
            text: 'expressly includes the cost of defending the lawsuit.',
          },
        }),
      },
      {
        vo: 'Same company. Same lawsuits. Two policies, stacked. The lower one pays the lawyers. The upper one — sold as "follow form," meaning it copies the policy below — does not.',
        pauseAfter: 480,
        scene: P('clauseStack', 'c1-clause', {
          opening: true,
          second: { label: '"ULTIMATE NET LOSS"', text: 'expressly includes the cost of defending the lawsuit.' },
          paradox: true,
        }),
      },
      {
        vo: 'The policyholder won at trial. Won on appeal. Then lost at the Texas Supreme Court, which read the upper policy\'s own words.',
        pauseAfter: 620,
        voStyle: 'reveal',
        dropOut: true,
        scene: P('reversalStrip', 'c1-reversal', {}),
      },
      {
        vo: 'If you bought excess coverage because it "follows form," this episode is about the distance between those two definitions — and a number in your paperwork you have never been shown.',
        pauseAfter: 700,
        scene: P('host', 'c1-promise', {
          stage: 'spot',
          expression: 'serious', gesture: 'present',
          entrance: 'walk',
          headline: 'The coverage lived\nin the wording.',
          sub: 'This episode reads the clauses, the cases and the data — then ships a ten-minute reconciliation you can run on your own paperwork.',
          kicker: 'BEYOND THE UMBRELLA · THE COLD OPEN',
        }),
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // 02 | ACT ONE — the gap, measured (0:55–4:10)
  // ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'ch2',
    title: 'The gap, measured',
    beats: [
      {
        vo: 'Chubb\'s 2026 Wealth Protection Report surveyed a thousand high-net-worth North Americans. Ninety percent reported more than five million dollars in investable assets. These are people who can afford any protection they choose.',
        pauseAfter: 480,
        scene: P('statCards', 'c2-chubb', {
          sceneTitle: 'The survey, plainly',
          source: 'Chubb 2026 Wealth Protection Report · Beresford Research · n=1,000',
          heroIndex: 1,
          cards: [
            { big: '1,000', label: 'high-net-worth respondents', tone: 'gold' },
            { big: '90%', label: 'hold more than $5M investable', tone: 'gold' },
            { big: '2026', label: 'published December', tone: 'muted' },
          ],
        }),
      },
      {
        vo: 'Seventy-four percent of them carry no excess liability insurance at all.',
        pauseAfter: 760,
        voStyle: 'reveal',
        dropOut: true,
        scene: P('bigText', 'c2-seventyfour', {
          lines: ['74%', 'CARRY NO EXCESS LIABILITY'],
          kicker: 'CHUBB 2026',
        }),
      },
      {
        vo: 'Set that beside the same survey\'s question about verdicts. Nearly three quarters express at least some concern about the size of a judgment. But more than six in ten are only slightly concerned, or not concerned at all. The worry is real, and it is shallow.',
        pauseAfter: 520,
        scene: P('concernSplit', 'c2-concern', {}),
      },
      {
        vo: 'Ask the people who skipped the coverage why, and the two most common answers are not "I forgot." Thirty-four percent say the risk is low. Thirty-three percent say aggressive legal and settlement strategies reduce the need. In other words: it will not happen to me, and if it does, I have good lawyers.',
        pauseAfter: 560,
        scene: P('reasonChips', 'c2-reasons', {}),
      },
      {
        vo: 'Both answers assume a lawsuit is a problem you manage after it arrives, with assets you already hold. So let us test that against how a judgment actually works.',
        pauseAfter: 420,
        voStyle: 'reveal',
        scene: P('host', 'c2-test', {
          stage: 'spot',
          gesture: 'think',
          headline: 'A lawsuit is not managed\nafter it arrives.',
          sub: 'Test the assumption against how a judgment actually works.',
          kicker: 'ACT ONE · THE ASSUMPTION',
        }),
      },
      {
        vo: 'A judgment is not entered against your portfolio. It is entered against you.',
        pauseAfter: 820,
        voStyle: 'reveal',
        dropOut: true,
        scene: P('bigText', 'c2-againstyou', {
          lines: ['ENTERED AGAINST YOU.', 'NOT YOUR PORTFOLIO.'],
        }),
      },
      {
        vo: 'In plain terms: the court names you as the defendant — not your brokerage account, not your LLC. Once a judgment stands against you, your assets become the source of payment. The things you own personally are not behind a wall because they are valuable; they are the wall\'s intended target.',
        pauseAfter: 520,
        scene: P('plainCard', 'c2-plain', {
          headline: 'The defendant is a person',
          body: 'The court names YOU — not your brokerage account, not your LLC. Your assets become the source of payment, subject to execution.',
        }),
      },
      {
        vo: 'That is the stake. A contractor falls from your roof. A guest is injured at your party. Your teenager causes a collision. One serious incident can produce a judgment that reaches past your insurance into the things you spent a lifetime accumulating.',
        pauseAfter: 480,
        scene: P('host', 'c2-stake', {
          stage: 'spot',
          gesture: 'present',
          headline: 'One incident.\nA lifetime of accumulation.',
          sub: 'The judgment reaches past insurance into personal assets.',
          kicker: 'ACT ONE · THE STAKE',
        }),
      },
      {
        vo: 'And the first line of defense is thin. Standard homeowners and auto policies typically cap personal liability between three hundred thousand and five hundred thousand dollars — what your primary policy pays before any umbrella begins. One serious injury can exhaust it.',
        pauseAfter: 480,
        scene: P('coverageTower', 'c2-tower', {}),
      },
      {
        vo: 'Even the minority who bought excess coverage often bought too little. Of the Chubb respondents who carry it, forty-two percent hold limits of three million dollars or less.',
        pauseAfter: 560,
        voStyle: 'reveal',
        scene: P('statCards', 'c2-fortytwo', {
          sceneTitle: 'The buyers, plainly',
          source: 'Chubb 2026 · Section Five',
          cards: [
            { big: '42%', label: 'of carriers hold $3M or less', tone: 'down' },
            { big: '$3M', label: 'the modern ceiling they bought', tone: 'gold' },
            { big: '6 IN 10', label: 'slightly concerned — or not at all', tone: 'muted' },
          ],
        }),
      },
      {
        vo: 'Three million sounds like a great deal of money until you meet the modern verdict. In a Georgia case reported by the brokerage Burns and Wilcox, a jury awarded four point two million dollars to an eighty-two-year-old woman after a dog bite.',
        pauseAfter: 480,
        voStyle: 'reveal',
        scene: P('dogbiteCard', 'c2-dogbite', {
          source: 'Burns & Wilcox case digest · Georgia · 2025–26',
        }),
      },
      {
        vo: 'A dog. Not a plane crash. A dog, and a three-million-dollar policy that would have come up short.',
        pauseAfter: 620,
        voStyle: 'reveal',
        dropOut: true,
        scene: P('bigText', 'c2-dog', {
          lines: ['A DOG.', '$4.2M.'],
        }),
      },
      {
        vo: 'So the gap has nothing to do with affordability. It comes from a mismatch between what people believe protects them and what actually does — and that mismatch keeps widening, because the number on the other side of the equation is moving.',
        pauseAfter: 700,
        scene: P('host', 'c2-mismatch', {
          stage: 'spot',
          gesture: 'heroPresent',
          headline: 'Not affordability.\nA mismatch — and it moves.',
          sub: 'Act Two: why the number on the other side keeps climbing.',
          kicker: 'ACT ONE · THE DIAGNOSIS',
        }),
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // 03 | ACT TWO — why the number keeps moving (4:10–7:50)
  // ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'ch3',
    title: 'Why the number keeps moving',
    beats: [
      {
        vo: 'The reason three million dollars buys less protection every year has a name older than most people think. In 1977, Warren Buffett wrote to Berkshire Hathaway\'s shareholders about a force he called "social inflation" — a broadening definition by society and juries of what is covered by insurance policies.',
        pauseAfter: 560,
        voStyle: 'quote',
        scene: P('quoteCard', 'c3-buffett', {
          kicker: 'BERKSHIRE HATHAWAY · 1977 CHAIRMAN\'S LETTER',
          lines: ['"Social inflation" — a broadening definition by society and juries of what is covered by insurance policies.'],
          icon: 'seal',
        }),
      },
      {
        vo: 'He was describing juries\' tendency to treat a policy not as a contract with a limit but as a pool of money that ought to answer for a wrong. Fifty years later, the actuaries have put numbers on it.',
        pauseAfter: 420,
        scene: P('host', 'c3-pool', {
          stage: 'spot',
          gesture: 'present',
          headline: 'Not a contract.\nA pool of money.',
          sub: 'Fifty years later, the actuaries have measured it.',
          kicker: 'ACT TWO · SOCIAL INFLATION',
        }),
      },
      {
        vo: 'AM Best examined the line that captures umbrella and excess liability — "other liability, occurrence." Over the last decade, loss severity on that line rose an average of eleven point one percent a year, against general economic inflation of about two point seven percent.',
        pauseAfter: 560,
        scene: P('inflationChart', 'c3-ambest', {
          source: 'AM Best · Best\'s Special Report: Social Inflation · May 2024',
        }),
      },
      {
        vo: 'In plain terms: the cost of the claims your umbrella pays has climbed roughly four times faster than the cost of everything else. For a family that set its coverage once and never revisited it, the protection has quietly shrunk while the premium stayed flat.',
        pauseAfter: 560,
        scene: P('plainCard', 'c3-fourx', {
          headline: 'Four times faster',
          body: 'Claim costs +11.1% a year against 2.7% general inflation. Coverage set once quietly shrinks while the premium stays flat.',
          tone: 'down',
        }),
      },
      {
        vo: 'The headline version is the "nuclear verdict" — a jury award above ten million dollars. The U.S. Chamber\'s Institute for Legal Reform counts a near four-hundred-percent increase in verdicts above one hundred million since 2013. The cultural engines are familiar: income inequality, plaintiff attorneys anchoring juries with enormous opening demands, and lawyer advertising — permitted since Bates versus State Bar of Arizona in 1977 — keeping the plaintiff bar aggressive.',
        pauseAfter: 560,
        scene: P('statCards', 'c3-nuclear', {
          sceneTitle: 'The headline register',
          source: 'U.S. Chamber ILR, Nuclear Verdicts 2024 · Gen Re 2021 · Bates v. State Bar, 433 U.S. 350',
          cards: [
            { big: '+400%', label: 'verdicts above $100M since 2013', tone: 'down' },
            { big: 'ANCHORING', label: 'enormous opening demands', tone: 'gold' },
            { big: '1977', label: 'lawyer advertising permitted', tone: 'muted' },
          ],
        }),
      },
      {
        vo: 'Behind those numbers sits an industry most policyholders never see: third-party litigation funding. Outside investors pay a plaintiff\'s legal costs for a share of the award — and if the case loses, the plaintiff owes nothing. Swiss Re Institute estimated roughly seventeen billion dollars invested globally in 2020, more than half in the United States.',
        pauseAfter: 560,
        scene: P('litFunding', 'c3-tplf', {
          source: 'Swiss Re Institute · US litigation funding and social inflation · Dec 2021',
        }),
      },
      {
        vo: 'Plainly: someone else is paying for the lawsuit against you, and they only get paid if they win big. The pressure to settle early and cheaply disappears. The other side is no longer a person with a grievance and a legal bill; it is a funded position held by investors who can afford to wait.',
        pauseAfter: 560,
        voStyle: 'reveal',
        scene: P('host', 'c3-funded', {
          stage: 'spot',
          gesture: 'serious',
          expression: 'serious',
          headline: 'Someone else pays\nfor the lawsuit against you.',
          sub: 'They only get paid if they win big — so the pressure to settle disappears.',
          kicker: 'ACT TWO · THE FUNDED POSITION',
        }),
      },
      {
        vo: 'Now, this channel has to correct a claim that circulates widely, because getting it wrong changes what you should buy. The popular story is that social inflation is a nuclear-verdict problem — that only the monster cases inflate, and if you are not a corporation, you are fine.',
        pauseAfter: 480,
        scene: P('host', 'c3-correction', {
          stage: 'spot',
          gesture: 'think',
          headline: 'A correction —\nbefore it costs you.',
          sub: 'The popular story: only the monster cases inflate. The data says otherwise.',
          kicker: 'THE SELF-CORRECTION · USED ONCE',
        }),
      },
      {
        vo: 'A 2026 study by Fung, Ma, Peng and Yang, using a large database of U.S. verdicts and settlements from 2009 to 2024, finds the opposite: social inflation lifts moderate losses in much the same way it lifts nuclear ones. Verdict severity more than doubled between 2020 and 2024, and the effect is stronger in states without tort caps or litigation-funding regulation.',
        pauseAfter: 560,
        voStyle: 'reveal',
        scene: P('inflationChart', 'c3-arxiv', {
          arxiv: true,
          source: 'Fung, Ma, Peng & Yang · arXiv:2605.27265 · May 2026',
        }),
      },
      {
        vo: 'In plain terms: the tide is rising across the whole harbor, not just under the biggest ships. You do not need a headline verdict to outgrow a three-million-dollar limit; an ordinary serious injury, in an ordinary courtroom, is now expensive enough to do it.',
        pauseAfter: 560,
        voStyle: 'reveal',
        dropOut: true,
        scene: P('bigText', 'c3-tide', {
          lines: ['THE TIDE RISES', 'ACROSS THE WHOLE HARBOR.'],
        }),
      },
      {
        vo: 'So the question is no longer whether to buy more coverage. It is whether the coverage you buy says what you think it says — and that is where the paperwork starts to matter more than the limit.',
        pauseAfter: 760,
        scene: P('host', 'c3-paperwork', {
          stage: 'spot',
          gesture: 'present',
          headline: 'Not whether to buy.\nWhat it actually says.',
          sub: 'Act Three: follow form — the clause that decides whether your umbrella pays.',
          kicker: 'ACT TWO · THE REAL QUESTION',
        }),
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // 04 | ACT THREE — follow form (7:50–11:50)
  // ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'ch4',
    title: 'Follow form',
    beats: [
      {
        vo: 'Start with the distinction the industry sells you, because the two products are not interchangeable. An excess liability policy is "follow form": it adopts the terms, conditions and exclusions of the policy beneath it, and its only job is to raise the limit. If the primary policy excludes a claim, the excess policy excludes it too.',
        pauseAfter: 520,
        scene: P('followFormCompare', 'c4-compare', {}),
      },
      {
        vo: 'A personal umbrella does something different. It raises the limit and broadens the scope, picking up claims the underlying policies exclude — libel, slander, invasion of privacy, false arrest. That broader grant is why the umbrella is the product most often sold to wealthy households, and why Chubb\'s respondents rank defamation among their top concerns.',
        pauseAfter: 520,
        scene: P('followFormCompare', 'c4-compare', { umbrella: true }),
      },
      {
        vo: 'An excess policy is not broader coverage. It is a higher limit.',
        pauseAfter: 680,
        voStyle: 'reveal',
        dropOut: true,
        scene: P('bigText', 'c4-excess', {
          lines: ['NOT BROADER COVERAGE.', 'A HIGHER LIMIT.'],
        }),
      },
      {
        vo: 'Said plainly: excess makes the wall taller; umbrella makes it wider as well as taller. If you own the things that generate defamation claims — a public profile, a board seat, a family name in the press — the width matters as much as the height.',
        pauseAfter: 480,
        scene: P('plainCard', 'c4-wall', {
          headline: 'Taller vs wider',
          body: 'Excess makes the wall taller. Umbrella makes it wider as well as taller. If your life generates defamation claims, width matters as much as height.',
        }),
      },
      {
        vo: 'But "follow form" sounds like a guarantee, and it is not. Return to the case from the opening.',
        pauseAfter: 420,
        voStyle: 'reveal',
        scene: P('host', 'c4-return', {
          stage: 'spot',
          gesture: 'present',
          headline: '"Follow form"\nis not a guarantee.',
          sub: 'Patterson-UTI: two wins, then the reversal that rewrote the reading.',
          kicker: 'ACT THREE · THE REVERSAL',
        }),
      },
      {
        vo: 'Patterson-UTI Energy, the drilling contractor, faced several lawsuits. Its tower had underlying coverage, and above it an excess policy from Ohio Casualty on a follow-form basis. The underlying policies covered "ultimate net loss," expressly including defense costs. The Ohio Casualty policy covered "loss" — sums paid in settlement as damages, after deductions for recoveries and salvage.',
        pauseAfter: 480,
        scene: P('courtTimeline', 'c4-patterson', { setup: true }),
      },
      {
        vo: 'Defense costs and settlements exhausted the underlying insurance. Ohio Casualty paid its share of the settlements but refused to reimburse the defense costs — the fees Patterson paid its own attorneys.',
        pauseAfter: 480,
        scene: P('courtTimeline', 'c4-patterson', { dispute: true }),
      },
      {
        vo: 'Patterson sued, and won. The trial court found for the policyholder; the appellate court affirmed: the excess policy followed form, therefore it covered defense expenses. Two courts agreed with the reading every policyholder assumes.',
        pauseAfter: 480,
        scene: P('courtTimeline', 'c4-patterson', { wins: true }),
      },
      {
        vo: 'Then the Texas Supreme Court reversed, and rendered judgment for Ohio Casualty.',
        pauseAfter: 760,
        voStyle: 'reveal',
        dropOut: true,
        scene: P('courtTimeline', 'c4-patterson', { reversed: true }),
      },
      {
        vo: 'The court "emphatically rejected" the idea that it must read the underlying policy first. It started with the excess policy\'s own text. "Follow form," it explained, can adopt the underlying terms in full — or differently, with unique terms. Here the excess policy confined coverage to sums paid to an adverse party; it did not cover fees the insured paid its own attorneys.',
        pauseAfter: 520,
        scene: P('clauseStack', 'c4-reading', {
          doc: 'TEX. SUP. CT. · NO. 23-0006',
          label: 'THE COURT\'S READING',
          text: 'Its own wording excluded defense costs — the underlying duty did not bind it.',
          cite: 'Ohio Casualty Ins. Co. v. Patterson-UTI Energy Inc. · Dec 2024',
          paradox: true,
        }),
      },
      {
        vo: 'In ordinary language: "follow form" means "we copy the wording," not "we pay whatever the company below pays." When the wording differs, the wording wins. For a family, the lawsuit itself — years of lawyers, experts, depositions — can be the largest bill you face, and the layer you bought may not pay a dollar of it. You could win the case and still fund your own defense.',
        pauseAfter: 640,
        scene: P('plainCard', 'c4-wordingwins', {
          headline: 'The wording wins',
          body: '"Follow form" means "we copy the wording" — not "we pay what the company below pays." You could win the case and still fund your own defense.',
          tone: 'down',
        }),
      },
      {
        vo: 'Two more clauses decide whether your tower responds. The first is the exhaustion clause — the trigger for the excess layer. The default, from the 1928 case Zeig versus Massachusetts Bonding, is that the excess attaches once a settlement or judgment establishes liability above the underlying limit, even if the underlying insurer has not paid that limit in full cash. But some insurers require exhaustion "by actual payment." If your primary insurer fails and pays only part of its limit through a guaranty fund, that wording can let the excess insurer argue the trigger was never met.',
        pauseAfter: 560,
        scene: P('plainCard', 'c4-exhaustion', {
          headline: '"Exhausted" — which meaning?',
          body: 'Default (Zeig, 1928): the limit is used up by settlement or judgment. Elsewhere: the cash actually arrived. The difference can leave millions uncovered when the company below you fails.',
          tone: 'neutral',
          wide: true,
        }),
      },
      {
        vo: 'The second is the duty to defend. Many assume that once the underlying limit is spent, the umbrella automatically takes over the defense. It does not, unless the policy says so. Some umbrellas pay only the final judgment and leave the defense below; others "drop down" to defend, but only after you fund a self-insured retention — a deductible-like amount, common for defamation claims no underlying policy covers.',
        pauseAfter: 560,
        scene: P('plainCard', 'c4-defense', {
          headline: 'Who pays your lawyers?',
          body: 'Unless the policy says so, the umbrella pays the judgment — not the defense. Some "drop down" only after you fund a self-insured retention first.',
          tone: 'neutral',
          wide: true,
        }),
      },
      {
        vo: 'So the limit is the easy number; the clauses are the real coverage. And one more gap has nothing to do with wording — it has to do with whose name is on the policy at all.',
        pauseAfter: 760,
        voStyle: 'reveal',
        dropOut: true,
        scene: P('bigText', 'c4-close', {
          lines: ['THE LIMIT IS EASY.', 'THE CLAUSES ARE THE COVERAGE.'],
        }),
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // 05 | ACT FOUR — the named insured (11:50–15:00)
  // ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'ch5',
    title: 'The named insured',
    beats: [
      {
        vo: 'Here is the gap nobody reads, because it is not a clause — it is a name. A liability policy covers the parties listed as "named insureds" on the declarations page. When a couple buys a personal umbrella, the named insureds are usually the two of them, and the policy answers for their personal activities and personally owned property.',
        pauseAfter: 520,
        scene: P('declarationsMismatch', 'c5-declarations', {}),
      },
      {
        vo: 'But wealthy families rarely hold everything in their own names. A house sits in an LLC; rentals sit in a family limited partnership; assets sit in an irrevocable trust. These structures segregate liability, manage the estate, move wealth to the next generation.',
        pauseAfter: 480,
        scene: P('declarationsMismatch', 'c5-declarations', { structures: true }),
      },
      {
        vo: 'Here is the trap. An entity is a separate legal person. If the LLC owns the house, the LLC — not you — is the owner. If the LLC is not a named insured on your umbrella, a claim arising from that house is not a claim against a named insured, and the policy does not respond. The structure you built to contain liability has placed the asset outside your coverage.',
        pauseAfter: 640,
        voStyle: 'reveal',
        dropOut: true,
        scene: P('declarationsMismatch', 'c5-declarations', { trap: true }),
      },
      {
        vo: 'A case described by the specialist broker Venbrook makes it concrete. A homeowner placed five luxury properties into an LLC to contain liability. A claim was filed against one. The umbrella denied coverage — not because the claim was excluded, not because the limit was low, but because the LLC that legally owned the property was not a named insured.',
        pauseAfter: 640,
        voStyle: 'reveal',
        dropOut: true,
        scene: P('llcDenial', 'c5-venbrook', {
          source: 'Venbrook · The Hidden Gaps in High-Net-Worth Insurance',
        }),
      },
      {
        vo: 'In plain terms: the family did everything the asset-protection playbook says, and the policy did not know the entity existed. The family pays the entire loss out of pocket, on a property it believed was twice protected — and discovers it was protected by neither.',
        pauseAfter: 520,
        scene: P('host', 'c5-twice', {
          stage: 'spot',
          gesture: 'serious',
          expression: 'serious',
          headline: 'Twice protected.\nActually neither.',
          sub: 'The lawyer and the broker never compared notes.',
          kicker: 'ACT FOUR · THE REVERSAL',
        }),
      },
      {
        vo: 'The fix is mechanical. Every entity that owns an asset capable of generating a liability — the holding company, the real-estate LLC, the family partnership, the trust — must be added as a named insured, by endorsement. The named-insured list must match the legal title. Where title and policy disagree, the policy wins, and the gap is yours.',
        pauseAfter: 520,
        scene: P('entityTable', 'c5-table', {}),
      },
      {
        vo: 'One more category hides in plain sight: the people who work for you. Standard homeowners policies provide minimal or no coverage for lawsuits by domestic employees. A household with a nanny, a chef, a driver, an estate manager is an employer, and employment claims need a dedicated employment-practices policy. The family that insures the house but not the employment relationship has insured the building and left the people uninsured.',
        pauseAfter: 560,
        scene: P('host', 'c5-household', {
          stage: 'spot',
          gesture: 'present',
          headline: 'Insured the building.\nUninsured the people.',
          sub: 'Domestic employees make you an employer — employment claims need their own policy.',
          kicker: 'ACT FOUR · THE HOUSEHOLD',
        }),
      },
      {
        vo: 'Notice what every failure here shares: the limit was not the problem; the alignment was — wording against underlying policy, named insured against legal title. The task is to reconcile what you own against what is covered. And the next mismatch concerns numbers that have quietly drifted apart, not names.',
        pauseAfter: 720,
        scene: P('host', 'c5-alignment', {
          stage: 'spot',
          gesture: 'heroPresent',
          headline: 'The limit was never\nthe problem.',
          sub: 'Alignment was. Reconcile what you own against what is covered.',
          kicker: 'ACT FOUR · THE PATTERN',
        }),
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // 06 | ACT FIVE — valuation drift (15:00–18:30)
  // ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'ch6',
    title: 'Valuation drift',
    beats: [
      {
        vo: 'The second mismatch is between what an asset is worth and what the policy says it is worth. The industry calls the widening distance "valuation drift," and for wealthy households it is structural. A custom-built home is the clearest case: its replacement cost — rebuilding with the same architect, finishes and specialized labor — routinely runs twenty to thirty percent above market value.',
        pauseAfter: 520,
        scene: P('valuationBars', 'c6-bars', {}),
      },
      {
        vo: 'Gallagher\'s 2026 private-client report describes what is happening now: AI-enhanced property modeling is exposing "pernicious gaps" in replacement-cost estimates, particularly for architecturally unique homes. Reinspections are pushing replacement values upward, often significantly. Underinsurance, in Gallagher\'s words, "remains one of the most pervasive challenges in the segment."',
        pauseAfter: 520,
        scene: P('valuationBars', 'c6-bars', { gallagher: true, source: 'Gallagher Private Client State of the Market Report 2026 — US Edition' }),
      },
      {
        vo: 'Plainly: the computers have gotten better at estimating what your house costs to rebuild, and the estimates come in higher than the number on your policy. A family that insured at the purchase price and never updated can discover, after a total loss, that the policy funds a standard house where a custom one stood.',
        pauseAfter: 520,
        voStyle: 'reveal',
        scene: P('plainCard', 'c6-standard', {
          headline: 'The policy funds a standard house',
          body: 'Insured at the purchase price, never updated. After a total loss: the payout builds a standard house where a custom one stood.',
          tone: 'down',
        }),
      },
      {
        vo: 'Collections drift faster, because they appreciate. Chubb found sixty-four percent of collectors hold collections worth more than five hundred thousand dollars. Standard homeowners policies cap valuables at sub-limits that are almost decorative — a few thousand for a room of jewelry, a couple of thousand for a single work of art — and often exclude items on loan, in transit, or stored off-site.',
        pauseAfter: 520,
        scene: P('collectorCards', 'c6-collectors', {}),
      },
      {
        vo: 'The misconception is measurable. In Chubb\'s July 2026 survey of young luxury collectors, seventy-eight percent buy for investment, yet more than half remain uninsured, and forty-six percent of the uninsured mistakenly believe their homeowners policy provides adequate valuables coverage. These are people treating objects as an asset class while insuring them as household goods.',
        pauseAfter: 560,
        scene: P('collectorCards', 'c6-collectors', { young: true, source: 'Chubb · July 16, 2026 collector survey' }),
      },
      {
        vo: 'The specialized answer is a mechanism: agreed value. Instead of arguing about worth after a loss, an agreed-value policy fixes the settlement figure in advance, on a professional appraisal done before the loss. Total loss pays the agreed amount, no depreciation. The discipline is to refresh the appraisal every three to five years so the agreed number does not itself drift.',
        pauseAfter: 480,
        scene: P('agreedValueCard', 'c6-agreed', {}),
      },
      {
        vo: 'Around it sit the features a real collection needs: blanket coverage for the whole collection and new acquisitions; all-risk, worldwide protection that follows items into transit and to exhibitions; and a clause for the diminished value of a set when one piece of a triptych is lost. The collector who schedules the painting but not the triptych has insured the canvas and uninsured the work.',
        pauseAfter: 480,
        scene: P('host', 'c6-triptych', {
          stage: 'spot',
          gesture: 'present',
          headline: 'Scheduled the painting.\nUninsured the work.',
          sub: 'Blanket, all-risk, worldwide — and the set clause.',
          kicker: 'ACT FIVE · THE MECHANISMS',
        }),
      },
      {
        vo: 'For the catastrophe side there is a newer tool. Parametric insurance pays automatically when an objective trigger is met — a satellite detects fire within a set distance, a hurricane reaches a defined wind speed — rather than waiting for an adjuster. It supplements indemnity coverage; it is rapid liquidity while the traditional claim grinds forward. Plainly: a policy that pays on a measurement, not an argument.',
        pauseAfter: 640,
        voStyle: 'reveal',
        dropOut: true,
        scene: P('bigText', 'c6-parametric', {
          lines: ['PAYS ON A MEASUREMENT.', 'NOT AN ARGUMENT.'],
        }),
      },
      {
        vo: 'Which brings us to where the traditional market has stopped arguing altogether — and stopped writing.',
        pauseAfter: 700,
        scene: P('host', 'c6-frontier', {
          stage: 'spot',
          gesture: 'pointR',
          headline: 'Where the market\nstopped writing.',
          sub: 'Act Six: the date-stamped events that moved the credit risk onto the buyer.',
          kicker: 'ACT FIVE · THE FRONTIER',
        }),
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // 07 | ACT SIX — the market that stopped writing (18:30–22:20)
  // ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'ch7',
    title: 'The market that stopped writing',
    beats: [
      {
        vo: 'On the seventh of January, 2025, the Palisades fire started in the hills above Los Angeles; the Eaton fire followed the same day. By the time they were contained, sixteen thousand two hundred and forty-nine structures had been destroyed.',
        pauseAfter: 520,
        scene: P('fireTimeline', 'c7-fires', {}),
      },
      {
        vo: 'Gallagher Re puts the insured losses at roughly forty billion dollars — the largest wildfire loss ever recorded. The California FAIR Plan, the state\'s insurer of last resort, estimated its own loss at about four billion dollars. In 2025 a one-billion-dollar assessment was levied on member insurers to replenish it — an assessment whose legality was then challenged in court.',
        pauseAfter: 560,
        scene: P('fireTimeline', 'c7-fires', { losses: true }),
      },
      {
        vo: 'In plain terms: the backstop for people who cannot get insurance itself needed a backstop. The insurer of last resort ran short and passed the bill to the rest of the market. For a homeowner non-renewed onto the FAIR Plan believing it was the safe option, the fire revealed a hole in the safety net.',
        pauseAfter: 560,
        voStyle: 'reveal',
        scene: P('plainCard', 'c7-backstop', {
          headline: 'The backstop needed a backstop',
          body: 'The FAIR Plan ran short — and passed the bill to the rest of the market. The safety net had a hole, and January 2025 showed it.',
          tone: 'down',
        }),
      },
      {
        vo: 'This is the supply side of the gap. Major admitted carriers have pulled back from wildfire, flood and coastal-storm markets — California, Florida, New York, Louisiana, Texas. HUB\'s 2026 survey found seventy-seven percent of high-net-worth respondents struggling to secure adequate property insurance. The capacity did not vanish; it moved.',
        pauseAfter: 520,
        scene: P('statCards', 'c7-hub', {
          sceneTitle: 'The pull-back, plainly',
          source: 'HUB International · 2026 High-Net-Worth Survey · Dec 2025',
          cards: [
            { big: '77%', label: 'struggle to secure adequate cover', tone: 'down' },
            { big: '5 STATES', label: 'CA · FL · NY · LA · TX', tone: 'gold' },
            { big: 'MOVED', label: 'the capacity did not vanish', tone: 'muted' },
          ],
        }),
      },
      {
        vo: 'It moved into the Excess and Surplus market, now a primary channel for a significant share of high-net-worth clients in exactly those states. Gallagher\'s data shows E&S residential premium reaching about three point nine six billion dollars in 2024, up thirty-one point eight percent in a year, with policy count up twenty-two percent.',
        pauseAfter: 520,
        scene: P('esGrowth', 'c7-es', {
          source: 'Gallagher 2026 · E&S growth table · $3.96B · +31.8% · items +22.1%',
        }),
      },
      {
        vo: 'But E&S trades access for a protection most policyholders do not know they are giving up. An admitted insurer is licensed by the state, its rates and forms approved, and if it fails a state guaranty fund pays eligible claims, typically up to three hundred thousand to five hundred thousand dollars. A surplus-lines insurer is not licensed where it sells, sets its own rates and wording, and is explicitly excluded from the guaranty fund.',
        pauseAfter: 560,
        scene: P('followFormCompare', 'c7-admitted', { esMode: true }),
      },
      {
        vo: 'California law requires every such policy to carry a disclosure — section 1764.1 — stating the insurer is not licensed by the state, that the policy is not protected by the California Insurance Guarantee Association or any other guarantee fund, and, in the statute\'s words, that "these funds will not pay your claims or protect your assets if the insurer becomes insolvent."',
        pauseAfter: 640,
        voStyle: 'reveal',
        dropOut: true,
        scene: P('stampCard', 'c7-stamp', {
          stamp: 'NOT PROTECTED',
          sub: 'Cal. Ins. Code §1764.1 · the disclosure every E&S policy must carry',
          source: 'California Insurance Code §1764.1',
        }),
      },
      {
        vo: 'Plainly: if your E&S carrier fails, there is no state line behind it; you are a creditor in a bankruptcy court, hoping. The family that moved to a non-admitted carrier to keep its home insured has become the guaranty fund it no longer has.',
        pauseAfter: 560,
        voStyle: 'reveal',
        scene: P('host', 'c7-creditor', {
          stage: 'spot',
          gesture: 'serious',
          expression: 'serious',
          headline: 'You have become\nthe guaranty fund.',
          sub: 'If the carrier fails, you are a creditor in a bankruptcy court, hoping.',
          kicker: 'ACT SIX · THE CREDIT RISK',
        }),
      },
      {
        vo: 'So due diligence shifts from the regulator to you. The tool is the A.M. Best financial-strength rating: below "Excellent" warrants scrutiny, "Fair" is risky. Read it before you sign and re-read it annually. The placement also costs more — surplus-lines taxes and stamping fees add several percentage points.',
        pauseAfter: 520,
        scene: P('plainCard', 'c7-rating', {
          headline: 'Diligence moves to you',
          body: 'A.M. Best financial-strength rating: below "Excellent" warrants scrutiny; "Fair" is risky. Read before you sign, re-read annually — and budget the surplus-lines taxes and stamping fees.',
        }),
      },
      {
        vo: 'The liability side is tightening too. Carriers often require underlying auto limits of five hundred thousand to a million before writing an umbrella; capacity above twenty-five million remains tight. In California the common workaround is the FAIR Plan plus a difference-in-conditions policy layered over it. The household wanting fifty million of liability cover may be sold twenty-five, and only after raising every underlying limit and accepting a carrier it has never heard of.',
        pauseAfter: 560,
        scene: P('coverageTower', 'c7-tightening', { tightening: true }),
      },
      {
        vo: 'The market continues to protect wealth — but on repriced terms, narrower limits, and with the credit risk moved onto the buyer. Which raises the honest question this episode has been circling: given all of that, is buying more coverage actually the rational move?',
        pauseAfter: 760,
        voStyle: 'reveal',
        dropOut: true,
        scene: P('bigText', 'c7-question', {
          lines: ['THE RATIONAL MOVE —', 'IS BUYING MORE?'],
        }),
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // 08 | ACT SEVEN + CODA — the case against, and the Coverage Tie-Out (22:20–28:30)
  // ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'ch8',
    title: 'The case against — and the tie-out',
    beats: [
      {
        vo: 'The case against buying more. Let the skeptic make the strongest version, because it is not foolish.',
        pauseAfter: 420,
        voStyle: 'calm',
        scene: P('skepticPanel', 'c8-skeptic', {}),
      },
      {
        vo: 'First, the panic is overstated. The same 2026 study that corrected the nuclear-verdict story shows the extreme tail is not inflating faster than the middle. A rational principal does not insure against the newspaper.',
        pauseAfter: 480,
        scene: P('skepticPanel', 'c8-skeptic', { first: true }),
      },
      {
        vo: 'Second, the entities do real work. An irrevocable trust, a properly maintained LLC, a family partnership genuinely separate assets from personal creditors, and for a family with enough liquid wealth a judgment reaching only personally held assets may be absorbable. Self-insurance is a legitimate strategy at a certain balance-sheet size.',
        pauseAfter: 480,
        scene: P('skepticPanel', 'c8-skeptic', { second: true }),
      },
      {
        vo: 'Third, look at what you are buying. High-limit capacity is increasingly written by non-admitted carriers with no guaranty backstop. The premium reflects social inflation climbing at eleven percent a year. You are paying a rising price to transfer risk to a balance sheet that may be weaker than your own. Why, the skeptic asks, rent protection from a counterparty you would not lend to?',
        pauseAfter: 560,
        scene: P('skepticPanel', 'c8-skeptic', { third: true }),
      },
      {
        vo: 'That is the argument at full strength. The reply is not that the skeptic is wrong about everything, but that the skeptic is answering a different question.',
        pauseAfter: 480,
        voStyle: 'reveal',
        scene: P('host', 'c8-reply', {
          stage: 'spot',
          gesture: 'think',
          headline: 'A different question.',
          sub: 'The entities protect assets from creditors — not the person from a judgment.',
          kicker: 'THE REPLY',
        }),
      },
      {
        vo: 'The entities protect assets from creditors. They do not protect the person from a judgment, nor the assets inside the entity from a claim arising out of the entity\'s own property — unless the entity is a named insured. The Venbrook case is a family that believed the structure was enough and discovered the policy was not. Self-insurance is a strategy; "I assume I am covered" is not.',
        pauseAfter: 520,
        scene: P('host', 'c8-assume', {
          stage: 'spot',
          gesture: 'present',
          headline: '"I assume I am covered"\nis not a strategy.',
          sub: 'Self-insurance works only if structure and policy are reconciled.',
          kicker: 'THE REPLY · THE ASSUMPTION',
        }),
      },
      {
        vo: 'And the broad-shift finding cuts the other way. If moderate verdicts inflate too, the three-million-dollar limit is eroded by ordinary claims, not just nuclear ones. The data the skeptic cites to dismiss the panic is the data that condemns the low limit.',
        pauseAfter: 520,
        scene: P('plainCard', 'c8-condemns', {
          headline: 'The data cuts both ways',
          body: 'If moderate verdicts inflate too, ordinary claims — not nuclear ones — erode the $3M limit. The skeptic\'s own data condemns the low limit.',
          tone: 'down',
        }),
      },
      {
        vo: 'Which reframes what insurance is on a wealthy balance sheet. Gallagher\'s Laila Brabander calls it "a cornerstone of wealth preservation and legacy building." The precise way to say it: your insurance is not an asset. It is a claim on someone else\'s balance sheet.',
        pauseAfter: 640,
        voStyle: 'reveal',
        dropOut: true,
        scene: P('receivableCard', 'c8-receivable', {}),
      },
      {
        vo: 'In balance-sheet terms: you are buying a contingent receivable — a promise to pay, from a specific company, under specific wording, if a specific trigger is met. Its value depends on the wording, the named insured, and the credit of the counterparty. A policy that fails any of the three is not protection at any price.',
        pauseAfter: 520,
        scene: P('receivableCard', 'c8-receivable', { terms: true }),
      },
      {
        vo: 'So the rational move is neither "buy more" nor "buy nothing." It is: know exactly what you hold, against exactly what you own, from exactly whom. And that is a ten-minute task with two pieces of paper.',
        pauseAfter: 560,
        voStyle: 'reveal',
        scene: P('host', 'c8-tenminutes', {
          stage: 'spot',
          gesture: 'heroPresent',
          headline: 'Ten minutes.\nTwo pieces of paper.',
          sub: 'The artifact of this episode — the Coverage Tie-Out.',
          kicker: 'THE CODA · THE ARTIFACT',
        }),
      },
      {
        vo: 'The two pieces of paper are your policy declarations pages and your entity schedule — the list, from your estate attorney, of every trust, LLC and partnership that holds an asset. Here is the artifact: the Coverage Tie-Out. Think of it as a reconciliation — the exercise an accountant runs to make two sets of books agree.',
        pauseAfter: 520,
        scene: P('tieOutGrid', 'c8-tieout', {
          opening: true,
        }),
      },
      {
        vo: 'Left column: every asset that can generate a liability, listed with its legal title holder. Right column: the named insureds on each policy, the limit, and the current rebuild or appraised value. Then draw the lines. Three checks per asset. One: does the title holder appear as a named insured? Two: does the limit meet or exceed current value? Three: does the excess layer\'s wording actually follow the policy beneath it?',
        pauseAfter: 560,
        scene: P('tieOutGrid', 'c8-tieout', { opening: true, checks: true }),
      },
      {
        vo: 'Every line that fails a check is a gap. Add up the value of the assets on failed lines. That total is your unreconciled surface — the portion of your balance sheet not covered as you believe it is. It takes about ten minutes, requires no new purchase, and produces a number almost no one in a wealthy household has been shown.',
        pauseAfter: 640,
        voStyle: 'reveal',
        scene: P('tieOutGrid', 'c8-tieout', { opening: true, checks: true, total: true }),
      },
      {
        vo: 'Return to where we started: two definitions of "loss," one above the other, and a policyholder who won twice before the highest court read the upper policy\'s own words. The insurer behaved exactly as the contract allowed. The tie-out is the habit of reading those lines before a court reads them for you.',
        pauseAfter: 560,
        scene: P('clauseStack', 'c8-callback', {
          doc: 'THE COLD OPEN · REVISITED',
          label: 'TWO DEFINITIONS OF "LOSS"',
          text: '"loss" — excludes defense costs. "ultimate net loss" — expressly includes them. The coverage lived in the wording.',
          cite: 'Ohio Casualty v. Patterson-UTI · the callback',
          paradox: true,
        }),
      },
      {
        vo: 'Two things worth arguing about in the comments, and neither is a request to like the video. First: run the tie-out and post the residual it finds. Not your net worth — just the dollar value of assets whose title does not match a named insured, or whose limit has drifted below value. A number from your own statements, not a guess.',
        pauseAfter: 520,
        scene: P('commentPrompt', 'c8-comment1', {
          question: 'What residual does your tie-out find?',
          sub: 'Post the dollar value — title vs named insured, limit vs value. From your own statements, not a guess.',
        }),
      },
      {
        vo: 'Second, a real trade-off, and I want the cost of your answer. Your California home has been non-renewed. Option one: the FAIR Plan plus a difference-in-conditions wrapper — state-created and financially fragile, as January 2025 showed. Option two: a full-value E&S policy from a non-admitted carrier rated A-minus, with no guaranty fund behind it. Which risk do you keep — the fragile backstop, or the absent one?',
        pauseAfter: 560,
        scene: P('commentPrompt', 'c8-comment2', {
          question: 'Which risk do you keep?',
          sub: 'The fragile backstop (FAIR + DIC) — or the absent one (E&S, A−, no guaranty fund)? And what does your choice cost if the carrier fails?',
        }),
      },
      {
        vo: 'The wealth is not the problem. The paperwork is. And the paperwork, unlike the verdict, is still yours to read.',
        pauseAfter: 900,
        voStyle: 'reveal',
        dropOut: true,
        scene: P('bigText', 'c8-final', {
          lines: ['THE WEALTH IS NOT THE PROBLEM.', 'THE PAPERWORK IS.'],
        }),
      },
      {
        vo: '',
        pauseAfter: 600,
        scene: P('endScreen', 'c8-end', {}),
      },
    ],
  },
];

// ── Upload kit metadata (from the script's packaging notes) ──────────────────
export const TITLE_OPTIONS = [
  'The Excess Liability Gap: Why Wealthy Households Are Underinsured',
  'Follow Form: The Clause That Decides Whether Your Umbrella Pays',
  'The $3 Million Ceiling: Where High-Net-Worth Coverage Actually Stops',
];

export const DESCRIPTION_BODY =
  'Chubb\'s 2026 report: 74% of high-net-worth households carry no excess liability insurance — and 42% of those who do hold $3M or less. This episode reads the actual clauses, cases and data that decide whether a wealthy family\'s coverage pays, and ships a ten-minute reconciliation you can run on your own paperwork.\n\nAlong the way: the Patterson-UTI reversal on "follow form," the five-property LLC denial, social inflation at 11.1% a year, the $17B litigation-funding industry, the LA fires and the FAIR Plan assessment, the E&S guaranty-fund disclosure (§1764.1), and the Coverage Tie-Out — each with its source on screen.';

export const DESCRIPTION_TAIL =
  'Educational content only; not insurance, legal or tax advice. Coverage, wording and market conditions depend on residence, ownership structure and applicable law — consult qualified professionals. Sources are named on screen and below.\n\nFull evidence register: Ohio Casualty v. Patterson-UTI (Tex. 2024) · Chubb 2026 Wealth Protection Report · Burns & Wilcox · Berkshire Hathaway 1977 · AM Best May 2024 · U.S. Chamber ILR · Gen Re · Swiss Re Institute · arXiv:2605.27265 · IRMI · Zeig v. Massachusetts Bonding · Venbrook · Gallagher 2026 · Chubb July 2026 · Cal. DOI Bulletin 2025-4 · NAIC · HUB Dec 2025 · Cal. Ins. Code §1764.1 · A.M. Best.\n\nSubscribe for measured, source-linked breakdowns of how complex wealth actually works →\n\n#Insurance #Umbrella #ExcessLiability #WealthProtection';

export const KEY_SOURCES_LINE =
  'Ohio Casualty v. Patterson-UTI (Tex. 2024) · Chubb 2026 · AM Best 2024 · Swiss Re Institute 2021 · arXiv:2605.27265 · IRMI · Venbrook · Gallagher 2026 · HUB 2025 · Cal. Ins. Code §1764.1';

export const TAGS = [
  'umbrella insurance', 'excess liability', 'high net worth insurance', 'follow form',
  'Patterson-UTI', 'named insured', 'LLC insurance', 'valuation drift', 'agreed value',
  'social inflation', 'litigation funding', 'FAIR Plan', 'E&S insurance', 'guaranty fund',
  'coverage tie-out', 'wealth protection', 'underinsured',
];

export const PINNED_COMMENT =
  'Two questions, both answerable only from your own documents or your own risk appetite — not from opinion.\n1) Run the Coverage Tie-Out (declarations pages + your entity schedule). What residual does it find? Post the number, not your net worth.\n2) Your CA home is non-renewed. FAIR Plan + a DIC wrapper (state-created, fragile, as Jan 2025 showed) or a full-value E&S policy from an A− rated non-admitted carrier with no guaranty fund? Which risk do you keep, and what does your answer cost you if the carrier fails?\nEvery on-screen citation names a primary document; the full evidence register is in the description.';

export const NEXT_VIDEO_DEFAULT =
  'The Estate-Planning Episode: Structures That Hold, Structures That Fail';

export const VIDEO_TITLE = 'The Excess Liability Gap: Why Wealthy Households Are Underinsured';

export function totalBeats(): number {
  return SCRIPT.reduce((n, c) => n + c.beats.length, 0);
}
