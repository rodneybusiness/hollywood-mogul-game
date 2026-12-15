/** @jest-environment node */
const {createGame} = require('./harness');

test('trade paper prints paid ticket sales, posted rival runs and recorded history without future receipts', () => {
    const game = createGame({seed:185});
    const w = game.window, s = game.state, n = w.NewspaperSystem;
    const film = {id:'f1', title:'Midnight Rain', genre:'drama', phase:'COMPLETED', scriptQuality:78, originalBudget:75000};
    s.completedFilms.push(film);
    w.BoxOfficeSystem.releaseFilm(film.id,'limited');
    w.BoxOfficeSystem.processWeeklyBoxOffice();
    const rival = s.rivalStudios.mgm;
    rival.completedFilms.push({releaseDate:s.currentDate,title:'Ten to Two',boxOfficeGross:382180});
    rival.completedFilms.push({releaseDate:new w.Date(1934,1,1),title:'Future',boxOfficeGross:423000});
    rival.boxOfficeTotal = 382180;
    s.historicalEvents = [{year:1933,month:1,title:'Now'}, {year:1933,month:2,title:'Future'}];
    const before = JSON.stringify(s);
    const issue = n.generateNewspaper(s);
    expect(issue.mainHeadline.headline).toContain(film.title);
    const box = issue.boxOfficeSection;
    expect(box.player).toHaveLength(1);
    expect(box.player[0].gross).toEqual(film.distribution.boxOfficeResults.weeks[0].grossRevenue);
    expect(box.player[0].gross).toBeLessThan(film.distribution.boxOfficeResults.totalGross);
    expect(box.rivals).toHaveLength(1);
    expect(box.rivals[0].gross).toBe(382180);
    expect(issue.historicalNews.map(e => e.title)).toEqual(['Now']);
    expect(JSON.stringify(issue)).not.toMatch(/Future|boxOfficeResults/);
    expect(JSON.stringify(s)).toEqual(before);
});

test('first number respects an inherited debt and the sheet closes cleanly', () => {
    const game = createGame({seed:86,scenario:'the_inheritance'});
    const w = game.window, s = game.state;
    s.studioName = 'South <em>Gate</em>';
    w.NewspaperSystem.showNewspaper(s);
    const paper = w.document.getElementById('newspaper-modal');
    expect(paper.querySelector('em')).toBeNull();
    expect(paper.textContent).toContain('estate account');
    expect(paper.textContent).toContain('$500,000');
    paper.querySelector('.newspaper-close').click();
    expect(w.document.getElementById('newspaper-modal')).toBeNull();
});
