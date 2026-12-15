#!/usr/bin/env python3
"""Play both preview cuts through each release deal and print the settled ledger."""
from pathlib import Path
import argparse
import json
from playwright.sync_api import sync_playwright

cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument('--file', default='index.html')
cli.add_argument('--exe', default=None)
args = cli.parse_args()
pw = sync_playwright().start()
b = pw.chromium.launch(executable_path=args.exe)
p = b.new_page()
p.context.set_offline(True)
p.goto(Path(args.file).resolve().as_uri())
p.wait_for_selector('#gate-preview')
errors = []
p.on('pageerror',lambda e:errors.append(str(e)))
for i in range(2):
    for key in ['limited','wide','states_rights']:
        data=p.evaluate("""async ([i,key])=>{
    const game=HollywoodMogul;
    const q=t=>document.querySelector(t),qa=t=>[...document.querySelectorAll(t)];
    MainMenu.show();
    q('#gate-preview').click();
    let s=game.getGameState(),f=s.activeFilms[0];
    const start=s.cash;
    qa('[data-take]')[i].click();
    q('.cut-next').click();
    let forecast,wrap;
    for(let step=0;step<45;step++) {
      await Promise.resolve();await Promise.resolve();
      const a=q('.modal-overlay:not(.hidden),dialog[open]');
      if(a){
        if(q('.release-desk')){
          if(f.distribution)q('.release-desk [data-close]').click();
          else {
            forecast=BoxOfficeSystem.getDistributionStrategies(f)[key].projectedProfit;
            wrap=s.gameWeek;
            q('[data-release='+key+']').click();
          }
        }else a.querySelector('button:enabled:not(.modal-close)').click();
      }
      else if(ReleaseDesk.report(f).complete){
        const r=ReleaseDesk.report(f);
        return {cut:f.screening.role, strategy:key,wrap, estimate:forecast,gross:r.gross,net:r.net,quality:f.finalQuality,cash:s.cash,rep:s.reputation};
      }else q('#btn-next').click();
    }
    throw Error('did not settle');
  }""",[i,key])
        assert data["strategy"] == key
        print(json.dumps(data),flush=True)
assert not errors,errors
b.close()
pw.stop()
