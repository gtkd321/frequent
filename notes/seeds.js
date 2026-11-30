// Frequent Notes starter ideas. © 2026 Daniel Ilias Houlis. All rights reserved.
// Each note is planted once. Deleting or renaming one never brings it back, and an existing note
// with the same title is never touched. Lines starting with "> " in notes tagged #maxims feed
// the Maxim for today on the Today screen.
'use strict';
const SEEDS = [
{ title: 'Attention', body: `The seminal note. Attention is the one resource every other note spends. #idea #maxims

## Ours
> Attention is our most valuable resource.
> People aren't thinking about you as much as you think they are. Spend your attention on the work, not the audience.
> What you attend to, you become.
> Guard the first hour. It sets where the rest of the day's attention goes.
> Give attention on purpose. Don't leak it.

## Quoted
> "My experience is what I agree to attend to." — William James, The Principles of Psychology, 1890
> "A wealth of information creates a poverty of attention." — Herbert Simon, 1971
> "Attention is the rarest and purest form of generosity." — Simone Weil, letter to Joë Bousquet, 1942
> "Attention is the beginning of devotion." — Mary Oliver, Upstream
> "How we spend our days is, of course, how we spend our lives." — Annie Dillard, The Writing Life
> "Everywhere means nowhere." — Seneca, Letter 2 to Lucilius
> "A focused fool can accomplish more than a distracted genius." — Alex Hormozi

## Branches
- [[Spotlight effect]]: other people's attention is mostly on themselves
- [[Focus]]: attention aimed at one thing
- [[Time]]: attention spent across days
- [[Entrepreneurship]]: attention and capital put at risk
- The whole map: [[Idea tree]]

What is my most valuable resource?

## Sources
- James: http://psychclassics.yorku.ca/James/Principles/prin11.htm
- Simon: https://conversableeconomist.com/2015/08/17/economics-of-information-overload-thoughts-from-herb-simon/
- Weil: https://wist.info/weil-simone/41284/
- Oliver: https://www.goodreads.com/quotes/8515107-attention-is-the-beginning-of-devotion
- Dillard: https://www.themarginalian.org/2013/06/07/annie-dillard-the-writing-life-1/
- Seneca: https://en.wikisource.org/wiki/Moral_letters_to_Lucilius/Letter_2
- Hormozi: https://www.goodreads.com/author/quotes/19983899.Alex_Hormozi` },

{ title: 'Spotlight effect', body: `We feel watched far more than we are. Branch of [[Attention]]. #idea #maxims

## Ours
> People aren't thinking about you as much as you think they are.
> Your mistakes are smaller in their memory than in yours.
> The room is busy with itself. Ask, try, post.
> Nobody is watching your first hundred reps, so do them.

## Quoted
> "You probably wouldn't worry about what people think of you if you could know how seldom they do." — Olin Miller, 1936 (often credited to Eleanor Roosevelt or Mark Twain, wrongly)

## The evidence
- Gilovich, Medvec and Savitsky (2000): students made to wear a Barry Manilow T-shirt into a room guessed about 46% of the room noticed. About 23% did.
- Hormozi lists "Value the opinion of others over your own" among his 28 ways to guarantee poverty.

## Leads to
- [[Capital at risk]]: social risk is cheaper than it feels
- [[Volume]]: freedom to do many imperfect reps

Who is actually watching?

## Sources
- Olin Miller: https://quoteinvestigator.com/2014/09/09/worry-less/
- Study: https://psychology.com/biases/spotlight-effect
- Hormozi: https://thecitesite.com/authors/alex-hormozi/source/twitter-post/` },

{ title: 'Focus', body: `Attention aimed at one thing at a time. Branch of [[Attention]]. #idea #maxims

## Ours
> One thing, then the next.
> Let the small fires burn while you put out the big one.
> Read a few masters deeply, not everyone briefly.

## Quoted
> "Everywhere means nowhere." — Seneca, Letter 2 to Lucilius
> "You must linger among a limited number of master-thinkers, and digest their works." — Seneca, Letter 2
> "A focused fool can accomplish more than a distracted genius." — Alex Hormozi
> "Most things don't matter and a few things matter a lot." — Alex Hormozi
> "3 types of business problems: you don't have enough customers, you don't keep the customers you have, or you don't make enough per customer. Figure out which one you're dealing with, put all your resources towards that, and ignore everything else." — Alex Hormozi

## Leads to
- [[Time]] and [[Volume]]: focus held long enough becomes reps

What is the one thing right now?

## Sources
- Seneca: https://en.wikisource.org/wiki/Moral_letters_to_Lucilius/Letter_2
- Hormozi, focused fool: https://www.goodreads.com/author/quotes/19983899.Alex_Hormozi
- Hormozi, few things: https://alexhormozi.podbean.com/e/ep-492-top-10-fast-business-lessons-from-my-last-10-years-alex-hormozi/
- Hormozi, 3 problems: https://paulfoh.substack.com/p/10-alex-hormozi-quotes-that-can-help` },

{ title: 'Time', body: `Attention spent across days. Branch of [[Attention]]. #idea #maxims

## Ours
> A schedule is attention decided in advance.
> Small days, long horizon.

## Quoted
> "How we spend our days is, of course, how we spend our lives. What we do with this hour, and that one, is what we are doing." — Annie Dillard, The Writing Life
> "A schedule defends from chaos and whim." — Annie Dillard, The Writing Life
> "A mediocre plan done for a decade beats a perfect plan done for a day." — Alex Hormozi
> "We pay for every lesson with either time or money. And we use the currency we value least." — Alex Hormozi
> "Having a long time horizon is one of the strongest competitive advantages in business." — Alex Hormozi

## Leads to
- [[Volume]]: time times focus equals reps
- [[Capital at risk]]: time is capital too

Did today look like the life I want?

## Sources
- Dillard: https://www.themarginalian.org/2013/06/07/annie-dillard-the-writing-life-1/
- Hormozi, decade: https://thecitesite.com/authors/alex-hormozi/source/twitter-post/
- Hormozi, lessons: https://timdenning.com/alex-hormozi-quotes/
- Hormozi, horizon: https://thecitesite.com/authors/alex-hormozi/` },

{ title: 'Entrepreneurship', body: `**Definition:** putting capital at risk in pursuit of explosive rewards. From [[Arthur C. Brooks]]. #idea #maxims

Brooks names two traits: the willingness to take high risk, and the ability to manage it.

## Ours
> Entrepreneurship is putting capital at risk. No risk, no entrepreneurship.
> Risk is the price. Managing risk is the skill.
> The first goal is one dollar from a stranger.

## Quoted
> "Willingness and ability to manage high amounts of risk in pursuit of explosive rewards." — Arthur C. Brooks
> "Lesson Number One of the Start-Up life: Take more risk." — Arthur C. Brooks
> "For anyone starting a business, focus on getting $1 from a stranger into your bank account." — Alex Hormozi
> "Make shit. Sell shit. Lead others." — Alex Hormozi
> "Entrepreneurship is about acquiring skills, beliefs, and character traits." — Alex Hormozi
> "Beginners overvalue thinking and undervalue doing. Advanced do the opposite." — Alex Hormozi

## What it takes
- An LLC, a bank account, a way to take payment, then asking a stranger if you can do something for them for money (Hormozi's minimum)
- Making promises and keeping them
- Doing what it takes, not "your best"

## What it doesn't take
- Perfect conditions. Hormozi lists "Wait for perfect conditions" as a way to guarantee poverty.
- Approval. "Believe what other people think of you, more than what you think of you" is on the same list.
- A new idea every day. "Start something new today. Start something new tomorrow. Repeat." Also on the list.
- His closing line: "Want to guarantee success? Do the opposite."

## Branches
- [[Capital at risk]]: what you stake
- [[Offer]]: what you sell
- [[Volume]]: how you learn it
- [[Focus]]: where you aim it
- People: [[Arthur C. Brooks]], [[Alex Hormozi]]

What capital am I putting at risk, and for what reward?

## Sources
- Brooks, two traits: https://singjupost.com/transcript-of-arthur-c-brooks-interview-success-family-love-pbd-podcast-853
- Brooks, take more risk: https://fordschool.umich.edu/video/2017/arthur-brooks-escaping-poverty-through-entrepreneurship
- Hormozi, $1 and make/sell/lead: https://timdenning.com/alex-hormozi-quotes/
- Hormozi, minimum start: https://thegistof.com/s/business-and-sales
- Hormozi, skills: https://quotlr.com/author/alex-hormozi
- Hormozi, 28 ways: https://thecitesite.com/authors/alex-hormozi/source/twitter-post/` },

{ title: 'Capital at risk', body: `Capital is more than money. Branch of [[Entrepreneurship]]. #idea #maxims

Brooks counts social, religious, linguistic and financial capital, and the heart. He calls immigration the most entrepreneurial act because it stakes all of them at once.

## Ours
> Not risking is also a bet.
> Know what you're staking before you stake it.
> Social capital costs less than it feels. See [[Spotlight effect]].

## Quoted
> "Immigration puts all your capital at risk—your social capital, your religious capital, your linguistic capital, and your financial capital." — Arthur C. Brooks, The Battle
> "Love is entrepreneurship. It's the ultimate putting capital at risk. It's the capital of your heart at risk." — Arthur C. Brooks
> "Building a business is risky. Living paycheck to paycheck is risky. Some risks come with upside. Others do not. Risk wisely." — Alex Hormozi

## My ledger
- [ ] Money I can afford to lose
- [ ] Time per week
- [ ] Languages: English and Greek
- [ ] People on both sides of the Atlantic
- [ ] Reputation I'd put behind an offer

Which of my risks has upside?

## Sources
- Brooks, The Battle: https://files.americanexperiment.org/wp-content/uploads/2011/04/Arthur-C-Brooks-The-Battle-11-2010-WEB.pdf
- Brooks, love: https://singjupost.com/transcript-of-arthur-c-brooks-interview-success-family-love-pbd-podcast-853
- Hormozi: https://thecitesite.com/authors/alex-hormozi/` },

{ title: 'Offer', body: `What you put in front of a stranger. Branch of [[Entrepreneurship]]. #idea #maxims

**Hormozi's value equation:** value = (dream outcome × perceived likelihood) ÷ (time delay × effort and sacrifice).

## Ours
> Raise the dream and the odds. Cut the wait and the work.
> Sell what they want, then build it better.

## Quoted
> "Make offers so good people feel stupid saying no." — Alex Hormozi, $100M Offers
> "You can only grow your business in two ways: (i) Get more customers; (ii) Make them worth more. That's it." — Alex Hormozi
> "Sell what the customer wants, not what you want to build." — Alex Hormozi
> "The business that provides the most value wins. Period." — Alex Hormozi

What is my customer's dream outcome?

## Sources
- Value equation: https://www.hexpandify.com/blog/alex-hormozi-quotes
- Two ways: https://fixquotes.com/authors/alex-hormozi/
- Sell what they want: https://alexhormozi.podbean.com/e/ep-492-top-10-fast-business-lessons-from-my-last-10-years-alex-hormozi/
- Most value: https://www.goodreads.com/author/quotes/19983899.Alex_Hormozi` },

{ title: 'Volume', body: `Reps. Time and focus turned into skill and proof. #idea #maxims

The loop back to [[Attention]]: your attention is scarce, and so is everyone else's. Since people aren't thinking about you, being known takes volume.

## Ours
> Reps before rules.
> Confidence is a receipt, not a feeling.

## Quoted
> "Do so much volume it would be unreasonable for you to fail." — Alex Hormozi
> "Unfortunate truth: more businesses die from being unknown than being bad." — Alex Hormozi
> "You don't become confident by shouting affirmations in the mirror, but by having a stack of undeniable proof that you are who you say you are." — Alex Hormozi
> "10,000 cold calls will teach you more about sales than any book will." — Alex Hormozi

How many reps did I do this week?

## Sources
- Volume, unknown, proof: https://paulfoh.substack.com/p/10-alex-hormozi-quotes-that-can-help
- Cold calls: https://thecitesite.com/authors/alex-hormozi/source/twitter-post/` },

{ title: 'Arthur C. Brooks', body: `Social scientist, professor at Harvard Business School and the Harvard Kennedy School, columnist at The Atlantic. #person

## Ideas I take from him
- [[Entrepreneurship]] is putting capital at risk in pursuit of explosive rewards
- [[Capital at risk]] includes the heart, language, faith and friends, not only money
- Treat your life like a startup: take more risk, serve others, and use your weakness as a strength

## Sources
- Office Hours podcast: https://podcasts.apple.com/hu/podcast/office-hours-with-arthur-brooks/id1832119842
- Three startup-life principles: https://www.theeagleonline.com/article/2017/02/aei-president-live-like-an-entrepreneur-and-change-your-life
- Tim Ferriss interview: https://tim.blog/2023/09/11/arthur-c-brooks/` },

{ title: 'Alex Hormozi', body: `Founder of Acquisition.com, co-founder of Skool, author of the $100M book series. Writes in maxims and lists. #person

## Ideas I take from him
- [[Offer]]: the value equation
- [[Volume]]: so much volume that failing would be unreasonable
- [[Focus]]: a few things matter a lot
- [[Entrepreneurship]]: the 28 ways to guarantee poverty, read backwards

## Sources
- Podcast, 10 lessons: https://alexhormozi.podbean.com/e/ep-492-top-10-fast-business-lessons-from-my-last-10-years-alex-hormozi/
- Collected posts: https://thecitesite.com/authors/alex-hormozi/source/twitter-post/` },

{ title: 'Idea tree', body: `The map. Each idea unlocks the next. Gray links are ideas waiting to be written. #map

## Root
- [[Attention]]: our most valuable resource

## First branches
- [[Spotlight effect]]: no one is watching, so you are free to try
- [[Focus]]: one thing at a time
- [[Time]]: attention across days

## Second branches
- [[Volume]]: time × focus = reps
- [[Entrepreneurship]]: capital put at risk
- [[Capital at risk]]: what you stake
- [[Offer]]: what you sell

## Next to grow
- [[Earned success]]: Brooks's word for the happiness of creating value
- [[Listening]]: attention given to another person, Weil's generosity
- [[Habit]]: attention that no longer needs deciding
- [[Leverage]]: making one unit of attention do more

## People
- [[Arthur C. Brooks]]
- [[Alex Hormozi]]` }
];
