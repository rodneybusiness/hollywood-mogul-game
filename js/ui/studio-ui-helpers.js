/* Studio lot. Use the same eligibility and price the simulator will enforce. */
(() => {
    'use strict';
    const money = n => '$' + Math.round(n).toLocaleString('en-US');
    const state = () => HollywoodMogul.getGameState();
    const groups = {
        soundStages: ['Sound stages','purchaseSoundStage'],
        backlots: ['Standing sets','purchaseBacklot'],
        specialFacilities: ['Departments','purchaseSpecialFacility'],
        research: ['Technology','purchaseTechnology']
    };
    function benefits(x) {
        const b=x.benefits || {};
        return [
            b.concurrentProductions && '+'+b.concurrentProductions+' concurrent',
            b.productionSpeedBonus && b.productionSpeedBonus+'% faster',
            b.qualityBonus && '+'+b.qualityBonus+' craft',
            b.musicalBonus && '+'+b.musicalBonus+' for musicals',
            b.revenueBonus && '+'+b.revenueBonus+'% sales',
            b.budgetMultiplier && '+'+Math.round(100*(b.budgetMultiplier-1))+'% weekly crew spend',
            b.revenueMultiplier && '+'+Math.round(100*(b.revenueMultiplier-1))+'% sales',
            b.costReduction && '−'+b.costReduction+'% shoot cost · '+(b.genres || [b.genreDiscount]).join(', ')
        ].filter(Boolean).join(' · ');
    }
    function inventory(s) {
        const available = StudioLotSystem.getAvailableFacilities(s);
        available.research=TechnologySystem.getAvailableTechnologies(s)
            .filter(item=>item.yearAvailable<=1949).map(item=>({
                ...item,canAfford:s.cash>=item.cost,meetsRequirements:item.prereqsMet && item.yearMet,
                requirementMessage:item.yearMet?'Prerequisite missing':'Available in '+item.yearAvailable
            }));
        return available;
    }
    window.updateStudioSectionFull=function() {
        const s = state(), host=document.getElementById('studio-management');
        const lot=StudioLotSystem;
        const owned=lot.getOwnedFacilities(s);
        const buildings=[...owned.soundStages,...owned.backlots,...owned.specialFacilities,...(s.technologies||[])];
        const choices=inventory(s);
        host.innerHTML=`<div class="o-summary">
            <div class="o-number"><span>Productions</span><strong>${s.activeFilms.length} / ${lot.getMaxConcurrentProductions(s)}</strong></div>
            <div class="o-number"><span>Monthly upkeep</span><strong>${money(owned.totalMaintenance+TechnologySystem.getTotalMaintenanceCost(s))}</strong></div>
            <div class="o-number"><span>Stage speed</span><strong>+${lot.getProductionSpeedBonus(s)}%</strong></div>
            <div class="o-number"><span>Expansion projects</span><strong>${buildings.length}</strong></div>
            </div>
            <p class="o-note">The fastest stage sets production speed. After five points of craft, each additional four points add one to your estimate. Upkeep is included in overhead.</p>
            ${buildings.length ? `<div class="o-rule"><h3>On the lot</h3></div>${buildings.map(x=>`<div class="o-entry">
                <b>${money(x.maintenanceCost||0)}/mo</b><span>${x.name}</span><small>${x.inherited?'Inherited':'Owned'}</small></div>`).join('')}` : ''}
            ${Object.entries(choices).filter(([,options])=>options.length).map(([group,options])=>`
            <div class="o-rule"><h3>${groups[group][0]}</h3></div>
            <div class="o-covers">${options.map(x=>`<article class="o-building">
                <div class="o-kicker">${money(x.cost)} · ${money(x.maintenanceCost)}/mo</div>
                <h4>${x.name}</h4><p>${x.description}</p><p class="o-terms">${benefits(x)}</p>
                ${x.meetsRequirements && x.canAfford?`<button class="o-btn" data-buy="${group}" data-key="${x.key}">Review purchase</button>`:
                    `<p class="o-extra">${!x.meetsRequirements?x.requirementMessage:money(x.cost-s.cash)+' short'}</p>`}
                </article>`).join('')}</div>`).join('')}`;
        host.onclick=e=>{
            const b=e.target.closest('button[data-buy]');
            if(!b || s!==state()) return;
            const group=b.dataset.buy;
            const item=choices[group].find(x=>x.key===b.dataset.key);
            if(!item)return;
            HollywoodMogul.showModal(`<div class="o-sheet"><div class="o-kicker">Capital approval</div>
                <h2>${item.name}</h2><p>${item.description}</p><p><b>${benefits(item)}</b></p><p>Pay ${money(item.cost)} today and ${money(item.maintenanceCost)} in base upkeep each month.
                Cash left after purchase · ${money(s.cash-item.cost)}.</p>
                <div class="o-actions"><button id="o-purchase" class="o-btn">Buy for ${money(item.cost)}</button>
                <button class="o-link" data-office="close">Cancel</button></div></div>`,
                {onShow:panel=>{
                    panel.querySelector('#o-purchase').onclick=()=>{
                        if (s!==state())return;
                        const service=group==='research'?TechnologySystem:lot;
                        const before=s.cash;
                        const result=service[groups[group][1]](item.key,s);
                        if(result.success) {
                            s.totalExpenses+=before-s.cash;
                            FinancialSystem.addTransaction(s.cash-before,item.name);
                            HollywoodMogul.calculateMonthlyBurn();
                        }
                        HollywoodMogul.closeModal();
                        if (result.success) window.LotStage?.built(item.id);
                        DashboardUI.showNotification(result.success?'On the lot':'Purchase declined',result.message);
                        DashboardUI.updateDashboard();
                    };
                }});
        };
    };
})();
