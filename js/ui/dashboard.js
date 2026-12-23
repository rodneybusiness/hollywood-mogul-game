/* One presenter for every studio department. The simulation owns the state. */
window.DashboardUI = (() => {
    'use strict';
    const by = id => document.getElementById(id);
    const state = () => HollywoodMogul.getGameState();
    const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
        '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
    })[c]);
    const money = n => Math.round(n || 0).toLocaleString('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0});
    const delta = n => (n > 0 ? '+' : '') + money(n);
    const pretty = s => esc(String(s||'').replace(/_/g,' ').toLowerCase().replace(/^./, c => c.toUpperCase()));
    const day = d => new Date(d).toLocaleDateString('en-US', {month:'short',day:'numeric',year:'numeric'});
    const text = (id,v) => { const node=by(id); if(node && node.textContent!==String(v)) node.textContent=v; };
    const link = (action,label,id='',style='o-link') => `<button class="${style}" data-office="${action}" data-id="${esc(id)}">${label}</button>`;
    const report = f => window.ReleaseDesk?.report(f);
    const films = () => [...state().activeFilms, ...state().completedFilms];
    const available = () => state().availableScripts.filter(x => x.available!==false && !x.optioned);
    const awaiting = f => f.phase === 'COMPLETED' && !f.distribution && !f.distributionStrategy;
    const inCut = () => window.Screening?.pending(state()) || [];
    const capacity = () => StudioLotSystem.getMaxConcurrentProductions(state());
    const opening = f => f.inTheaters && report(f)?.week === 1;
    const weeks = n => n + (n === 1 ? ' week' : ' weeks');
    const amount = (k,n) => `<div class="o-number"><span>${k}</span><strong>${n}</strong></div>`;
    let current = 'dashboard', filter = 'all', order = 'delivery', shelf = 'latest', initialized=false;
    let lastBalance, batch, previous, queued=false;
    const cleanups = [];
    const family = g => ({ gangster:'noir', crime:'noir', mystery:'noir', thriller:'noir', biography:'drama' })[g] || g;
    const billed = f => OneSheet.sheet(f, { snipe: OneSheet.snipe(f) });

    function init() {
        if (initialized) return;
        initialized = true;
        document.addEventListener('click', onClick);
        document.addEventListener('change', onChange);
        by('btn-next').onclick = step;
        by('audio-settings-toggle').onclick = () => by('audio-settings').classList.toggle('hidden');
        by('audio-settings').oninput = () => {
            by('audio-settings').querySelectorAll('input').forEach(i => text(i.id.slice(6)+'-display', i.value+'%'));
        };
        by('audio-settings').oninput();
        const on = (event,fn) => cleanups.push(EventBus.on(event,fn));
        on('time:advanced', summary => {
            batch = summary;
            if (state().interactiveCuts && summary.reason && current!=='dashboard') showSection('dashboard');
        });
        ['game:started','game:loaded'].forEach(e => on(e, () => {
            filter='all'; order='delivery'; shelf='latest';
            previous=state().cash; lastBalance=0; batch=null;
            showSection('dashboard');
        }));
        ['financial:updated','film:greenlit','film:released','film:boxOffice','state:changed','alert:added']
            .forEach(e => on(e, queueRender));
        OneSheet.ready().then(queueRender);
    }

    function destroy() {
        document.removeEventListener('click',onClick);
        document.removeEventListener('change',onChange);
        cleanups.splice(0).forEach(f=>f());
        initialized=false;
    }
    // A single clock action may emit many events. Paint once when it settles.
    function queueRender() {
        if (queued || !state().interactiveCuts) return;
        queued=true;
        queueMicrotask(() => { queued=false; if (initialized && state().gameStarted) updateDashboard(); });
    }
    function nextAction() {
        const cut = inCut()[0];
        if (cut) return ['cut','Choose the cut',cut.id];
        const ready = state().completedFilms.find(awaiting);
        if (ready) return ['release','Book theaters',ready.id];
        return ['advance', state().activeFilms.length || state().completedFilms.some(f=>f.inTheaters)
            ? 'Next decision' : 'Next scripts'];
    }
    function step() {
        const [action,,id] = nextAction();
        if (action==='cut') return Screening.open(id);
        if (action==='release') return ReleaseDesk.open(id);
        showSection('dashboard');
        HollywoodMogul.advanceTime('decision');
    }
    function showSection(key) {
        if (!by(key+'-section')) return;
        current=key;
        document.querySelectorAll('.game-section').forEach(node=>{
            const show=node.id===key+'-section';
            node.style.display=show?'block':'none';
            node.classList.toggle('active',show);
        });
        document.querySelectorAll('#game-navigation button').forEach(b=>{
            b.classList.toggle('active',b.dataset.section===key);
            if(b.dataset.section===key) b.setAttribute('aria-current','page');
            else b.removeAttribute('aria-current');
        });
        if (state().gameStarted) updateDashboard();
        window.LotStage?.show(key);
        if (state().interactiveCuts) window.scrollTo(0,0);
    }
    function updateDashboard() {
        const s=state();
        if(!s.gameStarted) return;
        const header=document.querySelector('#game-header .studio-logo h1');
        header.textContent=s.studioName;
        const tag = document.querySelector('#game-header .studio-tagline');
        tag.textContent='Hollywood  ·  Est. '+new Date(s.scenario?.startDate || s.currentDate).getFullYear();
        text('current-date',day(s.currentDate));
        text('current-era',TimeSystem.getCurrentPeriod(s.gameYear)?.name || 'Studio history');
        text('current-cash',money(s.cash));
        text('monthly-burn',money(s.monthlyBurn)+'/mo');
        text('cash-runway',weeks(Math.max(0,HollywoodMogul.calculateRunwayWeeks())));
        text('office-reputation',Math.round(s.reputation)+'/100');
        text('week-label','Week '+s.gameWeek+'  ·  '+day(s.currentDate));
        by('cash-runway').classList.toggle('o-red',HollywoodMogul.calculateRunwayWeeks()<12);
        if(previous!=null && previous!==s.cash) lastBalance = s.cash-previous;
        previous=s.cash;
        text('cash-delta',lastBalance ? delta(lastBalance)+' last move' : s.activeFilms.length+' / '+capacity()+' slots in use');
        by('cash-delta').classList.toggle('o-red',lastBalance<0);
        text('btn-next',nextAction()[1]+' →');
        switch(current) {
            case 'dashboard': return renderOffice();
            case 'scripts': return renderScripts();
            case 'archive': return renderLibrary();
            case 'talent': return updateTalentSection();
            case 'achievements': return updateAchievementsSection();
            case 'timeline': return window.TimelineUI?.renderTimeline();
            case 'studio': return window.updateStudioSectionFull();
            case 'finances': return renderBooks();
        }
    }
    function renderOffice() {
        const s=state(), market=available(), pictures=s.completedFilms;
        const ready=pictures.filter(awaiting), cuts=inCut(), playing=pictures.filter(f=>f.inTheaters);
        const fresh = !s.activeFilms.length && !pictures.length;
        const urgent = ready.length || cuts.length;
        const canMake=s.activeFilms.length<capacity();
        const ordered=[...cuts,...ready,...s.activeFilms.filter(f=>!cuts.includes(f)),...playing];
        const latest=pictures.filter(f=>f.distribution && !f.inTheaters).sort((a,b)=>new Date(b.releaseDate)-new Date(a.releaseDate))[0];
        const full = !canMake;
        const top=cuts[0] || ready[0] || playing.find(opening) || s.activeFilms[0] || playing[0];
        const action = cuts.length ? link('cut','See the preview →',top.id,'o-btn') :
            ready.length ? link('release','Choose a release →',top.id,'o-btn') :
            top?.inTheaters ? link('release',report(top)?.canExpand?'Consider expansion →':'Read the returns →',top.id,'o-btn') :
            link('go','Read the scripts →','scripts','o-btn');
        const hero = fresh ? 'Your first picture' : cuts.length ? 'The preview is in' : ready.length ?
            'A picture to release' : top?.inTheaters ? 'At the box office' : s.activeFilms.length ? 'On the lot' : 'Your next picture';
        const intro = fresh ? 'The stages are quiet. They still cost '+money(s.monthlyBurn)+' a month. Pick a script to see who’s free and what it will cost.' :
            cuts.length ? 'The audience saw “'+esc(top.title)+'” last night. The editor needs a decision.' :
            ready.length ? '“'+esc(top.title)+'” is ready. Choose how much to risk getting it into theaters.' :
            top?.inTheaters ? '“'+esc(top.title)+'” · '+esc(report(top)?.headline)+' · '+money(report(top).gross)+' in ticket sales so far.' :
            top ? '“'+esc(top.title)+'” has about '+weeks(ProductionSystem.weeksRemaining(top,s))+' left. Advance to the next decision.' :
            'Your stages are free. Read the latest submissions or check the books before committing.';
        const lead = full && !urgent && !top?.inTheaters ? link('step','Next decision →','','o-btn') : action;
        const alerts=(s.currentEvents||[]).slice().reverse().filter(a=>a.message && !/monthly expenses:|welcome to mogul|^classic start:/i.test(a.message)).slice(0,4);
        const news=RivalStudios.getIndustryNews(s,3);
        const goal = s.scenario?.victoryConditions || {};
        const targets=[goal.films && (s.stats.filmsProduced||0)+' / '+goal.films+' films',
            goal.reputation && goal.reputation+' reputation',goal.cash && money(goal.cash)+' cash',
            goal.debtFree && 'clear the estate debt',goal.oscarWins && goal.oscarWins+' Oscars',goal.integrityScore && goal.integrityScore+' integrity',
            goal.patrioticFilms && goal.patrioticFilms+' war films',goal.directorFilms && goal.directorFilms+' with Wexler'].filter(Boolean);
        const cashTight = s.cash < 3*s.monthlyBurn;
        const alert = s.receivership && s.cash<=0 ? 'Receivership · '+weeks(s.receivership.weeksRemaining)+' left to get back above zero.' :
            cashTight ? 'Less than three months of overhead left. Protect enough cash for distribution.' : '';
        const note = batch?.elapsed ? 'Advanced '+weeks(batch.elapsed)+(batch.reason?' · '+pretty(batch.reason):'') : '';
        const memo = a => `<li><small>${a.timestamp?day(a.timestamp):'This week'}</small>${esc(a.message)}</li>`;
        const last=latest && report(latest);
        by('front-office').innerHTML=`
            ${alert ? `<div class="o-urgent">${alert} ${link('go','Open the books →','finances')}</div>`:''}
            <div class="o-hero"><div class="o-kicker">${note || 'From the front office'}</div>
                <h2>${hero}</h2><p>${intro}</p>${lead}</div>
            <div class="o-layout"><div>
            ${ordered.length?`<div class="o-rule"><h3>Production slate</h3>${canMake?link('go','Add a picture +','scripts'):'<span>All stages booked</span>'}</div>
                ${ordered.map(f=>filmRow(f,cuts.includes(f))).join('')}`:''}
            ${last ? `<div class="o-rule"><h3>Final returns</h3>${link('go','All pictures →','archive')}</div>${filmRow(latest)}`:''}
            ${canMake && market.length?`<div class="o-rule"><h3>${fresh?'On your desk':'From the story department'}</h3>
                ${link('go','All scripts ('+market.length+') →','scripts')}</div>
                <div class="o-covers">${shortlist(market).map(x=>scriptCard(x,true)).join('')}</div>`:''}
            ${!ordered.length && !market.length ? '<p class="o-empty">Fresh scripts arrive at the beginning of each month. Advance to the next delivery.</p>' : ''}
            </div><aside>
                <div class="o-rule"><h3>${esc(s.scenario?.name || 'Studio')}</h3></div>
                <p>${s.scenarioVictoryAchieved?'Objectives met. See how your studio fares through 1949.':esc(goal.description || 'Stay solvent through 1949.')}</p>
                <div class="o-goals">${targets.map(t=>`<span>${t}</span>`).join('')}</div>
                ${s.scenario?link('mission','Full objectives →'):''}
                ${s.runSeed!=null?`<p class="o-note">Replay number · ${esc(s.runSeed)}</p>`:''}
                <div class="o-rule"><h3>Studio wire</h3></div>
                <ol class="o-wire">${alerts.length?alerts.map(memo).join(''):`<li><small>Business affairs</small>Keep a reserve for prints and publicity. Your first ticket sale may be months away.</li>`}</ol>
                ${news.length?`<div class="o-rule"><h3>Across town</h3></div><ol class="o-wire">${news.map(memo).join('')}</ol>`:''}
                ${link('press','Read the trades →')}
                ${pictures.length ? link('go','Awards campaign →','achievements') : ''}
            </aside></div>`;
    }
    function filmRow(f,cut=false) {
        const r=report(f), ready=awaiting(f), active=!f.distribution && !ready;
        const left=active?ProductionSystem.weeksRemaining(f,state()):0;
        const credits=[f.leadActors?.[0]?.name, f.director?.name && 'Dir. '+f.director.name].filter(Boolean).join('  ·  ');
        const detail = cut?'Preview decision':ready?'Ready to release':active?pretty(f.phase)+' · ~'+weeks(left)+' left':
            f.inTheaters?'Theaters · week '+r.week : r?.strategy==='states_rights'?'Rights sold':'Run closed';
        const progress = active ? Math.max(1,Math.round(100*(f.totalWeeks || 0)/Math.max(1,(f.totalWeeks || 0)+left))) : 100;
        return `<article class="o-film"><button class="o-thumb" data-office="picture" data-id="${esc(f.id)}" aria-label="Open the file on ${esc(f.title)}">${billed(f)}</button><div>
            <div class="o-kicker">${detail}</div><h4>${esc(f.title)}</h4><p>${esc(credits)}${!active && f.finalQuality?' · '+f.finalQuality+'/100':''}</p>
            ${f.letter?`<p><b>${f.letter.kept==null?'Promised the ending':f.letter.kept?'Promise kept':'Recut over objection'}</b> · ${esc(f.letter.from)}${f.letter.reply?' · “'+esc(f.letter.reply)+'”':''}</p>`:''}
            ${active ? `<progress value="${progress}" max="100" aria-label="Production progress"></progress>` : ''}
            </div><div class="o-payoff">${active || ready ? amount('Film cost',money(f.actualBudget||f.originalBudget)) :
                amount(f.inTheaters?'Net to date':'Picture net',delta(r?.net))}
            ${cut?link('cut','See preview →',f.id):ready?link('release','Book theaters →',f.id): active?
                link('production','Cost sheet →',f.id):link('release',r?.canExpand?'Consider expansion →':'Box office →',f.id)}
            </div></article>`;
    }
    function shortlist(market) {
        const picks = [];
        const seen = new Set();
        const sorted = market.slice().sort((a,b)=>Number(!!b.letter)-Number(!!a.letter)||(b.pinned||0)-(a.pinned||0)|| (b.arrivalWeek||0)-(a.arrivalWeek||0));
        const low=market.reduce((a,b)=>a.budget<b.budget?a:b);
        for (const f of [sorted.find(x=>x.letter)||sorted.find(x=>x.pinned)||low, ...sorted]) {
            if (picks.length<3 && !seen.has(family(f.genre))) {picks.push(f);seen.add(family(f.genre));}
        }
        for (const f of sorted) if(picks.length<3 && !picks.includes(f)) picks.push(f);
        return picks;
    }
    function scriptCard(f,compact) {
        const s=state(), base=money(f.budget), risk=Number(f.censorRisk)||0;
        const prev=s.completedFilms.filter(x=>x.genre===f.genre && x.distribution && !x.inTheaters);
        const age=f.arrived==null?0:s.currentDate.getFullYear()*12+s.currentDate.getMonth()-f.arrived;
        const term=f.letter?'Personal project · '+(6-age)+' deliveries left':f.isSequel?'Series rights held':f.pinned?'Pinned':age>=2?'Leaves next month':(3-age)+' deliveries left';
        const codes = CensorshipSystem.getCensorshipStatus(s).regulationType;
        const heat = f.isSequel ? 'Sequel' : codes==='none'?'Pre-Code': risk>=65?'High Code risk':risk>=35?'Some Code risk':'Low Code risk';
        const avg=prev.length?prev.reduce((a,x)=>a+report(x).net,0)/prev.length:0;
        return `<article class="o-script">
            <button class="o-cover" data-office="package" data-id="${esc(f.id)}" aria-label="Read ${esc(f.title)}">${OneSheet.sheet(f)}</button>
            <div class="o-script-body">
            <div class="o-kicker">${f.letter ? 'From '+esc(f.letter.from)+' · personal project' : pretty(f.genre)}</div>
            <h4>${esc(f.title)}</h4><p>${esc(f.description)}</p>
            ${f.letter ? `<p class="o-letter">“${esc(f.letter.pitch)}” <br>After <i>${esc(f.letter.previous)}</i> · ${6-age} deliveries left</p>`:''}
            <div class="o-terms"><b>${base}</b><span>Script ${Math.round(f.quality)}/100</span></div>
            ${compact?'':`<p class="o-extra">${heat} · ${f.shootingDays} shooting days<br>${term}
                ${prev.length?'<br>Studio average in genre '+delta(avg)+' ('+prev.length+')':''}</p>`}
            <div class="o-actions"><button class="greenlight-btn o-btn" data-script-id="${esc(f.id)}">Cast &amp; budget</button>
            ${compact||f.isSequel||f.letter?'':link('pin',f.pinned?'Unpin':'Pin',f.id)}</div></div></article>`;
    }
    function renderScripts() {
        const s=state(), all=available();
        if (!['all','pinned','sequels','letters'].includes(filter) && !all.some(f=>f.genre===filter)) filter='all';
        let list = all.filter(x=>filter==='all'||filter==='letters'&&x.letter||filter==='pinned'&&x.pinned||filter==='sequels'&&x.isSequel||filter===x.genre);
        list.sort((a,b)=>order==='budget'?a.budget-b.budget:order==='quality'?b.quality-a.quality:
            order==='risk'?a.censorRisk-b.censorRisk:(b.arrivalWeek||0)-(a.arrivalWeek||0));
        const select = (id,label,opts,chosen) => `<label>${label}<select id="${id}">${opts.map(([v,n])=>
            `<option value="${esc(v)}" ${chosen===v?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
        by('available-scripts').innerHTML=`<div class="o-rule"><h2>Story department</h2>
            <span>${s.activeFilms.length} of ${capacity()} production slots occupied</span></div>
            <div class="o-toolbar">${select('o-genre','Show',[['all','All scripts'],['pinned','Pinned'],['letters','Personal projects'],['sequels','Sequels'],
                ...Array.from(new Set(all.map(f=>f.genre))).sort().map(g=>[g,pretty(g)])],filter)}
            ${select('o-order','Order by',[['delivery','Newest first'],['quality','Script score'],['budget','Lowest budget'],['risk','Least censor risk']],order)}
            <p>${list.length} scripts · Prices before casting and revisions. Pin up to three to keep them beyond three monthly deliveries. Sequels stay on file.</p></div>
            <div class="o-desk">${list.map(x=>scriptCard(x,false)).join('') || '<p class="o-empty">Nothing here yet. Change the filter or advance a month.</p>'}</div>`;
    }

    function renderLibrary() {
        const closed=state().completedFilms.filter(f=>f.distribution && !f.inTheaters);
        const sum=k=>closed.reduce((n,f)=>n+(report(f)[k]||0),0);
        const ranked=films().reverse().sort((a,b)=>shelf==='profit'?
            (b.distribution?report(b).net:-Infinity)-(a.distribution?report(a).net:-Infinity):
            shelf==='craft'?(b.finalQuality||0)-(a.finalQuality||0):new Date(b.startDate)-new Date(a.startDate));
        const best=[...closed].sort((a,b)=>report(b).net-report(a).net)[0];
        by('film-library').innerHTML=`<div class="o-rule"><h2>The picture library</h2>
            ${link('go','Awards campaign →','achievements')}</div>
            <div class="o-summary">${amount('Closed runs',closed.length)}${amount('Ticket sales',money(sum('gross')))}
            ${amount('Picture net',delta(sum('net')))}${amount('Oscars',state().stats.oscarsWon || 0)}</div>
            <p class="o-note">Closed runs include rights sales. Picture net excludes studio overhead. ${best?'Best result so far · '+esc(best.title)+' ('+delta(report(best).net)+').':''}</p>
            <div class="o-actions"><button class="o-link" data-retrospective>Retrospective</button>${[['latest','Recent'],['profit','Net earnings'],['craft','Final quality']].map(([v,n])=>link('shelf',n,v,v===shelf?'o-btn':'o-link')).join('')}</div>
            <div class="o-wall">${ranked.map(hung).join('') || '<p class="o-empty">Greenlight a script to start your library. Each picture keeps its cast, cut and financial results.</p>'}</div>`;
    }
    const madeIn = f => new Date(f.releaseDate || f.startDate || state().currentDate).getFullYear();
    function status(f) {
        const r=report(f);
        return inCut().includes(f) ? 'Preview decision' : awaiting(f) ? 'Ready to release' :
            !f.distribution ? pretty(f.phase) : f.inTheaters ? 'Theaters · week '+r.week :
            r?.strategy==='states_rights' ? 'Rights sold' : 'Run closed';
    }
    function hung(f) {
        const net=f.distribution && report(f)?.net;
        return `<button class="o-hung" data-office="picture" data-id="${esc(f.id)}" aria-label="Open the file on ${esc(f.title)}">${billed(f)}
            <span><b class="${net<0?'o-red':''}">${f.distribution?delta(net):status(f)}</b>${madeIn(f)}${f.finalQuality?' · '+f.finalQuality+'/100':''}</span></button>`;
    }
    /** Everything the studio kept on one picture. */
    function pictureFile(f) {
        if(!f)return;
        const r=f.distribution && report(f), cut=f.screening, person=(who,job)=>who?.name
            ? `<div>${Faces.html(who)}<span><b>${esc(who.name)}</b>${job}</span></div>` : '';
        const action = inCut().includes(f) ? link('cut','See the preview →',f.id,'o-btn') : awaiting(f) ?
            link('release','Book theaters →',f.id,'o-btn') : f.distribution ? link('release',r.canExpand?'Consider expansion →':'Read the returns →',f.id,'o-link') :
            link('production','Cost sheet →',f.id,'o-link');
        HollywoodMogul.showModal(`<div class="o-sheet pic-file"><div class="pic-sheet">${billed(f)}</div><div class="pic-copy">
            <div class="o-kicker">${pretty(f.genre)} · ${madeIn(f)} · ${status(f)}</div><h2>${esc(f.title)}</h2>
            <p>${esc(f.description)}</p>
            <div class="pic-company">${person(f.leadActors?.[0],'Star')}${person(f.director,'Director')}</div>
            ${cut?`<figure class="pic-card"><blockquote>“${esc(cut.response)}”</blockquote><figcaption>Preview card, after ${esc(cut.title.replace(/^./,c=>c.toLowerCase()))}. You said ${esc('“'+cut.choice+'”')}</figcaption></figure>`:''}
            ${f.letter?`<p><b>${f.letter.kept==null?'Promised the ending':f.letter.kept?'Promise kept':'Recut over objection'}</b> · ${esc(f.letter.from)}${f.letter.reply?' · “'+esc(f.letter.reply)+'”':''}</p>`:''}
            <div class="o-summary">${amount('Film cost',money(r?r.cost:f.actualBudget||f.originalBudget))}
                ${r?amount('Ticket sales',money(r.gross))+amount(f.inTheaters?'Net to date':'Picture net',delta(r.net)):''}
                ${amount(f.finalQuality?'Final quality':'Working score',Math.round(f.finalQuality||f.currentQuality||f.scriptQuality||0)+'/100')}</div>
            <div class="o-actions">${cut && window.Trailers?.can() ? link('trailer','Run the trailer',f.id,'o-btn') : ''}${action}${link('close','Close')}</div>
            </div></div>`);
    }

    function renderBooks() {
        const s=state(), loans=s.finances?.loans || [];
        const pay=FinancialSystem.calculateTotalMonthlyPayments(s), overhead=s.monthlyBurn;
        const offered=FinancialSystem.getAvailableLoans(), tx=FinancialSystem.getRecentTransactions(24);
        const due=s.debtPaymentSchedule;
        const debt=loans.reduce((a,x)=>a+x.remainingBalance,s.debt||0);
        const perMonth=overhead+pay;
        const averageDays=30.44;

        const firstDate=s.activeFilms.length?Math.min(...s.activeFilms.map(f=>ProductionSystem.weeksRemaining(f,s))):null;
        const burnToFirst=firstDate!=null?Math.ceil(firstDate*7/averageDays*perMonth):null;
        by('financial-details').innerHTML=`<div class="o-rule"><h2>The books</h2>${link('go','Picture returns →','archive')}</div>
            <div class="o-summary">${amount('Cash',money(s.cash))}${amount('Overhead / mo',money(overhead))}
            ${amount('Next loan payments',money(pay))}${amount('Total principal owed',money(debt))}</div>
            <p class="o-note">At today’s costs, cash covers approximately ${Math.max(0,s.cash/Math.max(1,perMonth)).toFixed(1)} months of overhead and loan service.
            ${firstDate!=null?'Your next film needs roughly '+money(burnToFirst)+' of carrying time. ':''}Estimate excludes new receipts, estate payments and release costs.</p>
            ${s.debt && due?`<div class="o-urgent">The estate owes ${money(s.debt)}. Next payment of ${money(Math.min(s.debt,due.amount))} in ${weeks(due.nextPayment-s.gameWeek+1)}.</div>`:''}
            <div class="o-layout"><div>
            <div class="o-rule"><h3>Recent entries</h3></div>
            ${tx.map(t=>`<div class="o-entry"><small>${day(t.date)}</small><span>${esc(t.description)}</span><b class="${t.amount<0?'o-red':''}">${delta(t.amount)}</b></div>`).join('')||'<p>The ledger opens with your first transaction.</p>'}
            </div><aside><div class="o-rule"><h3>Financing</h3></div>
            ${loans.map(x=>`<p>${esc(x.lender)} · ${money(x.remainingBalance)} · ${x.paymentsRemaining} payments left</p>`).join('')}
            ${s.finances?.mobFavorsOwed?`<p class="o-red">Favors owed to Carmine · ${s.finances.mobFavorsOwed}</p>`:''}
            ${offered.map(x=>`<div class="o-loan"><h4>${esc(x.name)}</h4>
                <p>Up to ${money(x.maxAmount)} · ${x.terms}</p>
                ${link('borrow','Review terms →',x.type)}</div>`).join('')||'<p>No new credit available.</p>'}
            </aside></div>`;
    }
    function borrow(id) {
        const l=FinancialSystem.LOAN_TYPES[id];
        const terms={MOB:'Carmine collects in favors. Each costs reputation and attracts federal attention.',
            ADVANCE_DISTRIBUTOR:'While you owe money, new releases must book theaters. Your studio keeps 40% of ticket sales for the entire run, even after repayment.',
            PRIVATE_INVESTOR:'Interest is charged monthly on the balance outstanding.',
            BANK:'Payments include principal and interest on the outstanding balance.'};
        HollywoodMogul.showModal(`<div class="o-sheet"><div class="o-kicker">Credit agreement</div><h2>${esc(l.name)}</h2>
            <p>${terms[id]}</p><label>Amount · ${money(l.minAmount)} to ${money(l.maxAmount)}
            <input id="credit-size" type="number" step="1" min="${l.minAmount}" max="${l.maxAmount}" value="${l.minAmount}"></label>
            <p id="credit-terms"></p><div class="o-actions"><button class="o-btn" id="accept-credit">Accept loan</button>${link('close','Cancel')}</div></div>`,
            {onShow:()=>{
                const input=by('credit-size'), accept=by('accept-credit');
                input.oninput=()=>{
                    const n=input.valueAsNumber, term=FinancialSystem.calculateLoanTerm(n,l);
                    accept.disabled=!Number.isSafeInteger(n)||n<l.minAmount||n>l.maxAmount;
                    text('credit-terms',accept.disabled?'Enter a whole dollar amount within the range.':
                        term+' months · '+(100*l.baseInterestRate).toFixed(1)+'% monthly · first payment '+money(Math.floor(n/term)+Math.floor(n*l.baseInterestRate))+
                        (id==='MOB'?' · '+Math.ceil(n/100000)+' favor(s)':''));
                };
                input.oninput();
                accept.onclick=()=>{
                    const r=FinancialSystem.takeLoan(id,input.valueAsNumber);
                    showNotification(r.success?'Loan received':'Loan declined',r.success?money(r.loan.originalAmount):r.message);
                    updateDashboard();
                };
            }});
    }
    function showGuide() {
        HollywoodMogul.showModal(`<div class="o-sheet"><div class="o-kicker">A new studio head’s first week</div><h2>Getting a picture made</h2>
            <p><b>Read a script.</b> Compare the premise, script score and basic production cost. Pin one to keep it on your desk. Casting is free to explore.</p>
            <p><b>Sign a company.</b> Choose a director, a lead and a schedule. Greenlighting pays the production cost up front. Keep several months of overhead and enough for prints. The books show your obligations.</p>
            <p><b>Roll the camera.</b> Next decision skips up to thirteen weeks and stops for business. A quiet lot advances to the next script delivery. A month or a week lets you control timing.</p>
            <p><b>Trust your audience.</b> Choose a cut at the preview. Craft, audience appeal, cash and an artist’s trust can pull in different directions. A director you back may send a personal project. Those offers last six months.</p>
            <p><b>Book theaters.</b> Balance the cost of a wide opening against a limited run or a sale of rights. Check a limited opening after one week for expansion. Review results in Pictures and campaign for awards before the season closes.</p>
            <p><b>Stay open through 1949.</b> Click the scenario objective for your particular assignment. Save in this browser or export a copy from Manage. Press ? for this guide.</p>
            <div class="o-actions">${link('close','Back to work','','o-btn')}</div></div>`);
    }
    function production(f) {
        if(!f)return;
        const schedule=Object.entries(f.schedule||{});
        HollywoodMogul.showModal(`<div class="o-sheet"><div class="o-kicker">Daily production report · ${day(state().currentDate)}</div>
            <h2>${esc(f.title)}</h2><p>${esc(f.description)}</p>
            <div class="o-summary">${amount('Committed',money(f.originalBudget))}${amount('Overages',money((f.actualBudget||f.originalBudget)-f.originalBudget))}
            ${amount('Working score',Math.round(f.currentQuality || f.scriptQuality))}${amount('To go','~'+weeks(ProductionSystem.weeksRemaining(f,state())))}</div>
            ${schedule.map(([phase,n])=>`<div class="o-entry"><span>${phase===f.phase?'Now →':''}</span>${pretty(phase)}<b>${weeks(n)}</b></div>`).join('')}
            <p>${f.delayWeeks?'Delays remaining · '+weeks(f.delayWeeks)+'. ':''}The budget is prepaid. Normal weekly spending draws on that budget. New charges and overhead come out of cash.</p>
            ${link('close','Back to work','','o-btn')}</div>`);
    }
    function onChange(e) {
        if (e.target.id==='o-genre') filter=e.target.value;
        else if (e.target.id==='o-order') order=e.target.value;
        else return;
        renderScripts(); by(e.target.id).focus({preventScroll:true});
    }
    function onClick(e) {
        const button=e.target.closest?.('[data-office]');
        if(!button)return;
        const {office:key,id}=button.dataset;
        switch(key) {
            case 'go': return showSection(id);
            case 'package': return Packaging.open(id);
            case 'picture': return pictureFile(films().find(f=>String(f.id)===id));
            case 'trailer': return Trailers.run(films().find(f=>String(f.id)===id));
            case 'production': return production(films().find(f=>String(f.id)===id));
            case 'pin': {
                const x=ScriptLibrary.getScriptById(id);
                if(x?.letter || x?.isSequel) return;
                if(x && !x.pinned && available().filter(f=>f.pinned).length>=3) {
                    return showNotification('Three scripts pinned','Unpin one to make room.','warning');
                }
                if(x) x.pinned=!x.pinned;
                renderScripts();
                return;
            }
            case 'cut': return Screening.open(id);
            case 'release': return ReleaseDesk.open(id);
            case 'shelf': shelf=id; return renderLibrary();
            case 'step': return step();
            case 'mission': return ScenarioUI.showScenarioProgress();
            case 'guide': return showGuide();
            case 'close': return HollywoodMogul.closeModal();
            case 'press': return NewspaperSystem.showNewspaper(state());
            case 'borrow': return borrow(id);
        }
    }
    function showNotification(title,message,type='info') {
        const node=document.createElement('div');
        node.className='o-alert '+type;
        node.textContent=title+' · '+message;
        const root=by('notifications');
        if(!root)return;
        while(root.children.length>=2)root.firstChild.remove();
        root.appendChild(node);
        setTimeout(()=>node.remove(),3200);
    }
    function updateTalentSection() { window.TalentDesk?.updateTalentSection(); }
    function updateAchievementsSection() { window.Honors?.render(); }
    return {
        init, destroy, updateDashboard, showSection, showNotification, showGuide,
        showDistributionModal: id=>ReleaseDesk.open(id),
        updateAchievementsSection, updateTalentSection,
        showTechnologyModal:()=>showSection('studio'),
        signTalent:(...args)=>window.TalentDesk.signTalent(...args),
        releaseContract:(...args)=>window.TalentDesk.releaseContract(...args),
        completePendingGreenlight:()=>window.Integration.completeIntegrationGreenlight()
    };
})();
