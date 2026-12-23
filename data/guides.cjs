/* The Government 101 guides that are built with the site. Each links to the rules it is based on. */
const L = {
  c2: ['City Charter, Article II: the council', 'https://ecode360.com/28897426'],
  c3: ['City Charter, Section 3.03: duties of the city manager', 'https://ecode360.com/28897444'],
  c5: ['City Charter, Article V: the budget', 'https://www.ecode360.com/28897470'],
  c10: ['City Charter, Article X: initiative, referendum and recall', 'https://ecode360.com/28897498'],
  ch105: ['City Code, Chapter 105: the council', 'https://ecode360.com/28891525'],
  meet: ['City page on council meetings', 'https://www.neoshomo.gov/391/City-Council-Meetings-Agendas'],
  form: ['Request to Address Council form', 'https://www.neoshomo.gov/FormCenter/City-Clerk-13/Request-to-Address-Council-85'],
  elec: ['City elections page', 'https://www.neoshomo.gov/350/Elections'],
  sun: ['Missouri Attorney General: Sunshine Law', 'https://ago.mo.gov/get-help/programs-services-from-a-z/sunshine-law/sunshine-law-top-10/'],
  fees: ['State law on copy fees, Section 610.026', 'https://revisor.mo.gov/main/OneSection.aspx?section=610.026'],
  min: ['Posted council minutes', 'https://ecode360.com/NE3370/documents/Minutes'],
  code: ['City Charter and City Code', 'https://ecode360.com/NE3370'],
  pack: ['December 15, 2026 agenda packet, selected pages', '/records/2026-12-15-agenda-packet-excerpt.pdf'],
  bud: ['Adopted FY2027 budget', '/records/fy2027-adopted-budget.pdf']
};
module.exports = [
{ url: '/pages/government-101/process/what-council-does.html', section: 'How Government Works', title: 'What City Council does', desc: 'Who is on the council, what they decide, and what they are not allowed to do.',
  links: ['c2', 'c3', 'ch105'], body: `
<p class="lead">The council sets the direction and makes the big decisions. The city manager runs the city day to day.</p>
<h2>Who is on it</h2>
<div class="seats" role="img" aria-label="Seven seats: one for each of four wards, and three at large"><i>Ward 1</i><i>Ward 2</i><i>Ward 3</i><i>Ward 4</i><i class="l">At large</i><i class="l">At large</i><i class="l">At large</i></div>
<p>Neosho has seven council members. Four each represent a ward. Three are elected by the whole city. Terms last three years.</p>
<p>The Charter pays members $10 for each meeting they attend, up to $25 a month.</p>
<h2>What the mayor does</h2>
<p>Voters do not elect the mayor directly. Each year, council members choose a mayor and a mayor pro tem from the seven of them. The mayor runs the meetings and has one vote like everyone else. The mayor cannot veto a decision and does not run city departments.</p>
<h2>What the council decides</h2>
<ul><li>City laws, called ordinances</li><li>The yearly budget and the property tax rate</li><li>Contracts, large purchases, and buying or selling city land</li><li>Zoning changes and adding land to the city</li><li>Who serves as city manager and city clerk</li><li>Who fills a council seat that opens before an election</li></ul>
<p>You can see every kind of decision in the <a href="/votes/">list of council votes</a>.</p>
<h2>What council members cannot do</h2>
<ul><li>Give orders to city employees. They have to go through the city manager.</li><li>Tell the manager who to hire or fire. They can share their views.</li><li>Pressure the manager about buying supplies or equipment.</li><li>Decide something alone. Most council actions need at least four yes votes.</li></ul>
<h2>What the city manager does</h2>
<p>The council hires the city manager, and the manager answers to the council. The manager enforces city laws, supervises employees, prepares the budget and keeps the council informed. The manager joins council discussions but does not vote.</p>
<div class="tip"><h3>Who should you contact?</h3><p>For a pothole, a code complaint or a utility question, start with city staff at 417-451-8050. For a law, a tax or a spending priority, talk to your council members.</p></div>
<h2>What keeps the council in check</h2>
<ul><li>Meetings are open to the public, with limited exceptions in state law.</li><li>An independent accountant audits the city’s books at least once a year.</li><li>A member can lose the seat for missing three regular meetings in a row without being excused.</li><li>Voters can <a href="/pages/government-101/process/how-to-participate.html#petitions">recall a council member</a>.</li></ul>` },

{ url: '/pages/government-101/process/meeting-basics.html', section: 'How Government Works', title: 'Meeting basics', desc: 'When council meets, what each part of the agenda means, and how a vote works.',
  links: ['meet', 'c2', 'ch105', 'sun'], body: `
<p class="lead">Council meets on the first and third Tuesday of each month at 7 p.m. in the Council Chambers at City Hall, 203 E. Main Street. Doors open at 6:30.</p>
<h2>Before the meeting</h2>
<p>State law requires at least 24 hours’ public notice, except in an emergency. The city posts the agenda at City Hall and online. The December 15, 2026 agenda was posted four days ahead.</p>
<h2>What each part of the agenda means</h2>
<dl class="ag"><dt>Consent agenda</dt><dd>Several items approved with one vote. These are often second votes on bills council has already discussed. A council member or a citizen can ask to have an item pulled out and discussed.</dd><dt>Visitor’s business</dt><dd>Time for the public to speak, five minutes each.</dd><dt>Public hearings</dt><dd>Required for some decisions, such as the budget and rezoning. Anyone can speak on that subject.</dd><dt>Unfinished business</dt><dd>Items that came up at an earlier meeting.</dd><dt>Bids</dt><dd>Prices from companies that want to sell something to the city or do work for it.</dd><dt>New business</dt><dd>New bills, resolutions, contracts and requests from staff.</dd><dt>Reports of city officers</dt><dd>Updates from staff, such as the monthly financial report. Usually no vote.</dd><dt>Closed session</dt><dd>Private discussion that state law allows, such as buying land, legal matters or personnel. The agenda has to name the part of the law that allows it.</dd></dl>
<h2>How a vote works</h2>
<ol class="flow"><li><strong>Motion.</strong> A member proposes an action.</li><li><strong>Second.</strong> Another member agrees it should be considered.</li><li><strong>Discussion.</strong> Staff explain the item and members ask questions.</li><li><strong>Roll call.</strong> The clerk calls each name and records yes or no.</li></ol>
<p>Four members must be present to do business. Most actions need four yes votes, even when some members are absent. So if only four members attend, all four have to agree.</p>
<h2>Words you will hear</h2>
<ul><li><strong>Consensus:</strong> members generally agree on a direction, but there is no formal vote.</li><li><strong>Excused:</strong> council has accepted a member’s absence.</li><li><strong>Special session:</strong> a meeting outside the regular schedule. Only business listed in the notice can be handled.</li></ul>
<div class="tip"><h3>Can you record a meeting?</h3><p>Yes. State law lets people attending an open meeting make audio or video recordings. The city can set rules to keep it from disrupting the meeting.</p></div>` },

{ url: '/pages/government-101/process/how-decisions-are-made.html', section: 'How Government Works', title: 'How decisions are made', desc: 'How an idea becomes a city law, why most bills take two meetings, and when they do not.',
  links: ['c2', 'ch105', 'c5', 'c10'], body: `
<p class="lead">Most city laws take at least two meetings to pass. That gives people time to read a bill and speak up before the final vote.</p>
<h2>How a bill becomes city law</h2>
<ol class="flow"><li><strong>It starts.</strong> Staff, a council member, a business or a resident raises a need. Staff write it up and put it on an agenda.</li><li><strong>First meeting.</strong> Council discusses the bill and votes. No more than two of the three required readings can happen at one meeting.</li><li><strong>At least seven days pass.</strong> The bill stays open for anyone to read.</li><li><strong>Second meeting.</strong> The third reading and final vote. This is often on the consent agenda.</li><li><strong>It becomes law.</strong> It takes effect right away unless it names a later date.</li></ol>
<div class="tip"><h3>A real example</h3><p>Bill 2026-92, to buy part of 518 W. Adams Street for a future road, passed its first vote on <a href="/meetings/2026-12-01/">December 1, 2026</a>. It came back on the consent agenda on December 15.</p></div>
<h2>Bill, resolution or motion?</h2>
<dl class="ag"><dt>Ordinance</dt><dd>A lasting city law or a major commitment. It starts as a bill and needs three readings.</dd><dt>Resolution</dt><dd>Used for temporary or one-time matters. It can pass at the meeting where it is introduced.</dd><dt>Motion</dt><dd>A decision on a single item, such as accepting a bid. One vote.</dd></dl>
<h2>When council can move faster</h2>
<p>An emergency bill can pass in one night if it explains why it is an emergency. The Charter allows this only for certain subjects, including public safety, tax rates and calling an election. Council used it for the property tax rate on <a href="/meetings/2026-08-18/">August 18, 2026</a>.</p>
<h2>When a bill changes along the way</h2>
<p>Council can amend a bill before the final vote. If the change alters what the bill really does, the final vote has to wait for a later meeting.</p>
<h2>How the budget is decided</h2>
<p>The city’s budget year starts October 1. The city manager proposes a budget, council holds a public hearing, and council must adopt it by the last day of the current budget year. Council can amend it during the year. See the <a href="/money/">current budget</a>.</p>
<h2>What happens after the vote</h2>
<p>City staff carry it out. For some new ordinances, voters can ask for a public vote if they <a href="/pages/government-101/process/how-to-participate.html#petitions">file a petition</a> within 15 days.</p>` },

{ url: '/pages/government-101/process/how-to-participate.html', section: 'How Government Works', title: 'How to participate', desc: 'How to speak at a council meeting, serve on a board, run for council or start a petition.',
  links: ['meet', 'form', 'elec', 'ch105', 'c10', 'c2'], body: `
<p class="lead">You do not need to be an expert to be heard. The easiest way to start is to come to a meeting or speak for a few minutes.</p>
<h2>Speak at a council meeting</h2>
<ol class="flow"><li><strong>Sign up.</strong> Fill out the <a href="${L.form[1]}" target="_blank" rel="noopener">Request to Address Council form</a>, or sign up with the city clerk before the meeting starts.</li><li><strong>Want to be on the posted agenda?</strong> The clerk needs your form by noon on the Friday before the meeting. If you miss that, you can still sign up to speak.</li><li><strong>Speak.</strong> When you are called, go to the podium and give your name. You have five minutes.</li></ol>
<p>Speak to the council, not to staff or the audience. Members usually do not answer during the meeting, but the city manager’s office may follow up. If your topic is already on the agenda, you can speak when that item comes up.</p>
<div class="tip"><h3>Make your five minutes count</h3><p>Say what you want council to do in your first sentence. Give one or two facts or a personal example. Bring a one-page handout if you have numbers or photos.</p></div>
<h2>Follow along from home</h2>
<p>The <a href="${L.meet[1]}" target="_blank" rel="noopener">city’s meeting page</a> links to agendas, minutes and video. This site has <a href="/meetings/">short recaps</a> of each meeting.</p>
<h2>Serve on a board</h2>
<p>Residents serve on boards for parks, planning and zoning, the airport, traffic, the library, historic preservation, events and more. Council approves the appointments. Ask the city clerk at 417-451-8050 which seats are open.</p>
<h2>Run for council</h2>
<p>You must be a registered Neosho voter and at least 21 when you take office. The city’s petition form calls for at least 35 voter signatures. Council elections are held in April. Pick up a filing packet at City Hall, and check the dates with the city clerk or the Newton County Clerk.</p>
<h2 id="petitions">Start a petition</h2>
<p>The Charter gives voters three tools. Each one starts when five voters file with the city clerk, and each needs signatures equal to 25% of registered voters.</p>
<dl class="ag"><dt>Initiative</dt><dd>Propose a city ordinance. If council does not adopt it, voters decide.</dd><dt>Referendum</dt><dd>Challenge an ordinance council just passed. You have 15 days after council adopts it.</dd><dt>Recall</dt><dd>Remove a council member. It cannot be used in the first or last six months of a term.</dd></dl>
<p>Petitions cannot be used for the budget, taxes or zoning ordinances. Read Article X before you start, because the deadlines are strict.</p>` },

{ url: '/pages/government-101/research/public-documents.html', section: 'How to Research', title: 'Public documents explained', desc: 'What each city document tells you, where to find it, and how to request one that is not online.',
  links: ['min', 'code', 'bud', 'sun', 'fees'], body: `
<p class="lead">Almost everything the city decides leaves a paper trail that you are allowed to see. Here is what each document is good for.</p>
<h2>Which document answers your question?</h2>
<dl class="ag"><dt>What did council decide?</dt><dd><strong>Minutes.</strong> The official record of motions and votes. They are posted after council approves them, so they run a few weeks behind. <a href="${L.min[1]}" target="_blank" rel="noopener">Read posted minutes</a></dd><dt>What will council vote on?</dt><dd><strong>Agenda and packet.</strong> The agenda is the list. The packet holds the bills, bids and staff notes behind it. <a href="/pages/government-101/research/meeting-packets.html">How to read a packet</a></dd><dt>What is the rule?</dt><dd><strong>City Charter and City Code.</strong> The Charter sets up the government. The Code holds the local laws. <a href="${L.code[1]}" target="_blank" rel="noopener">Search both</a></dd><dt>What does the city plan to spend?</dt><dd><strong>The budget.</strong> A plan for the year, by department. <a href="${L.bud[1]}" target="_blank" rel="noopener">FY2027 budget</a></dd><dt>What has it spent so far?</dt><dd><strong>Monthly financial reports.</strong> Found near the back of a council packet each month. <a href="/money/">See them summarized</a></dd><dt>Are the books in order?</dt><dd><strong>The audit.</strong> An outside accountant checks the finances every year. <a href="/money/#audit">See the latest audit</a></dd><dt>What did the city agree to?</dt><dd><strong>Contracts.</strong> Usually attached to the bill or resolution that approved them.</dd></dl>
<h2>What a document does not tell you</h2>
<ul><li>A budget is a plan. It does not mean the money was spent.</li><li>An approved amount is a limit or a price. The final cost can be lower, or higher after a change order.</li><li>Minutes record decisions, not every word. For the full discussion, watch the video.</li></ul>
<h2>How to request a record</h2>
<p>Missouri’s Sunshine Law gives you the right to ask for public records. You do not need to give a reason or use a special form.</p>
<ol class="flow"><li><strong>Be specific.</strong> Name the document, the subject and the dates. “The signed contract for the Morse Park trail lights, 2026” works better than “everything about the park.”</li><li><strong>Send it to the city clerk</strong> at City Hall, 203 E. Main Street. The phone number is 417-451-8050. Put it in writing and keep a copy.</li><li><strong>Expect a response within three business days.</strong> If the records will take longer, the city has to tell you why.</li></ol>
<p>The city can charge up to 10 cents a page for standard paper copies, plus the cost of staff time. Ask for an estimate first. If you are turned down, you can ask for the reason in writing.</p>
<p>Some records can be closed, such as certain legal, real estate and personnel records.</p>` },

{ url: '/pages/government-101/research/meeting-packets.html', section: 'How to Research', title: 'Understanding meeting packets', desc: 'How to read a 265-page council packet in about ten minutes.',
  links: ['pack', 'meet', 'min'], body: `
<p class="lead">The packet is everything council members get before a meeting. The one for December 15, 2026 was 265 pages. You can get the main points from about ten of them.</p>
<h2>What is inside</h2>
<div class="pk" role="img" aria-label="The December 15 packet: agenda 2 pages, bills and staff notes 197 pages, financial reports 66 pages"><i style="flex:6">Agenda<br>2 pages</i><i style="flex:46">Bills, bids and staff notes<br>197 pages</i><i style="flex:20">Financial reports<br>66 pages</i></div>
<h2>Read it in this order</h2>
<ol class="flow"><li><strong>The agenda, on the first two pages.</strong> Mark the items you care about.</li><li><strong>The cover page for each item.</strong> It is headed “City Council Agenda Item.” It gives the purpose, the background and what staff recommend, usually on one page.</li><li><strong>The bid table, if there is one.</strong> Compare the prices and see which one staff picked.</li><li><strong>The bill itself.</strong> Look for the dollar limit, the dates and what the city is agreeing to.</li><li><strong>The financial reports at the back.</strong> Check spending against the budget.</li></ol>
<h2>Questions worth asking</h2>
<ul><li>Is this in the budget? If not, where does the money come from?</li><li>Were there other bids? If the low bid was not picked, why not?</li><li>Is this the first vote or the final vote?</li><li>Is the price fixed, or a “not to exceed” limit?</li><li>Does it commit the city for more than one year?</li></ul>
<h2>Phrases that matter</h2>
<dl class="ag"><dt>Not to exceed</dt><dd>The most the city can pay without coming back to council.</dd><dt>Change order</dt><dd>A change to a contract already under way, often adding cost.</dd><dt>Budget amendment</dt><dd>A change to the budget during the year.</dd><dt>Surplus</dt><dd>City property that is no longer needed and can be sold or traded.</dd><dt>Sourcewell or cooperative contract</dt><dd>A price already bid by a purchasing group, so the city can buy without its own bids.</dd></dl>
<div class="tip"><h3>A packet can change</h3><p>A packet is a proposal, not the result. In December 2026, staff found a formula error in Bill 2026-86 and brought corrected numbers to the <a href="/meetings/2026-12-15/">next meeting</a>. Check the minutes for what actually passed.</p></div>` }
].map(g => ({ ...g, links: g.links.map(k => L[k]) }));
