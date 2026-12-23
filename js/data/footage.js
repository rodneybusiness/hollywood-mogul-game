/* What is in the vault: how each still wants to be photographed, and the copy
   the trailer department writes over it. Keys are the pack's own, noir0 to noir5. */
window.FOOTAGE = (() => {
    'use strict';
    const MOVES = {
        push: { zoom: [1.07, 1.25], dolly: [0, .22] },
        creep: { zoom: [1.09, 1.16], dolly: [.02, .13] },
        pull: { zoom: [1.3, 1.09], dolly: [.24, 0], ease: 'out' },
        right: { zoom: 1.18, x: [-.045, .045], aimX: [.465, .535] },
        left: { zoom: 1.18, x: [.045, -.045], aimX: [.535, .465] },
        up: { zoom: 1.2, y: [-.04, .04], aimY: [.43, .56] },
        down: { zoom: 1.2, y: [.04, -.04], aimY: [.57, .44] },
        crash: { zoom: [1.07, 1.55], dolly: [0, .4], ease: 'in' },
        orbit: { zoom: 1.24, roll: [-.09, .09], x: [-.03, .03] },
        hold: { zoom: [1.1, 1.12], dolly: [.03, .06] }
    };
    // [move, what the audience is told to see, weather and light, rocking]
    const shots = {
        gangster: [
            ['push', 'THE STREETS!', { rain: 1, flicker: .3 }],
            ['creep', 'THE PASSWORD!', { dust: .5 }],
            ['right', 'THE MONEY!', { dust: .8, flicker: .25 }],
            ['push', 'THE GETAWAY!', { rain: .8, flicker: .5 }],
            ['pull', 'THE DOUBLE CROSS!', { fog: .35, dust: .7 }],
            ['push', 'THE BIG HOUSE!', { fog: .25 }]
        ],
        noir: [
            ['left', 'THE BLINDS!', { dust: 1, fog: .15 }],
            ['push', 'THE FOG!', { fog: .75 }],
            ['orbit', 'THE STAIRS!', { dust: .5 }],
            ['push', 'THE WRONG NUMBER!', { flicker: .5 }],
            ['creep', 'THE KEY!', { flicker: .2 }],
            ['right', 'THE PIER!', { fog: .5, water: .42 }]
        ],
        drama: [
            ['left', 'THE LAUNDRY!', { dust: .6 }],
            ['push', 'THE STRIKE!', { fog: .4 }],
            ['pull', 'THE VERDICT!', { dust: .8 }],
            ['push', 'THE LAST TRAIN!', { fog: .7 }],
            ['creep', 'THE RAIN!', { rain: .8 }],
            ['up', 'THE STAIRCASE!', { dust: .6 }]
        ],
        romance: [
            ['push', 'THE TERRACE!', { spark: 1 }],
            ['right', 'THE OCEAN!', { water: .4, spark: .5 }, .5],
            ['left', 'THE 5:15!', { fog: .5 }],
            ['creep', 'THE LETTERS!', { flicker: .8 }],
            ['push', 'THE UMBRELLA!', { rain: .9, spark: .6 }],
            ['orbit', 'THE LAST WALTZ!', { spark: 1 }]
        ],
        musical: [
            ['pull', 'THE FEATHERS!', { spark: 1 }],
            ['orbit', 'THE FORMATION!', { spark: .6 }],
            ['push', 'THE SHOES!', { spark: .5 }],
            ['right', 'THE BAND!', { spark: 1, flicker: .2 }],
            ['creep', 'THE MICROPHONE!', { dust: 1.1 }],
            ['pull', 'THE PAPER MOON!', { spark: 1.1 }]
        ],
        comedy: [
            ['push', 'THE WAITER!', {}],
            ['pull', 'THE ROADSTER!', { water: .4 }],
            ['push', 'THE GOOSE!', {}],
            ['left', 'THE PAJAMAS!', {}],
            ['down', 'THE CAKE!', { spark: .4 }],
            ['up', 'THE CLOCK!', {}, .7]
        ],
        western: [
            ['right', 'THE STRANGER!', { dust: .9, fog: .2 }],
            ['push', 'THE STREET!', { dust: 1, fog: .3 }],
            ['creep', 'THE DOOR!', { dust: .9 }],
            ['left', 'THE STAGECOACH!', { fog: .5, dust: .8 }, .4],
            ['push', 'THE BEANS!', { ember: 1, flicker: .9 }],
            ['right', 'THE CATTLE!', { water: .5, dust: .6 }]
        ],
        horror: [
            ['push', 'THE CASTLE!', { bolt: 1, rain: .8 }],
            ['right', 'THE LABORATORY!', { flicker: 1.1, bolt: .4 }],
            ['creep', 'THE CLAW!', { flicker: .4 }],
            ['push', 'THE CARETAKER!', { fog: .8, flicker: .4 }],
            ['push', 'THE DRAPES!', { flicker: 1, dust: .4 }],
            ['pull', 'THE BASEMENT!', { fog: .8 }]
        ],
        adventure: [
            ['push', 'THE STORM!', { rain: 1, bolt: .8, water: .4 }, 1],
            ['left', 'THE SWORDS!', { dust: .5, spark: .5 }],
            ['push', 'THE BRIDGE!', { fog: .4 }, .8],
            ['right', 'THE BIPLANE!', { fog: .4 }, .8],
            ['up', 'THE JAGUAR!', { fog: .4, dust: .8 }],
            ['right', 'THE CHARGE!', { fog: .4, dust: 1 }]
        ],
        war: [
            ['right', 'THE RIDGE!', { fog: .5, ember: .4 }],
            ['push', 'THE BOMBERS!', { dust: .4 }],
            ['push', 'THE BEACH!', { fog: .4, water: .4 }, 1],
            ['push', 'THE DEEP!', { water: .5, rain: .4 }, .7],
            ['up', 'THE BLITZ!', { beam: 1, fog: .25 }],
            ['creep', 'THE TELEGRAM!', {}]
        ],
        biography: [
            ['creep', 'THE IDEA!', { flicker: .9, dust: .4 }],
            ['push', 'THE SPEECH!', { dust: .7 }],
            ['pull', 'THE MIDNIGHT OIL!', { flicker: .8 }]
        ],
        mystery: [
            ['creep', 'THE LIBRARY!', { dust: .8, flicker: .2 }],
            ['right', 'THE EMPTY CHAIR!', { flicker: .5 }],
            ['push', 'THE GATE!', { snow: 1 }]
        ]
    };
    // Where a picture's trailer may borrow footage, its own department first.
    const VAULT = { crime: ['gangster', 'noir'], thriller: ['noir', 'mystery'], biography: ['biography', 'drama'], mystery: ['mystery', 'noir'] };
    const OPENERS = { gangster: [0, 3, 4], noir: [5, 1, 0], drama: [1, 3, 0], romance: [0, 1, 4], musical: [0, 1, 3], comedy: [3, 0, 1], western: [0, 1, 3],
        horror: [0, 3], adventure: [0, 4, 5], war: [0, 4, 1], biography: [1, 0], mystery: [2, 0, 1] };
    const SPLICES = { noir: ['blinds', 'dissolve'], gangster: ['wipe', 'whip'], crime: ['wipe', 'blinds'], mystery: ['blinds', 'dissolve'], thriller: ['blinds', 'flash'],
        romance: ['dissolve', 'iris'], comedy: ['iris', 'clock'], musical: ['star', 'curtain'], western: ['wipe', 'dissolve'], horror: ['flash', 'dissolve'],
        adventure: ['whip', 'wipe'], war: ['flash', 'whip'], drama: ['dissolve', 'wipe'], biography: ['dissolve', 'clock'] };

    const LINES = {
        noir: [
            ['He had one bullet', 'And two friends'],
            ['The city never sleeps', 'Neither does her husband'],
            ['Every man has his price', 'His was twenty-five a day'],
            ['She told the truth once', 'It didn’t take'],
            ['The rain came down', 'So did the alibi'],
            ['He took the case', 'She took the car']
        ],
        gangster: [
            ['He started at the bottom', 'He knew who was buried there'],
            ['A city on the take', 'A boy on the make'],
            ['Crime does not pay', 'But look at the hats'],
            ['The mob made him', 'His mother wants a word'],
            ['He owned the town', 'He owed the tailor']
        ],
        crime: [
            ['The perfect crime', 'Except for the driver'],
            ['Six men, one vault', 'Five shares'],
            ['They planned for everything', 'But Tuesday'],
            ['Every lock has a key', 'Every crook has a brother-in-law'],
            ['The bank opens at nine', 'They were early']
        ],
        mystery: [
            ['Thirteen sat down to dinner', 'Twelve asked for coffee'],
            ['The butler did not do it', 'He would like that known'],
            ['One of them is lying', 'The rest are just rude'],
            ['Somebody locked the library', 'From the inside'],
            ['The clock struck midnight', 'Somebody struck back']
        ],
        thriller: [
            ['Lock every door', 'First see who’s in'],
            ['Footsteps on the stairs', 'She lives on the ground floor'],
            ['She trusted one man', 'He keeps asking about the will'],
            ['Don’t answer the telephone', 'It’s for you'],
            ['He never forgets a face', 'He just saw yours']
        ],
        horror: [
            ['Beyond the grave', 'Just past the tool shed'],
            ['Man was not meant to know', 'He asked anyway'],
            ['It lives!', 'It has complaints'],
            ['The village warned him', 'Twice, with torches'],
            ['A nurse will be on duty', 'She has seen the picture']
        ],
        romance: [
            ['He promised her the moon', 'He had seen the bill'],
            ['Two hearts, one umbrella', 'Somebody gets wet'],
            ['She was engaged', 'Just not to him'],
            ['A love as wide as the ocean', 'He missed the boat'],
            ['They said good-bye', 'The train was late']
        ],
        comedy: [
            ['She had everything', 'Including his trousers'],
            ['Love is blind', 'Her father is not'],
            ['A million dollars in laughs', 'Four hundred in crockery'],
            ['They were made for each other', 'Nobody else would have them'],
            ['The wedding of the year', 'The year wants it back']
        ],
        musical: [
            ['A hundred dancers', 'One handrail'],
            ['Every song a hit', 'Two of them on purpose'],
            ['It sings! It taps!', 'It runs a little long'],
            ['She’s a star tonight', 'She types tomorrow'],
            ['The show must go on', 'The landlord insists']
        ],
        western: [
            ['A town without law', 'A saloon without chairs'],
            ['He came for justice', 'He stayed for the pie'],
            ['The West was wide', 'The street was narrow'],
            ['They called him Quiet', 'Nobody called him twice'],
            ['One man stood alone', 'He’d been told noon']
        ],
        adventure: [
            ['Beyond the last map', 'Past the last laundry'],
            ['A hundred swords', 'One rope bridge'],
            ['He laughed at danger', 'Danger had heard it before'],
            ['The seas ran high', 'The captain ran first'],
            ['Lost for a thousand years', 'Somebody asked directions']
        ],
        war: [
            ['They asked for volunteers', 'Then they pointed'],
            ['Nine men, one hill', 'One tin of peaches'],
            ['The letters stopped in March', 'She kept writing'],
            ['They had until dawn', 'Dawn was early'],
            ['Somebody had to go first', 'He was tallest']
        ],
        drama: [
            ['She asked for nothing', 'She got it in writing'],
            ['A family with a secret', 'A house with thin walls'],
            ['Every man has his pride', 'The bank has the rest'],
            ['He came home a stranger', 'The dog knew'],
            ['Torn from the pages of life', 'We tidied the edges']
        ],
        biography: [
            ['The world laughed at him', 'He sent the world a bill'],
            ['History left something out', 'This picture has it'],
            ['He never gave up', 'His wife has notes on that'],
            ['One man had an idea', 'Eleven men had lawyers']
        ]
    };
    const SEQUEL = ['You asked for more', 'You signed for it, too'];
    const pack = key => 'reel-' + key.replace(/\d+$/, '');

    /** Every still a genre can call on: { key, move, see, fx, rock }. */
    function vault(genre) {
        const from = (VAULT[genre] || [genre]).filter(g => shots[g]);
        return (from.length ? from : ['drama']).flatMap(g => shots[g].map(([move, see, fx, rock], i) =>
            ({ key: g + i, move: { ...MOVES[move], rock: rock || 0 }, see, fx, opens: OPENERS[g].includes(i) && g === from[0] })));
    }
    return { vault, pack, MOVES, LINES, SEQUEL, SPLICES };
})();
