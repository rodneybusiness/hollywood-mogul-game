/**
 * Personal projects are earned from the people who made an earlier film.
 * The letter travels with the script and the picture, through saves. This
 * system uses a keyed tie break and never advances the simulation's RNG.
 */
window.DirectorsLetters = (() => {
    'use strict';
    const stories = [
        {
            title: 'The Man Who Came With the Piano', genre: 'comedy', budget: 82000, quality: 78,
            description: 'A family buys a piano at auction. A pianist arrives Monday, plays for eight hours and asks which entrance he should use tomorrow.',
            pitch: 'My father used to put his coat on every morning and go to an office that had fired him. We found out when he retired.',
            reel: { title: 'The time clock', scene: 'Years later the family sells the piano. On Monday he comes in, takes off his coat and sits down at the empty wall.',
                close: ['He plays the whole piece. All we hear is his shoe working the pedal.', 'I heard the music anyway. Explain that.'],
                broad: ['Pan next door. The new owner is banging on the wall in the wrong key.', 'My boy started banging back.'] },
            keeps: 'I brought my mother to the second show. She knew whose shoes they were.',
            breaks: 'It got a laugh. You’ll remember that was never in dispute.'
        },
        {
            title: 'Please Hold for the Ocean', genre: 'romance', budget: 96500, quality: 81,
            description: 'A hotel switchboard operator falls in love with the man in 612. All summer he has been paying long distance to listen to the sea.',
            pitch: 'I want to make a love story in which we never have to rent the sea.',
            reel: { title: 'Six minutes, collect', scene: 'He checks out. At midnight, alone in the exchange, she gets a call from a pay station on the pier.',
                close: ['Let us watch her listen. She starts to charge him and stops.', 'My sister does that job. Thank you for the little pencil behind her ear.'],
                broad: ['He puts the receiver down. A wave comes through the door of the booth.', 'My date was holding his trousers up by the cuffs.'] },
            keeps: 'The girl from the exchange downstairs has seen it three times on the pass you gave her.',
            breaks: 'We rented the sea after all.'
        },
        {
            title: 'County Line', genre: 'western', budget: 113000, quality: 83,
            description: 'Two towns elect the same sheriff. On the one day a week he belongs to neither, a girl hires him to track down her mother.',
            pitch: 'I keep thinking about the fellow who rides back with somebody else’s good news.',
            reel: { title: 'One fare', scene: 'The sheriff has found her. From the platform he helps the girl onto the train. He bought one ticket.',
                close: ['Keep the camera on him. The train takes the light with it.', 'I stayed to see if he moved.'],
                broad: ['She reaches back out with his badge. He has robbed himself.', 'I want her elected by the next picture.'] },
            keeps: 'We lost the platform on Wednesday. You kept the shadow.',
            breaks: 'She’ll make a fine sheriff for somebody.'
        },
        {
            title: 'Apartment 4½', genre: 'horror', budget: 63000, quality: 76,
            description: 'A rent collector finds a tenant living on the landing between the fourth and fifth floors. The receipts go back a hundred years.',
            pitch: 'It’s a good little part for a child. We’d need a very old child.',
            reel: { title: 'The growth chart', scene: 'He strips the wallpaper in the stairwell. Underneath are pencil marks with dates and the tenant’s name.',
                close: ['Start at the ceiling. Each birthday he gets smaller.', 'I made my husband paper over the pantry when we got home.'],
                broad: ['The tenant is behind him with a pencil. It’s the collector’s turn.', 'I dropped my hat over the balcony.'] },
            keeps: 'They asked how we did it. Two carpenters, one pencil, and the nerve you lent me.',
            breaks: 'You’ve got your scream. Please leave my key at the desk.'
        },
        {
            title: 'Excuse the Mess', genre: 'crime', budget: 87500, quality: 82,
            description: 'A cleaning lady wipes her son’s fingerprints off the wrong window and spends the night trying to put them back.',
            pitch: 'Every crook I’ve photographed gets a mother for one scene. Give me ninety minutes with her.',
            reel: { title: 'Soap and water', scene: 'At dawn the detective comes to the kitchen. She tells him her boy hasn’t been home in years.',
                close: ['He dries one cup and puts it away. He leaves the other one for her.', 'When he put the cup away I knew he’d grown up on that street.'],
                broad: ['An arm comes out of the laundry chute and reaches for the toast.', 'A terrible thing to laugh at. I did.'] },
            keeps: 'My boy says he knew the minute he saw the second cup. I’ve decided to believe him.',
            breaks: 'It’s his picture again.'
        },
        {
            title: 'The Understudy’s Funeral', genre: 'musical', budget: 149000, quality: 85,
            description: 'An understudy comes back for his own funeral. The star is out sick and there is nobody else who knows the steps.',
            pitch: 'Let me give the best number to a man in the back row. I spent nine years there.',
            reel: { title: 'Eight bars short', scene: 'The line starts to dance. He has eight bars before the lid goes down.',
                close: ['He passes his solo down the line. One step apiece.', 'You could tell which one of them taught the others.'],
                broad: ['He taps out the last eight bars on the inside of the lid.', 'The ushers were doing it on the exit doors.'] },
            keeps: 'The fellow at the far left used to be my partner. He called.',
            breaks: 'I know what the preview said. I was sitting in the back row.'
        },
        {
            title: 'My Brother’s Coat', genre: 'drama', budget: 92000, quality: 86,
            description: 'A tailor has been letting out a dead boy’s coat for twelve years. One afternoon a grown man comes to collect it.',
            pitch: 'A man I knew once made clothes for the age his son would have been. He did very good work.',
            reel: { title: 'Room to grow', scene: 'The stranger has paid. His hand is on the door when the tailor calls him back.',
                close: ['He lets down the cuffs another inch.', 'I am sixty-two and my father still does that.'],
                broad: ['There’s a photograph sewn into the lining. The stranger takes out the other half.', 'I missed my bus waiting for the next show to see the photograph again.'] },
            keeps: 'I went back into the room after they left. Somebody had folded the coat.',
            breaks: 'Next time I’ll bring you a story I heard from a stranger.'
        },
        {
            title: 'The Last Laugh Track', genre: 'comedy', budget: 74000, quality: 80,
            description: 'A radio comedian hires his ex-wife to sit in the audience because he can’t tell where the jokes go without her.',
            pitch: 'This one is going to cost a marriage. Luckily I’ve already paid.',
            reel: { title: 'Dead air', scene: 'He sees her empty seat. The engineer is holding up five fingers and counting down.',
                close: ['He tells a joke so private that only one person, at home, laughs.', 'My husband leaned over and said a word I hadn’t heard since our honeymoon.'],
                broad: ['The entire orchestra jumps into her seat at once.', 'My favorite was the very polite man with the bassoon.'] },
            keeps: 'I’ll tell you what the joke meant some night when we’ve got the time.',
            breaks: 'I’ll send the orchestra to your office.'
        }
    ];
    const month = s => s.currentDate.getFullYear() * 12 + s.currentDate.getMonth();
    const story = film => film.letter && stories.find(p => p.title === film.letter.title);

    function offer(s, film) {
        const director = film.director;
        if (!s.interactiveCuts || film.letter || !director?.talentId ||
            film.screening?.artistId !== director.talentId || s.gameYear >= 1950 ||
            (s.letterWeek && s.gameWeek - s.letterWeek < 78) ||
            s.availableScripts.some(x => x.letter && x.available !== false)) return;
        const history = s.lettersSent || [];
        const fresh = stories.filter(x => !history.includes(x.title));
        if (!fresh.length) return;
        const matches = fresh.filter(x => director.genres?.includes(x.genre));
        const pool = matches.length ? matches : fresh;
        const pick = window.GameRNG.intInRange(s.runSeed, 'letter/' + film.id, 0, pool.length - 1);
        const {title, genre, quality, budget, description, pitch} = pool[pick];
        const letter = {title, pitch, from:director.name, directorId:director.talentId, previous:film.title};
        s.availableScripts.push({
            title, sourceTitle:title, genre, quality, budget, description, letter, year:s.gameYear,
            shootingDays:budget > 100000 ? 27 : 19, censorRisk:genre === 'crime' ? 65 : 25,
            id:'letter_' + film.id, available:true, arrived:month(s), arrivalWeek:s.gameWeek
        });
        s.letterWeek = s.gameWeek;
        s.lettersSent = [...history, title];
        window.HollywoodMogul.addAlert({type:'production', priority:'high',
            message:director.name + ' sent you a personal script, “' + title + '”. You have six months.'});
    }

    // The alternate print is already cut for the exhibitors. If the
    // studio exercises its override, skip the director's finishing time.
    function expeditedWeeks(film) {
        if (!film.letter || film.phase !== 'POST_PRODUCTION') return 0;
        const remaining = (film.schedule?.POST_PRODUCTION || 0) - (film.weeksInCurrentPhase || 0);
        return Math.min(2, Math.max(0, remaining - 1));
    }
    function settle(s, film, cut) {
        const project = story(film);
        if (!project) return;
        const kept = cut.artist.talentId === film.letter.directorId;
        film.letter.kept = kept;
        film.letter.reply = kept ? project.keeps : project.breaks;
        if (!kept) {
            const saved = expeditedWeeks(film);
            film.letter.weeksSaved = saved;
            if (saved) film.schedule.POST_PRODUCTION -= saved;
            s.reputation = Math.max(0, s.reputation - 7);
            film.letter.awayUntil = s.gameWeek + 52;
        }
        window.HollywoodMogul.addAlert({type:kept ? 'success' : 'warning', priority:'high',
            message:film.letter.from + ' on “' + film.title + '” · ' + film.letter.reply});
    }
    function unavailable(s, id) {
        return [...s.activeFilms, ...s.completedFilms].some(f =>
            f.letter?.directorId === id && f.letter.awayUntil > s.gameWeek);
    }
    return {offer, story, settle, unavailable, expeditedWeeks};
})();
