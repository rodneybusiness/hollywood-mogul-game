/* What lands on your desk while a picture is being made. One in ten weeks, one
   to a picture. {star} and {director} are whoever is on this one; {he}, {him}
   and {his} are the star's; {new} is whoever takes over.

   A choice is [what you say, what it does, what comes of it]. Everything in the
   middle is printed on the button and everything printed happens: cost, weeks,
   quality, draw (percent at the box office), publicity, reputation, morale.
   `recast` hands the part or the megaphone to somebody on the lot, `gamble` is a
   coin toss with a line for each side, `mono` drains the color, `shelve` ends it. */
window.STUDIO_EVENTS = (() => {
    'use strict';
    const is = (...genres) => film => genres.includes(film.genre);
    const costs = least => film => film.budget >= least;

    return [
        // ------------------------------------------------------------ the cast
        {
            id: 'star_demands_rewrite', photo: 'rewrite', when: 'prep shoot', odds: .08, needs: costs(50000),
            title: 'Notes from the star',
            text: '{star} has returned the script with notes. The notes are longer than the script. {He} would like to live at the end.',
            choices: [
                ['Give {him} the pencil.', { weeks: 2, quality: -8, morale: 10 },
                    '{star} now has the last word, and most of the others.'],
                ['Point to the contract.', { quality: 10, reputation: -5, morale: -20 },
                    'The ending stands. {star} has stopped saying good morning.'],
                ['Rewrite one scene and call it a victory.', { cost: 5000, weeks: 1, quality: -3, morale: 5 },
                    '{star} won the breakfast scene and is telling people about it.'],
                ['Recast the part.', { cost: 35000, weeks: 4, quality: -15, reputation: -10, recast: 'lead' },
                    '{new} likes the ending. {new} likes everything.']
            ]
        },
        {
            id: 'star_scandal_arrest', photo: 'booking', when: 'shoot post lab', odds: .06,
            title: 'The booking photograph',
            text: '{star} swung at a columnist at one in the morning and connected. The police photographer got {his} good side.',
            choices: [
                ['Send bail and the best lawyer in town.', { cost: 20000, weeks: 1, reputation: -8 },
                    'The charge is now disturbing the peace. The columnist wants a screen test.'],
                ['Say the studio is shocked.', { draw: -15, reputation: 5, morale: -25 },
                    'The statement ran on page one. {star} has had it framed.'],
                ['Put the photograph on the lobby cards.', { cost: 8000, draw: 20, publicity: 25, reputation: -8 },
                    'Fan mail has doubled. A good deal of it is from boxers.'],
                ['Reshoot every scene with somebody else.', { cost: 60000, weeks: 8, quality: -20, reputation: 10, recast: 'lead' },
                    '{new} has never hit anybody. It shows in the fight.']
            ]
        },
        {
            id: 'actor_injured_stunt', photo: 'mattress', when: 'shoot', odds: .05,
            needs: is('action', 'western', 'adventure', 'war', 'gangster', 'crime'),
            title: 'The balcony',
            text: '{star} insisted on doing the fall {himself}. The mattress was somewhere else. The doctor says seven weeks.',
            choices: [
                ['Hold the set until the leg heals.', { cost: 15000, weeks: 7, morale: -10 },
                    'The crew has signed the plaster and is running out of plaster.'],
                ['Shoot the double from behind.', { cost: 8000, weeks: 2, quality: -12, morale: -5 },
                    'You would know that double anywhere by the back of the head. By reel five, so will everyone.'],
                ['Rewrite it for a chair.', { cost: 5000, weeks: 3, quality: -8 },
                    'The story now has a great deal of thinking in it.'],
                ['Recast, and start again.', { cost: 50000, weeks: 10, quality: -15, recast: 'lead' },
                    '{new} has asked to see the mattress.']
            ]
        },
        {
            id: 'onset_romance', photo: 'embrace', when: 'shoot post', odds: .07, needs: film => film.hasRomanticPlot,
            title: 'After the director said cut',
            text: 'The love scene was over at four. At ten past, {star} and the second lead were still playing it. Both are married, and a reporter has the photographs.',
            choices: [
                ['Buy the photographs.', { cost: 18000, reputation: -5 },
                    'You own the negatives. He swears there was only the one set.'],
                ['Leak them yourself.', { cost: 5000, draw: 25, publicity: 35, reputation: -12 },
                    'Four papers ran it. Both households are on the telephone.'],
                ['Shoot them on different days.', { cost: 12000, weeks: 3, quality: -10, morale: -15 },
                    'They haven’t met since Tuesday. The love scenes know it.'],
                ['Write them a longer kiss.', { quality: 15, draw: 15, reputation: -8 },
                    'The crew timed it. The town already has the number.']
            ]
        },
        {
            id: 'star_demands_raise', photo: 'agent', when: 'shoot', odds: .09, needs: costs(40000),
            title: 'The agent’s arithmetic',
            text: '{star}’s agent has stopped by with a pencil. Half the picture is shot, so the agent would like double.',
            choices: [
                ['Pay it.', { cost: 25000, reputation: -8 },
                    'You shook hands and counted your fingers.'],
                ['Wait for {him} to get bored.', { quality: -15, reputation: 5, morale: -30 },
                    '{star} was back on Monday and is giving you exactly what you pay for.'],
                ['Offer a piece of the profits.', { cost: 5000, reputation: 3, morale: 5 },
                    'The agent took it. You did not explain how the studio arrives at a profit.'],
                ['Recast by Friday.', { cost: 40000, weeks: 6, quality: -18, reputation: 15, recast: 'lead' },
                    'Every agent in town has heard. The commissary was very quiet at lunch.']
            ]
        },
        {
            id: 'director_star_feud', photo: 'feud', when: 'shoot', odds: .08,
            title: 'Through the script clerk',
            text: '{director} and {star} are no longer speaking. Each tells the script clerk, who tells the other. Lately she has been improving it.',
            choices: [
                ['Back {director}, and recast.', { cost: 30000, weeks: 5, quality: 10, reputation: 5, recast: 'lead' },
                    '{director} has the picture. The script clerk has a raise.'],
                ['Back {star}, and find another director.', { cost: 20000, weeks: 4, quality: -12, reputation: -5, recast: 'director' },
                    '{new} says “lovely” after every take.'],
                ['Lock them in the commissary.', { weeks: 2, morale: -10, gamble: true },
                    ['They came out arm in arm. The cook won’t say what was in the soup.',
                        'They came out an hour apart, through the same window.']],
                ['Fire them both.', { cost: 75000, weeks: 12, quality: -25, reputation: -15, recast: 'both' },
                    'The set is quiet at last. It’s also empty.']
            ]
        },
        {
            id: 'star_refuses_costar', photo: 'headlines', when: 'prep shoot', odds: .06,
            title: 'The villain of the piece',
            text: 'The villain is being played by somebody {star} used to be married to. Casting says nobody told them. It was in all the papers.',
            choices: [
                ['Recast the villain.', { cost: 15000, weeks: 2, quality: -5, morale: 10 },
                    'The new villain is very nice. Everybody says so, which is the trouble.'],
                ['Remind them both they are professionals.', { quality: -15, morale: -25 },
                    'They were extremely professional. You could be filming two bank tellers.'],
                ['Give them a bigger scene together.', { cost: 3000, quality: 15, morale: -15 },
                    'One take. The slap wasn’t in the script, and it’s in the picture.']
            ]
        },
        {
            id: 'actor_exhaustion', photo: 'ambulance', when: 'shoot', odds: .07,
            title: 'Fourteen hours a day',
            text: '{star} fainted on the big set. {director} kept rolling, since the scene could use it. The doctor was less impressed and wants two weeks.',
            choices: [
                ['Shut down for two weeks.', { cost: 12000, weeks: 2, quality: 5, morale: 10 },
                    'Everybody came back with color in their faces. The makeup department is furious.'],
                ['Shoot around {him}.', { cost: 8000, weeks: 1, quality: -8, morale: 5 },
                    'The butler now has eleven scenes.'],
                ['Put the whole company on eight hours.', { cost: 18000, weeks: 4, quality: 8, reputation: 10, morale: 20 },
                    'Two other studios have telephoned to ask you to stop.']
            ]
        },
        {
            id: 'star_better_offer', photo: 'contract', when: 'shoot', odds: .05,
            needs: film => film.leadActors?.[0]?.starPower >= 60,
            title: 'Three times the money',
            text: '{rival} has offered {star} triple for {his} next picture, beginning tomorrow. {He} is yours until the end of this one and has started checking {his} watch in the love scenes.',
            choices: [
                ['Hold {him} to the contract.', { cost: 10000, quality: -12, reputation: -5, morale: -20 },
                    '{star} is honoring every word of it, and nothing that isn’t in it.'],
                ['Let {him} go early.', { weeks: 4, quality: -10, reputation: 10, recast: 'lead' },
                    'You lost a month and gained a friend at {rival}.'],
                ['Match it.', { cost: 35000, quality: 5, reputation: -5, morale: 10 },
                    '{star} is staying. {rival} says the offer was mostly meant to annoy you.']
            ]
        },
        {
            id: 'actress_pregnant', photo: 'gown', when: 'shoot', odds: .04, needs: film => film.hasFemaleLead,
            title: 'Let out at the waist',
            text: 'Wardrobe has let out {star}’s gowns twice this month and no longer blames the laundry. {star} says she can give you six weeks. Eight, with a large enough bouquet.',
            choices: [
                ['Shoot all of her scenes now.', { cost: 20000, weeks: -1, quality: -10, morale: 10 },
                    'She finished with days to spare. Some of the scenes could have used them.'],
                ['Taller furniture, lower light.', { cost: 8000, quality: -5, reputation: 8, morale: 15 },
                    'She plays the second act from behind a sofa. Nobody at the preview asked why.'],
                ['Recast.', { cost: 45000, weeks: 8, quality: -20, recast: 'lead' },
                    'The trades printed the reason. You have had some letters.'],
                ['Write it into the story.', { cost: 12000, weeks: 3, quality: 10 },
                    'The story finally has somewhere to go. The censors would like to see the wedding.']
            ]
        },
        {
            id: 'actor_drinking', photo: 'tea', when: 'shoot', odds: .06,
            title: 'Cold tea',
            text: 'The prop man filled the decanter with cold tea, as usual. {star} sent it back. By the third take {he} was doing the drunk scene, which isn’t until Thursday.',
            choices: [
                ['Send {him} somewhere quiet for two weeks.', { cost: 5000, weeks: 2, quality: -8, morale: 5 },
                    'A postcard came. The handwriting is excellent.'],
                ['Hire somebody to sit with {him}.', { cost: 15000, weeks: 1, quality: -5, morale: -10 },
                    'The sitter has found nine bottles, one of them inside a cello.'],
                ['Recast.', { cost: 50000, weeks: 10, quality: -15, reputation: 5, recast: 'lead' },
                    '{new} drinks the tea.'],
                ['Move up the drunk scene.', { quality: 10, reputation: -15, morale: -20 },
                    'It’s the best work {star} has ever done. The crew went home without talking.']
            ]
        },
        {
            id: 'stars_feuding', photo: 'doors', when: 'shoot', odds: .08,
            title: 'Separate everything',
            text: 'Your two leads want separate dressing rooms, separate hairdressers and separate lunches. The script has them in a rowboat.',
            choices: [
                ['Give it to them.', { cost: 15000, quality: -10, morale: -15 },
                    'The rowboat has been built in two halves.'],
                ['Take them both to dinner.', { cost: 3000, weeks: 1, gamble: true },
                    ['Over coffee they discovered they both hate you. They have been wonderful since.',
                        'The soup was thrown before it could be served.']],
                ['Keep them out of the same shot.', { cost: 8000, weeks: 2, quality: -15 },
                    'It’s a love story told largely by telephone.'],
                ['Shoot the quarrel.', { quality: 12, morale: -20 },
                    'They used the good china. Wardrobe is still picking it out of the curtains.']
            ]
        },

        // -------------------------------------------------------- the director
        {
            id: 'director_demands_reshoots', photo: 'camera', when: 'shoot post', odds: .07, needs: costs(60000),
            title: 'The light was wrong',
            text: '{director} ran three weeks of rushes, sat in the dark for a while, and asked to shoot them again. All of them.',
            choices: [
                ['Do it over.', { cost: 40000, weeks: 5, quality: 20, morale: 10 },
                    'The light is right. You can see all forty thousand dollars of it.'],
                ['Pick the scenes that matter.', { cost: 18000, weeks: 2, quality: 8, morale: 5 },
                    '{director} picked nine. You settled on four.'],
                ['The light is fine.', { quality: -10, reputation: -8, morale: -25 },
                    '{director} now ends each take by asking whether you like it.'],
                ['Find somebody who likes the light.', { cost: 35000, weeks: 6, quality: -15, reputation: -12, recast: 'director' },
                    '{new} sees nothing wrong with it, or with anything else.']
            ]
        },
        {
            id: 'producer_director_clash', photo: 'money', when: 'shoot', odds: .08,
            title: 'Two memos',
            text: 'There are two memos on your desk. The producer says {director} is spending the studio’s money. {director} says the same thing and can’t see the difficulty.',
            choices: [
                ['Back the producer.', { cost: -10000, weeks: -1, quality: -15, morale: -20 },
                    'Early, under budget, and nobody can remember the second reel.'],
                ['Back {director}.', { cost: 25000, weeks: 3, quality: 15 },
                    'The staircase is marble now. It photographs like marble.'],
                ['Let the producer go.', { cost: 20000, quality: 10, morale: 5 },
                    '{director} sent champagne to the crew and the bill to you.'],
                ['Bring in two people who have met before.', { cost: 45000, weeks: 8, quality: -10, reputation: 5, recast: 'director' },
                    '{new} and the new producer agree on everything. You miss the memos.']
            ]
        },
        {
            id: 'director_fired_mid_production', photo: 'megaphone', when: 'shoot', odds: .04,
            title: 'An empty chair',
            text: 'The money in New York saw the rushes before you did, and {director} was off the lot by noon. Eighty people on the stage are waiting for somebody to say “action.”',
            choices: [
                ['Hire a steady hand.', { cost: 30000, weeks: 3, quality: 5, reputation: 5, recast: 'director' },
                    '{new} read the script in the car and had two pages shot before lunch.'],
                ['Give it to the youngest one on the lot.', { cost: 5000, weeks: 1, quality: -8, morale: 10, recast: 'assistant' },
                    '{new} said “action” in a very small voice. The crew applauded.'],
                ['Direct it yourself.', { weeks: 4, quality: -12, reputation: 15, recast: 'you', gamble: true },
                    ['The grips have asked whether you’ll do the next one.',
                        'You now know what directors do all day. You have written to apologize to several.']],
                ['Get {director} back, whatever it costs.', { cost: 50000, quality: 10, reputation: -10, morale: -15 },
                    '{director} returned with a new contract and a longer lunch.']
            ]
        },
        {
            id: 'director_vision_exceeds_budget', photo: 'drawing', when: 'prep shoot', odds: .09, needs: costs(40000),
            title: 'Five hundred extras',
            text: '{director} has drawn the last scene. It has five hundred extras, a burning city and a herd of horses. {director} says the horses are the cheap part.',
            choices: [
                ['Build it, then burn it.', { cost: 45000, weeks: 4, quality: 25 },
                    'It took a month to put up and nine minutes to burn. They’ll be talking about the nine minutes.'],
                ['Fifty extras, moving quickly.', { cost: 15000, weeks: 2, quality: -5, morale: -10 },
                    'If you look closely, the same man runs past eleven times.'],
                ['Do it in miniature.', { cost: 20000, weeks: 3, quality: 10 },
                    'The city is four feet tall and burns like Chicago.'],
                ['Cut the scene.', { cost: 8000, quality: -15, morale: -25 },
                    'The story now ends on a telephone call. {director} has sent you the drawing, framed.']
            ]
        },
        {
            id: 'director_experimental_techniques', photo: 'harness', when: 'prep shoot', odds: .06,
            title: 'Something nobody has done',
            text: '{director} wants to strap the camera to the cameraman, shoot by whatever light is in the room and let the actors find their own words. The cameraman has asked about insurance.',
            choices: [
                ['Try it on the whole picture.', { cost: 15000, quality: 10, gamble: true },
                    ['Half of it is out of focus. The other half is why people go to the movies.',
                        'It’s the only picture in town photographed almost entirely from the knees down.']],
                ['One reel, as a favor.', { cost: 8000, quality: 8, morale: 5 },
                    'The reel looks like nothing else in the picture. The editor has moved it twice.'],
                ['The camera stays on its legs.', { quality: -5, reputation: -5, morale: -20 },
                    '{director} is shooting everything from across the room, out of spite.']
            ]
        },
        {
            id: 'director_changing_script', photo: 'rewrite', when: 'shoot', odds: .07,
            title: 'The big speech',
            text: 'The writer went down to the set to hear the big speech. It’s now a shrug. {director} has been rewriting at night and forgot to mention it.',
            choices: [
                ['Put the speech back.', { cost: 12000, weeks: 2, quality: -10, morale: -15 },
                    'It runs four minutes. The writer mouthed every word.'],
                ['Keep the shrug and pay the writer.', { cost: 10000, quality: 12, reputation: -5 },
                    'The writer cashed the check and is performing the speech at parties.'],
                ['One room, one typewriter, both of them.', { cost: 5000, weeks: 1, quality: 8, morale: 5 },
                    'They kept the shrug and two lines of the speech. The right two.']
            ]
        },
        {
            id: 'director_health_failing', photo: 'bedside', when: 'shoot', odds: .04,
            title: 'Doctor’s orders',
            text: '{director} sat down between setups and couldn’t get up again. It’s the heart. The doctor wants eight weeks. You have four left to shoot.',
            choices: [
                ['Hold everything until {director} is well.', { cost: 20000, weeks: 8, quality: 5, morale: 10 },
                    'The crew sent the canvas chair to the hospital. It has been sat in.'],
                ['Run a telephone line to the bed.', { cost: 8000, weeks: 1, quality: -12, morale: -10 },
                    'The night nurse has begun giving line readings.'],
                ['Let the assistant finish it.', { cost: 5000, weeks: 2, quality: -15, morale: 5 },
                    'It’s finished, and it’s neat. You can tell where {director} sat down.']
            ]
        },
        {
            id: 'director_drunk_on_set', photo: 'chandelier', when: 'shoot', odds: .05,
            title: 'The six o’clock call',
            text: '{director} made the six o’clock call in last night’s evening clothes. Yesterday’s rushes are forty minutes of a chandelier.',
            choices: [
                ['Send {director} home for a week.', { cost: 8000, weeks: 1, quality: -8, morale: 10 },
                    '{director} came back rested, sober and sorry about the chandelier.'],
                ['Get another director.', { cost: 35000, weeks: 6, quality: -12, reputation: 5, recast: 'director' },
                    '{new} is on the set at six every morning. The rushes have that to be said for them.'],
                ['Put somebody sober beside the camera.', { cost: 12000, weeks: 1, quality: -10, morale: -15 },
                    'The chandelier is out of the picture. The flask has moved to the lens case.']
            ]
        },

        // ------------------------------------------------------- the machinery
        {
            id: 'sound_equipment_failure', photo: 'recorder', when: 'shoot', odds: .09,
            title: 'Three days of silence',
            text: 'The recorder died on Tuesday. The sound man was too embarrassed to say so until Friday. The big quarrel is now a pantomime.',
            choices: [
                ['Shoot it again.', { cost: 18000, weeks: 3, quality: 5, morale: -10 },
                    'They were angrier the second time. Everyone agrees it helped.'],
                ['Have them talk along with the picture.', { cost: 12000, weeks: 2, quality: -8 },
                    'The lips finish slightly before the sentences do.'],
                ['Print the quarrel on title cards.', { cost: 5000, quality: -20 },
                    'Hardly anybody has tried that since 1929. There was a reason.']
            ]
        },
        {
            id: 'film_stock_damaged', photo: 'hat', when: 'shoot post', odds: .03,
            title: 'What was left',
            text: 'There was a fire at the laboratory. Two weeks of negative went up in about a minute. The cameraman has brought you the rest in his hat.',
            choices: [
                ['Shoot it all again.', { cost: 50000, weeks: 10, quality: -15, morale: -30 },
                    'Everybody remembers how it went, and that’s what is wrong with it.'],
                ['Make a picture out of what’s in the hat.', { cost: 15000, weeks: 4, quality: -25 },
                    'The hero arrives in reel four. It’s very mysterious.'],
                ['Shoot only what the story can’t lose.', { cost: 25000, weeks: 6, quality: -20, morale: -15 },
                    'It runs fifty-eight minutes, and three of those are a train.'],
                ['Close the picture down.', { reputation: -30, shelve: true },
                    'The crew shook hands at the gate and went home by different streetcars.']
            ]
        },
        {
            id: 'weather_delays', photo: 'storm', when: 'shoot', odds: .06, needs: film => film.hasLocation,
            title: 'Weather permitting',
            text: 'The storm took the set, the road and the roof of the hotel. The company is safe and playing cards in the church.',
            choices: [
                ['Wait, and build it again.', { cost: 30000, weeks: 6, quality: 5, morale: -15 },
                    'The new set looks older than the old one. Everybody is pleased.'],
                ['Bring them home and use the back lot.', { cost: 20000, weeks: 3, quality: -15 },
                    'The mountains are painted. One of them has a door in it.'],
                ['Find somewhere still standing.', { cost: 25000, weeks: 4, quality: -8, morale: 5 },
                    'The next valley has the same view and a better hotel.']
            ]
        },
        {
            id: 'special_effects_failing', photo: 'wires', when: 'post', odds: .07, needs: is('horror', 'sci_fi'),
            title: 'String',
            text: 'At the preview the monster made its entrance, and a child in the third row said “string.” The house enjoyed the rest of the picture in the wrong way.',
            choices: [
                ['Hire the people who know how.', { cost: 35000, weeks: 6, quality: 20 },
                    'The child came to the second preview and didn’t say a word until the bus.'],
                ['Cut away before the string.', { cost: 8000, weeks: 2, quality: -5 },
                    'You see the scream and never the monster. A few people are calling it art.'],
                ['Take the monster out.', { cost: 5000, weeks: 1, quality: -15 },
                    'It’s now a picture about four people who are afraid of a door.'],
                ['Leave it in and sell popcorn.', { quality: -20, draw: -30 },
                    'The string has a small following in Cincinnati.']
            ]
        },
        {
            id: 'fire_on_set', photo: 'fire', when: 'shoot', odds: .04,
            title: 'The ballroom, 4 a.m.',
            text: 'A lamp fell into the drapes. The watchman got everybody out and went back for the cat. The ballroom had taken three weeks to build.',
            choices: [
                ['Build it again, exactly.', { cost: 40000, weeks: 5, quality: 5, morale: -10 },
                    'The only difference is the buckets of sand.'],
                ['Build one corner of it.', { cost: 20000, weeks: 3, quality: -10, morale: -5 },
                    'Everybody at the ball stands very close together.'],
                ['Find a real one.', { cost: 15000, weeks: 4, quality: 8 },
                    'The family would like the chandelier mentioned in the credits.'],
                ['Write the ball out.', { cost: 5000, weeks: 2, quality: -15 },
                    'The ball is now something people have just come home from.']
            ]
        },
        {
            id: 'equipment_stolen', photo: 'gateman', when: 'shoot', odds: .05,
            title: 'The camera truck',
            text: 'Somebody drove the camera truck off the lot last night, and the man on the gate waved. You are short three cameras, the good lenses and his lunch.',
            choices: [
                ['Buy new ones today.', { cost: 35000, weeks: 1, quality: 5 },
                    'The new lenses are much sharper. {star} would like the old ones back.'],
                ['Rent.', { cost: 18000, weeks: 1, quality: -5 },
                    'The rented camera hums. The sound department is calling it crickets.'],
                ['Shoot with what they left.', { cost: 5000, weeks: 2, quality: -15 },
                    'They left one lens. Everybody in the picture is the same distance away.']
            ]
        },
        {
            id: 'dailies_lighting_problems', photo: 'rushes', when: 'shoot', odds: .06,
            title: 'Very dark rushes',
            text: 'Two weeks of rushes came back black. The cameraman says that if you sit quite still, you can make out {star}.',
            choices: [
                ['Shoot it again with the lights on.', { cost: 25000, weeks: 4, quality: 5, morale: -15 },
                    'You can see everybody. One or two of them had been relying on the dark.'],
                ['See what the lab can save.', { cost: 15000, weeks: 2, quality: -10 },
                    'The lab saved most of it. It appears to be snowing indoors.'],
                ['Call it a style.', { cost: 3000, quality: -5 },
                    'Two critics have already used the word “shadows” as a compliment.'],
                ['Get another cameraman.', { cost: 35000, weeks: 5, quality: -8, morale: -20 },
                    'The new one owns a light meter, and mentions it.']
            ]
        },
        {
            id: 'costume_delays', photo: 'sleeves', when: 'prep shoot', odds: .07,
            needs: is('western', 'biography', 'adventure', 'romance', 'musical'),
            title: 'Forty coats, forty sleeves',
            text: 'The designer quit and took the sketches along. You have forty coats with one sleeve apiece and a ball gown that is mostly pins. The ball is on Monday.',
            choices: [
                ['Hire every seamstress in Los Angeles.', { cost: 30000, weeks: 2, quality: 5 },
                    'The gowns are magnificent. Nobody can sit down in one.'],
                ['Give the job to the assistant.', { cost: 15000, weeks: 3, quality: -5 },
                    'All forty coats have two sleeves. A few of the sleeves have been introduced.'],
                ['Rent from {rival}.', { cost: 12000, weeks: 1, quality: -10 },
                    'The hero’s cape has been in four pictures this year. It gets a hand.'],
                ['Move the story to the present day.', { cost: 5000, quality: -15 },
                    'The duel is now a tennis match.']
            ]
        },
        {
            id: 'miniatures_unconvincing', photo: 'fleet', when: 'shoot', odds: .05, needs: is('war', 'adventure'),
            title: 'The fleet sails at dawn',
            text: 'The battle is the whole third act. The ships are three feet long. On the screen, they look three feet long.',
            choices: [
                ['Build them ten times the size.', { cost: 40000, weeks: 6, quality: 20 },
                    'There’s a man lying down inside each one, working the guns. You have a navy.'],
                ['Ask the Navy for some film.', { cost: 8000, weeks: 2, quality: 5 },
                    'The Navy sent nine reels and asked who was playing the admiral.'],
                ['Stay on the bridge with the captain.', { cost: 5000, weeks: 1, quality: -10 },
                    'The battle now takes place in one man’s face. He does what he can.']
            ]
        },
        {
            id: 'technicolor_processing', photo: 'cans', when: 'post', odds: .06, needs: film => film.isColor,
            title: 'The line at Technicolor',
            text: 'Technicolor prints in the order the cans arrive. Yours arrived after everybody else’s. That’s eight weeks. There’s a shorter line, and it has a price.',
            choices: [
                ['Pay for the shorter line.', { cost: 25000, weeks: 2, quality: 10 },
                    'The reds are so red that a projectionist called to ask.'],
                ['Wait your turn.', { cost: 5000, weeks: 8, quality: 5 },
                    'The prints are perfect. The summer they were meant for is over.'],
                ['Print it in black and white.', { cost: 8000, quality: -15, mono: true },
                    'The green dress is gray. The woman who dyed it eleven times has gone home.']
            ]
        },

        // ---------------------------------------------------------- the story
        {
            id: 'censor_board_demands', photo: 'censor', when: 'shoot post', odds: .09, needs: (film, s) => s.censorshipActive,
            title: 'Four pages from the Code office',
            text: 'The Code office has written four pages about your picture. They object to the robe, the stairs and the word “nuts.” There’ll be no seal until all three are gone.',
            choices: [
                ['Cut all three.', { cost: 8000, weeks: 2, quality: -15 },
                    'The seal came the same afternoon. The heroine now sleeps in a coat.'],
                ['Trade the robe for the stairs.', { cost: 15000, weeks: 3, quality: -5 },
                    'You kept the stairs. Nobody is allowed to go up them.'],
                ['Open without a seal.', { cost: 5000, draw: -25, reputation: 15 },
                    'The big chains won’t touch it. A man in Tulsa has booked it for a year.'],
                ['Add a scene where everybody is sorry.', { cost: 12000, weeks: 3, quality: -10 },
                    'Four people apologize in the last reel. One of them is the butler.']
            ]
        },
        {
            id: 'test_audience_hates_ending', photo: 'lobby', when: 'post', odds: .08,
            title: 'Fifty people in the lobby',
            text: 'Fifty people left the Pasadena preview during the last reel. One went back in for a hat. The cards say “Why did he have to die?” and, twice, “Why didn’t everybody?”',
            choices: [
                ['Let him live.', { cost: 30000, weeks: 4, quality: -10, draw: 15 },
                    'He lives, marries and inherits. Pasadena stayed for all of it.'],
                ['Find another ending in the footage.', { cost: 8000, weeks: 2, quality: -5 },
                    'If you stop two minutes early, it’s a happy picture.'],
                ['Explain it on a title card.', { cost: 2000, weeks: 1, quality: -3 },
                    'The card says it was all for the best. Nobody believes the card.'],
                ['Open it as it is.', { quality: 10, draw: -40 },
                    'It’s the right ending. You may be the only one in Pasadena who thinks so.']
            ]
        },
        {
            id: 'real_world_controversy', photo: 'headlines', when: 'post lab', odds: .05,
            title: 'Too close to the headlines',
            text: 'Something very like your third act happened in Ohio on Tuesday. It’s on every front page, and people have begun leaving flowers.',
            choices: [
                ['Hold the picture for six months.', { cost: 10000, weeks: 24, publicity: -20, reputation: 10 },
                    'The cans are on a shelf with a date in grease pencil.'],
                ['Open with a card, and send Ohio some money.', { cost: 20000, reputation: 15 },
                    'The mayor wrote back by hand.'],
                ['Open on schedule.', { draw: 30, reputation: -25 },
                    'The pickets and the ticket line are sharing a sidewalk.'],
                ['Never release it.', { reputation: 5, shelve: true },
                    'There is one print, and you have the key.']
            ]
        },
        {
            id: 'rival_studio_similar_film', photo: 'rival', when: 'shoot post', odds: .07,
            title: 'Great minds',
            text: '{rival} has announced your picture. Theirs has another title and opens two months sooner. Your writer says there’s a spy on the lot. Their writer says so too.',
            choices: [
                ['Beat them to the theaters.', { cost: 40000, weeks: -4, quality: -20, draw: 20 },
                    'You’ll be first. In places, the paint on the scenery is still wet.'],
                ['Write a new third act.', { cost: 35000, weeks: 6, quality: -10 },
                    'Yours now ends in Portugal.'],
                ['Sue.', { cost: 25000, weeks: 8, reputation: -10 },
                    'The judge asked to see both pictures. He preferred theirs.'],
                ['Say yours is the good one.', { cost: 15000, publicity: 20 },
                    'Your ads say “The One You’ve Heard About.” So do theirs.']
            ]
        },
        {
            id: 'writer_credit_dispute', photo: 'typists', when: 'post', odds: .06,
            title: 'Written by',
            text: 'Three writers want the credit. One wrote the story, one wrote the dialogue, and one wrote the ending while the other two were at lunch.',
            choices: [
                ['Credit all three.', { cost: 20000, reputation: 5 },
                    'The names run in alphabetical order. That took a second meeting.'],
                ['Let a panel of writers decide.', { cost: 5000, weeks: 4, morale: -15 },
                    'The panel has chosen. The other two have moved to a different lunch table.'],
                ['Credit the first one through the door.', { reputation: -15 },
                    'Two lawyers were right behind.']
            ]
        },
        {
            id: 'historical_errors', photo: 'professor', when: 'shoot post', odds: .05, needs: is('biography', 'war', 'adventure'),
            title: 'The professor',
            text: 'You hired a professor to check the history, and he has checked it. The battle was two years later, and it was in Belgium.',
            choices: [
                ['Move it to Belgium.', { cost: 40000, weeks: 8, quality: 10 },
                    'The professor wept at the preview. He says the buttons are right.'],
                ['Open with a card that says “inspired by.”', { cost: 1000, quality: -5 },
                    'The card is doing a great deal of work.'],
                ['Thank the professor and keep going.', { quality: -8 },
                    'He has written to the newspapers. The newspapers have asked who won.']
            ]
        },
        {
            id: 'legal_threat_similarity', photo: 'novel', when: 'prep shoot post', odds: .05,
            title: 'The unpublished novel',
            text: 'A novelist says you stole the plot of a book nobody would print, and wants $50,000 for it. The book is eleven hundred pages long. Somebody here will have to read it.',
            choices: [
                ['Pay.', { cost: 50000, reputation: -10 },
                    'You own the novel now. The story department keeps a short table leg on it.'],
                ['See you in court.', { cost: 30000, weeks: 12 },
                    'The judge is on page four hundred. He says it picks up.'],
                ['Send over every draft you have.', { cost: 10000, weeks: 4, reputation: 5 },
                    'Nine drafts, all dated. The first one was about a horse. The claim has been withdrawn.']
            ]
        },
        {
            id: 'studio_head_demands_changes', photo: 'messenger', when: 'post', odds: .1, wire: true,
            title: 'A wire from the money',
            text: 'NEW YORK HAS SEEN THE ROUGH CUT STOP WE LIKE IT STOP COULD IT BE FUNNIER STOP COULD IT BE SHORTER STOP COULD IT BE SUMMER STOP',
            choices: [
                ['Make it summer.', { cost: 25000, weeks: 5, quality: -15, morale: -25 },
                    'Shorter, funnier and sunny. New York would like to know what happened to the snow.'],
                ['Wire them the preview cards.', { cost: 8000, weeks: 2, quality: 5, reputation: 10 },
                    'The answer came at midnight. “ALWAYS SAID IT WAS PERFECT STOP”'],
                ['Cut ninety seconds and say you fixed it.', { cost: 12000, weeks: 3, quality: -5 },
                    'New York says it’s like a different picture.'],
                ['Take the studio’s name off it.', { reputation: -20, morale: -40 },
                    'It will open as “A Quality Picture.” Everybody in town has worked out whose.']
            ]
        },

        // ------------------------------------------------- the world outside
        {
            id: 'government_propaganda', photo: 'captain', when: 'shoot post', odds: .06, needs: (film, s) => s.warActive,
            title: 'A visitor from Washington',
            text: 'A captain from the War Department has read your script. He would like a flag in it, and a scene where somebody buys a bond. He has brought the scene.',
            choices: [
                ['Shoot his scene.', { cost: 15000, weeks: 3, quality: -10, reputation: 8 },
                    'It runs four minutes. The captain has asked for a chair with his name on it.'],
                ['Put a flag in the window.', { cost: 5000, weeks: 1, quality: -3, reputation: 3 },
                    'It’s a small flag. The captain saluted it.'],
                ['Thank him and decline.', { reputation: -8, morale: 5 },
                    'He wrote it all down, including the spelling of your name.']
            ]
        },
        {
            id: 'religious_boycott', photo: 'pulpit', when: 'post lab', odds: .07, needs: (film, s) => s.censorshipActive,
            title: 'Condemned',
            text: 'The Legion of Decency has given your picture a C. It will be read from the pulpit on Sunday, between the sermon and the pancake breakfast.',
            choices: [
                ['Call on the bishop, and bring scissors.', { cost: 10000, weeks: 2, quality: -12, draw: -10 },
                    'The bishop was charming. It’s a B now, and he kept the scissors.'],
                ['Put the C on the poster.', { cost: 5000, draw: 25, reputation: -10 },
                    'There’s a line around the block. A priest is in it, taking names.'],
                ['Open with a warning about sin.', { cost: 2000, quality: -3 },
                    'The warning is the most popular part of the picture.']
            ]
        },
        {
            id: 'foreign_ban', photo: 'bowler', when: 'post lab', odds: .05,
            title: 'Not suitable for Britain',
            text: 'The British censor has turned the picture down, and three other countries agree with him. He objects to a kiss, a séance and a remark about the weather.',
            choices: [
                ['Cut a version for export.', { cost: 20000, weeks: 4 },
                    'In the London version, they shake hands.'],
                ['Do without Britain.', { draw: -12, reputation: 10 },
                    'You have lost an empire and kept the kiss.'],
                ['Send somebody to lunch with the censor.', { cost: 12000, weeks: 8, reputation: 5 },
                    'Eight weeks of lunch. He has given back the séance.']
            ]
        },
        {
            id: 'huac_investigator', photo: 'visitors', when: 'shoot post', odds: .08, needs: (film, s) => s.huacActive,
            title: 'Two men in gray hats',
            text: 'They would like to know what your writer was doing on the evening of November 18, 1937. The writer was at a meeting. There were sandwiches.',
            choices: [
                ['Tell them what you know.', { cost: 5000, reputation: -20 },
                    'They thanked you. The writer had cleaned out the desk before they reached the stairs.'],
                ['Stand by the writer.', { cost: 10000, draw: -10, reputation: 15 },
                    'The writer is still here. Some of your theaters aren’t.'],
                ['Keep the writer and change the name.', { cost: 15000, reputation: -10 },
                    'The screenplay is by a Mr. Philip Ames, who has never been photographed.'],
                ['Get a new writer and shoot it again.', { cost: 40000, weeks: 6, quality: -15, reputation: -15 },
                    'The new pages couldn’t offend anyone. They were written by somebody who was afraid to.']
            ]
        },
        {
            id: 'investor_pulls_out', photo: 'fortune', when: 'shoot', odds: .04, needs: costs(200000),
            title: 'The other half of the money',
            text: 'The man who was putting up $100,000 has consulted his wife, his broker and a fortune teller. It was two to one.',
            choices: [
                ['Find another man.', { cost: 20000, weeks: 3, quality: -5 },
                    'The new one is in the laundry business. He has a niece.'],
                ['Cover it yourself.', { cost: 100000, quality: 5, reputation: 10 },
                    'It’s all yours now, including the part you were worried about.'],
                ['Make half the picture.', { weeks: 2, quality: -25, morale: -30 },
                    'The cast of thousands is now a cast.'],
                ['Shut it down.', { reputation: -25, shelve: true },
                    'The sets went back to the scene dock, and the extras went back to the drugstore.']
            ]
        },
        {
            id: 'war_rationing', photo: 'nails', when: 'shoot', odds: .1,
            needs: (film, s) => s.warActive && s.currentDate >= new Date(1942, 4, 1),
            title: 'Nails',
            text: 'The War Production Board will let you have $5,000 worth of new material for sets. Your carpenter is straightening old nails. He’s on his third ballroom.',
            choices: [
                ['Apply for an exemption.', { cost: 15000, weeks: 4, quality: 3 },
                    'Washington has sent a form with which to request the form.'],
                ['Buy it from a man with a truck.', { cost: 40000, quality: 5, reputation: -6 },
                    'It’s beautiful lumber. It says “U.S. Navy” on the back.'],
                ['Use what you have.', { cost: 5000, quality: -10, reputation: 3 },
                    'The palace used to be a saloon. You can still see where the bar was.'],
                ['Put the picture away until the war is over.', { weeks: 52, reputation: -10, morale: -30 },
                    'The costumes are in mothballs. Half the crew is in the Pacific.']
            ]
        },

        // --------------------------------------------------------- good news
        {
            id: 'test_screening_triumph', photo: 'sidewalk', when: 'post', odds: .05,
            title: 'They wouldn’t go home',
            text: 'At the Glendale preview they clapped through the credits, then stood around on the sidewalk telling each other what they had just seen.',
            choices: [
                ['Buy every billboard on Sunset.', { cost: 30000, draw: 35, publicity: 40 },
                    'You can’t drive to work without seeing it. You have tried.'],
                ['Let them talk.', { cost: 5000, publicity: 25 },
                    'Your barber told you about it. You let him finish.'],
                ['Show it in four more towns.', { cost: 15000, weeks: 2, publicity: 35 },
                    'San Diego cried. Fresno stood up. Bakersfield asked for it again.']
            ]
        },
        {
            id: 'unexpected_chemistry', photo: 'camera', when: 'shoot', odds: .06,
            needs: film => film.hasRomanticPlot || is('comedy', 'musical', 'drama')(film),
            title: 'The train schedule',
            text: 'It was a scene about a train schedule. {star} and the second lead read it to each other, and the crew forgot to stop the camera.',
            choices: [
                ['Write them more.', { cost: 12000, weeks: 2, quality: 20 },
                    'They now have a scene about a bus schedule. It’s even better.'],
                ['Leave it alone.', { quality: 15 },
                    'You stood at the back and kept your hands in your pockets.'],
                ['Put them on the poster.', { cost: 8000, publicity: 30 },
                    'The artist asked what the train looked like. You told him to leave it off.']
            ]
        },
        {
            id: 'technical_breakthrough', photo: 'depth', when: 'shoot', odds: .04,
            title: 'The coffee cup',
            text: 'The cameraman has a whole room in focus, from the coffee cup to a man across the street. It took every lamp on the lot. He would like to do it again.',
            choices: [
                ['Rebuild the picture around it.', { cost: 25000, weeks: 4, quality: 25 },
                    'You can see everything. The set dresser would have liked some warning.'],
                ['Save it for two scenes.', { cost: 10000, weeks: 2, quality: 15 },
                    'The audience will lean forward twice and never know why.'],
                ['Patent it.', { cost: 15000, quality: 10, reputation: 20 },
                    'The patent office has asked for a diagram. So has {rival}.']
            ]
        },
        {
            id: 'positive_press', photo: 'columnist', when: 'shoot post lab', odds: .08,
            title: 'The one to wait for',
            text: 'A columnist spent the afternoon on your set, ate your lunch and called the picture “the one to wait for.” Two million people read that over breakfast.',
            choices: [
                ['Invite the rest of them.', { cost: 10000, publicity: 35, reputation: 15 },
                    'Nine columnists came. They ate eleven lunches.'],
                ['Close the set.', { cost: 2000, publicity: 25 },
                    'Nobody knows what is going on in there, and they’re all writing about it.'],
                ['Print the quote on everything.', { cost: 5000, publicity: 30 },
                    'It’s on the posters, the matchbooks and the commissary napkins.']
            ]
        },
        {
            id: 'star_cameo', photo: 'newsstand', when: 'shoot', odds: .03,
            title: 'The newspaper vendor',
            text: 'The biggest star in town telephoned at dinnertime and asked to play the newspaper vendor. One day, one line, an extra’s pay. No publicity, please, in a tone that meant the opposite.',
            choices: [
                ['Say yes, and tell everyone.', { cost: 8000, weeks: 1, draw: 15, publicity: 30 },
                    'The scene runs forty seconds. It’s on all the billboards.'],
                ['Say no. It would tip the boat.', { quality: 5 },
                    'The part went to a man who sells newspapers. He’s perfect.'],
                ['Write a second day.', { cost: 20000, weeks: 3, quality: 10, draw: 25, publicity: 45 },
                    'The newspaper vendor now has a past, a dog and a close-up.']
            ]
        },
        {
            id: 'perfect_location', photo: 'swing', when: 'prep shoot', odds: .07,
            title: 'Exactly as written',
            text: 'The scout drove two days north and found the house in the script. Same porch, same tree. The woman who lives there wants to know who told you about the swing.',
            choices: [
                ['Take the company there.', { cost: 15000, weeks: 2, quality: 18 },
                    'She made sandwiches for sixty. The swing is in the picture.'],
                ['Build it on the lot, as planned.', { quality: -5 },
                    'The porch is right. The tree is plaster, and nobody trusts the swing.'],
                ['Shoot both, and choose later.', { cost: 30000, weeks: 4, quality: 20 },
                    'You have two houses and one tree. The editor knows which is which.']
            ]
        }
    ];
})();
