/**
 * HOLLYWOOD MOGUL - ACHIEVEMENT SYSTEM
 * 30+ achievements tracking milestones, secrets, and player accomplishments
 */

window.AchievementSystem = (function() {
    'use strict';

    const releaseYear = film => window.AwardsSystem.releaseYear(film);
    const startYear = state => state.scenario?.startDate ? new Date(state.scenario.startDate).getFullYear() : 1933;
    const settlement = film => film.distribution && window.BoxOfficeSystem.getSettlement(film);
    const profitable = film => {
        const result = settlement(film);
        return result?.complete && result.net > 0;
    };

    /**
     * Achievement database - 30+ achievements across categories
     */
    const ACHIEVEMENTS = {
        // Production Achievements
        first_film: {
            id: 'first_film',
            title: 'Lights, Camera, Action!',
            description: 'Greenlight your first film',
            icon: '🎬',
            category: 'production',
            points: 10,
            checkCondition: (gameState) => {
                return gameState.stats.filmsProduced >= 1 || !!gameState.activeFilms?.length;
            }
        },

        prolific_producer: {
            id: 'prolific_producer',
            title: 'Prolific Producer',
            description: 'Produce 10 films',
            icon: '🎞️',
            category: 'production',
            points: 25,
            checkCondition: (gameState) => {
                return gameState.stats.filmsProduced >= 10;
            }
        },

        hollywood_legend: {
            id: 'hollywood_legend',
            title: 'Hollywood Legend',
            description: 'Produce 25+ films',
            icon: '🏆',
            category: 'production',
            points: 50,
            checkCondition: (gameState) => {
                return gameState.stats.filmsProduced >= 25;
            }
        },

        quality_over_quantity: {
            id: 'quality_over_quantity',
            title: 'Quality Over Quantity',
            description: 'Produce a film with quality 90+',
            icon: '⭐',
            category: 'production',
            points: 30,
            checkCondition: (gameState) => {
                return (gameState.completedFilms || []).some(f => (f.finalQuality || f.currentQuality || 0) >= 90);
            }
        },

        masterpiece: {
            id: 'masterpiece',
            title: 'Masterpiece',
            description: 'Produce a film with quality 95+',
            icon: '💎',
            category: 'production',
            points: 50,
            secret: true,
            checkCondition: (gameState) => {
                return (gameState.completedFilms || []).some(f => (f.finalQuality || f.currentQuality || 0) >= 95);
            }
        },

        // Financial Achievements
        first_profit: {
            id: 'first_profit',
            title: 'In the Black',
            description: 'Earn your first profit from a film',
            icon: '💰',
            category: 'financial',
            points: 15,
            checkCondition: (gameState) => {
                return (gameState.completedFilms || []).some(profitable);
            }
        },

        deep_pockets: {
            id: 'deep_pockets',
            title: 'Deep Pockets',
            description: 'Earn a film profit and hold at least $250,000',
            icon: '💵',
            category: 'financial',
            points: 30,
            checkCondition: (gameState) => {
                return gameState.cash >= 250000 && unlockedAchievements.has('first_profit');
            }
        },

        movie_mogul: {
            id: 'movie_mogul',
            title: 'Movie Mogul',
            description: 'Earn a film profit and hold at least $500,000',
            icon: '🏛️',
            category: 'financial',
            points: 50,
            checkCondition: (gameState) => {
                return gameState.cash >= 500000 && unlockedAchievements.has('first_profit');
            }
        },

        box_office_king: {
            id: 'box_office_king',
            title: 'Box Office King',
            description: 'Reach $1,000,000 in theatrical grosses',
            icon: '👑',
            category: 'financial',
            points: 40,
            checkCondition: (gameState) => {
                return (gameState.stats.boxOfficeTotal || 0) >= 1000000;
            }
        },

        blockbuster: {
            id: 'blockbuster',
            title: 'Blockbuster!',
            description: 'Collect $200,000 from one film, including ancillary income',
            icon: '💥',
            category: 'financial',
            points: 35,
            checkCondition: (gameState) => {
                return (gameState.completedFilms || []).some(f => {
                    const r = settlement(f);
                    return r && r.receipts + r.ancillary >= 200000;
                });
            }
        },

        // Survival Achievements
        survived_depression: {
            id: 'survived_depression',
            title: 'Depression Survivor',
            description: 'Make it to 1940',
            icon: '📰',
            category: 'survival',
            points: 20,
            checkCondition: (gameState) => {
                return startYear(gameState) < 1940 && gameState.gameYear >= 1940;
            }
        },

        survived_war: {
            id: 'survived_war',
            title: 'War Years Veteran',
            description: 'Run the studio through wartime into 1946',
            icon: '🎖️',
            category: 'survival',
            points: 30,
            checkCondition: (gameState) => {
                return startYear(gameState) <= 1945 && gameState.gameYear >= 1946;
            }
        },

        survived_huac: {
            id: 'survived_huac',
            title: 'Red Scare Survivor',
            description: 'Keep the studio open through the end of 1949',
            icon: '⚠️',
            category: 'survival',
            points: 40,
            checkCondition: (gameState) => {
                return startYear(gameState) <= 1947 && gameState.gameYear >= 1950;
            }
        },

        golden_age_complete: {
            id: 'golden_age_complete',
            title: 'Golden Age Survivor',
            description: 'Survive the Golden Age era (reach 1950)',
            icon: '🏅',
            category: 'survival',
            points: 50,
            checkCondition: (gameState) => {
                return gameState.gameYear >= 1950;
            }
        },

        full_history: {
            id: 'full_history',
            title: 'Living Legend',
            description: 'Survive the full golden age, 1933 to the 1950 epilogue',
            icon: '👑',
            category: 'survival',
            points: 200,
            checkCondition: (gameState) => {
                var endYear = (window.GameConstants && window.GameConstants.TIME && window.GameConstants.TIME.GAME_END_YEAR) || 1950;
                return startYear(gameState) === 1933 && gameState.gameYear >= endYear && !gameState.gameEnded;
            }
        },

        // Reputation Achievements
        rising_star: {
            id: 'rising_star',
            title: 'Rising Star',
            description: 'Reach reputation 60',
            icon: '🌟',
            category: 'reputation',
            points: 20,
            checkCondition: (gameState) => {
                return gameState.reputation >= 60;
            }
        },

        industry_respect: {
            id: 'industry_respect',
            title: 'Industry Respect',
            description: 'Reach reputation 80',
            icon: '🎭',
            category: 'reputation',
            points: 35,
            checkCondition: (gameState) => {
                return gameState.reputation >= 80;
            }
        },

        legendary_studio: {
            id: 'legendary_studio',
            title: 'Legendary Studio',
            description: 'Reach reputation 95+',
            icon: '👑',
            category: 'reputation',
            points: 50,
            secret: true,
            checkCondition: (gameState) => {
                return gameState.reputation >= 95;
            }
        },

        // Historical Achievements
        pre_code_pioneer: {
            id: 'pre_code_pioneer',
            title: 'Pre-Code Pioneer',
            description: 'Release three pictures before July 1934',
            icon: '🎭',
            category: 'historical',
            points: 25,
            checkCondition: (gameState) => {
                const preCodeFilms = (gameState.completedFilms || []).filter(f =>
                    releaseYear(f) && (releaseYear(f) < 1934 || (releaseYear(f) === 1934 &&
                        (f.distribution?.releaseDate?.month || new Date(f.releaseDate).getMonth() + 1) < 7))
                );
                return preCodeFilms.length >= 3;
            }
        },

        wartime_patriot: {
            id: 'wartime_patriot',
            title: 'Wartime Patriot',
            description: 'Produce 5+ war films during WWII (1941-1945)',
            icon: '🎖️',
            category: 'historical',
            points: 30,
            checkCondition: (gameState) => {
                const warFilms = (gameState.completedFilms || []).filter(f =>
                    f.genre === 'war' && releaseYear(f) >= 1941 && releaseYear(f) <= 1945
                );
                return warFilms.length >= 5;
            }
        },

        friendly_witness: {
            id: 'friendly_witness',
            title: 'The Names You Gave',
            description: 'Cooperated with HUAC. History will remember — and so will the people you named.',
            icon: '⚖️',
            category: 'historical',
            points: 0,
            secret: true,
            checkCondition: (gameState) => {
                return (gameState.longTermEffects || []).includes('cooperative_witness');
            }
        },

        artistic_integrity: {
            id: 'artistic_integrity',
            title: 'Artistic Integrity',
            description: 'Defy HUAC and protect your employees',
            icon: '🎨',
            category: 'historical',
            points: 50,
            secret: true,
            checkCondition: (gameState) => {
                return (gameState.longTermEffects || []).includes('blacklisted') ||
                       (gameState.longTermEffects || []).includes('huac_target');
            }
        },

        // Oscar Achievements
        oscar_nominated: {
            id: 'oscar_nominated',
            title: 'Oscar Nominated',
            description: 'Receive your first Oscar nomination',
            icon: '🏆',
            category: 'oscars',
            points: 25,
            checkCondition: (gameState) => {
                return (gameState.stats.oscarNominations || 0) >= 1;
            }
        },

        oscar_winner: {
            id: 'oscar_winner',
            title: 'Oscar Winner',
            description: 'Win your first Oscar',
            icon: '🏆',
            category: 'oscars',
            points: 40,
            checkCondition: (gameState) => {
                return (gameState.stats.oscarsWon || 0) >= 1;
            }
        },

        oscar_dynasty: {
            id: 'oscar_dynasty',
            title: 'Oscar Dynasty',
            description: 'Win 5+ Oscars',
            icon: '👑',
            category: 'oscars',
            points: 75,
            checkCondition: (gameState) => {
                return (gameState.stats.oscarsWon || 0) >= 5;
            }
        },

        // Genre Achievements
        genre_specialist_noir: {
            id: 'genre_specialist_noir',
            title: 'Noir Specialist',
            description: 'Produce 5+ film noir pictures',
            icon: '🕵️',
            category: 'genre',
            points: 30,
            checkCondition: (gameState) => {
                const noirFilms = (gameState.completedFilms || []).filter(f => ['noir', 'film_noir'].includes(f.genre));
                return noirFilms.length >= 5;
            }
        },

        genre_specialist_musical: {
            id: 'genre_specialist_musical',
            title: 'Musical Maestro',
            description: 'Produce 5+ musicals',
            icon: '🎵',
            category: 'genre',
            points: 30,
            checkCondition: (gameState) => {
                const musicals = (gameState.completedFilms || []).filter(f => f.genre === 'musical');
                return musicals.length >= 5;
            }
        },

        renaissance_studio: {
            id: 'renaissance_studio',
            title: 'Renaissance Studio',
            description: 'Produce films in 8+ different genres',
            icon: '🎬',
            category: 'genre',
            points: 40,
            checkCondition: (gameState) => {
                const genres = new Set((gameState.completedFilms || []).map(f => f.genre));
                return genres.size >= 8;
            }
        },

        // Challenge Achievements
        bootstrapper: {
            id: 'bootstrapper',
            title: 'Bootstrapper',
            description: 'Complete the game without taking any loans',
            icon: '💪',
            category: 'challenge',
            points: 50,
            secret: true,
            checkCondition: (gameState) => {
                var endYear = (window.GameConstants && window.GameConstants.TIME && window.GameConstants.TIME.GAME_END_YEAR) || 1950;
                var loans = (gameState.finances && gameState.finances.loans) || [];
                var everBorrowed = (gameState.finances && gameState.finances.transactions || [])
                    .some(t => /loan approved/i.test(t.description || ''));
                return gameState.gameYear >= endYear && loans.length === 0 && !everBorrowed && !gameState.hasBorrowed;
            }
        },

        perfectionist: {
            id: 'perfectionist',
            title: 'Perfectionist',
            description: 'Finish with at least ten films, all rated 60 or better',
            icon: '⭐',
            category: 'challenge',
            points: 60,
            secret: true,
            checkCondition: (gameState) => {
                var endYear = (window.GameConstants && window.GameConstants.TIME && window.GameConstants.TIME.GAME_END_YEAR) || 1950;
                if (gameState.gameYear < endYear) return false;
                const lowQualityFilms = (gameState.completedFilms || []).filter(f => (f.finalQuality ?? f.currentQuality ?? 100) < 60);
                return lowQualityFilms.length === 0 && gameState.stats.filmsProduced >= 10;
            }
        },

        risk_taker: {
            id: 'risk_taker',
            title: 'Risk Taker',
            description: 'Fall below $5,000, then recover above $10,000',
            icon: '🎲',
            category: 'challenge',
            points: 30,
            checkCondition: (gameState) => {
                // Track minimum cash reached
                if (gameState.minCashReached == null) gameState.minCashReached = gameState.cash;
                if (gameState.cash < gameState.minCashReached) {
                    gameState.minCashReached = gameState.cash;
                }
                return gameState.minCashReached < 5000 && gameState.cash > 10000;
            }
        },

        speed_runner: {
            id: 'speed_runner',
            title: 'A Picture a Month',
            description: 'Release twelve pictures in one calendar year',
            icon: '⚡',
            category: 'challenge',
            points: 40,
            secret: true,
            checkCondition: (gameState) => {
                const counts = {};
                return (gameState.completedFilms || []).some(f => {
                    const year = releaseYear(f);
                    if (!year) return false;
                    counts[year] = (counts[year] || 0) + 1;
                    return counts[year] >= 12;
                });
            }
        },

        // Secret/Easter Egg Achievements
        orson_welles: {
            id: 'orson_welles',
            title: 'Citizen Kane',
            description: 'Finish a release rated 90 or better at a loss',
            icon: '🎭',
            category: 'secret',
            points: 35,
            secret: true,
            checkCondition: (gameState) => {
                return (gameState.completedFilms || []).some(f => {
                    if ((f.finalQuality ?? 0) < 90) return false;
                    const result = settlement(f);
                    return result?.complete && result.net < 0;
                });
            }
        },

        b_movie_factory: {
            id: 'b_movie_factory',
            title: 'B-Movie Factory',
            description: 'Produce 10 films with budgets under $50,000',
            icon: '📼',
            category: 'secret',
            points: 25,
            secret: true,
            checkCondition: (gameState) => {
                const bMovies = (gameState.completedFilms || []).filter(f => (f.originalBudget || Infinity) < 50000);
                return bMovies.length >= 10;
            }
        },

        epic_ambition: {
            id: 'epic_ambition',
            title: 'Epic Ambition',
            description: 'Produce a film with a $200,000+ budget',
            icon: '🎪',
            category: 'secret',
            points: 35,
            secret: true,
            checkCondition: (gameState) => {
                return (gameState.completedFilms || []).some(f => (f.originalBudget || 0) >= 200000);
            }
        },

        scandal_survivor: {
            id: 'scandal_survivor',
            title: 'Scandal Survivor',
            description: 'Navigate 5+ crisis events successfully',
            icon: '🎭',
            category: 'secret',
            points: 40,
            secret: true,
            checkCondition: (gameState) => {
                return (gameState.crises || []).filter(c => c.resolved).length >= 5;
            }
        }
    };

    // Track unlocked achievements
    let unlockedAchievements = new Set();

    /**
     * Check all achievements against current game state
     */
    function checkAchievements(gameState) {
        const newlyUnlocked = [];
        if (gameState.finances?.loans?.length) gameState.hasBorrowed = true;

        for (const achievementId in ACHIEVEMENTS) {
            const achievement = ACHIEVEMENTS[achievementId];

            // Skip if already unlocked
            if (unlockedAchievements.has(achievementId)) {
                continue;
            }

            // Check if condition is met
            if (achievement.checkCondition(gameState)) {
                unlockAchievement(achievementId, gameState);
                newlyUnlocked.push(achievement);
            }
        }

        return newlyUnlocked;
    }

    /**
     * Unlock an achievement
     */
    function unlockAchievement(achievementId, gameState) {
        if (!Object.hasOwn(ACHIEVEMENTS, achievementId) || unlockedAchievements.has(achievementId)) return;

        unlockedAchievements.add(achievementId);
        const achievement = ACHIEVEMENTS[achievementId];


        // Add to game state
        if (!gameState.achievementsUnlocked) {
            gameState.achievementsUnlocked = [];
        }
        gameState.achievementsUnlocked.push({
            id: achievementId,
            unlockedAt: new Date(gameState.currentDate),
            gameWeek: gameState.gameWeek,
            gameYear: gameState.gameYear
        });

        // Add points to total
        if (!gameState.achievementPoints) {
            gameState.achievementPoints = 0;
        }
        gameState.achievementPoints += achievement.points;
        showAchievementNotification(achievement);
        window.EventBus?.emit('achievement:unlocked', { id: achievementId });
    }

    /**
     * Show achievement notification
     */
    let noticeTimer;
    function showAchievementNotification(achievement) {
        // Accumulate simultaneous awards in one announcement, away from controls.
        let notice = document.querySelector('.achievement-notification');
        if (!notice) {
            notice = document.createElement('div');
            notice.className = 'achievement-notification';
            notice.setAttribute('role', 'status');
            document.body.appendChild(notice);
        }
        const count = Number(notice.dataset.count || 0) + 1;
        notice.dataset.count = count;
        notice.textContent = count === 1 ? '★  ' + achievement.title + '  ·  ' + achievement.points + ' pts'
            : '★  ' + count + ' new milestones in Awards';
        clearTimeout(noticeTimer);
        noticeTimer = setTimeout(() => notice.remove(), 3200);
    }

    /**
     * Get all achievements
     */
    function getAllAchievements() {
        return ACHIEVEMENTS;
    }

    /**
     * Get unlocked achievements
     */
    function getUnlockedAchievements() {
        return Array.from(unlockedAchievements).map(id => ACHIEVEMENTS[id]);
    }

    /**
     * Get achievement progress
     */
    function getProgress() {
        const total = Object.keys(ACHIEVEMENTS).length;
        const unlocked = unlockedAchievements.size;
        const percentage = Math.round((unlocked / total) * 100);

        return {
            total,
            unlocked,
            percentage,
            remaining: total - unlocked
        };
    }

    /**
     * Get achievements by category
     */
    function getAchievementsByCategory(category) {
        const achievements = [];

        for (const id in ACHIEVEMENTS) {
            const achievement = ACHIEVEMENTS[id];
            if (achievement.category === category) {
                achievements.push({
                    ...achievement,
                    unlocked: unlockedAchievements.has(id)
                });
            }
        }

        return achievements;
    }

    /**
     * Get total achievement points
     */
    function getTotalPoints() {
        let total = 0;
        for (const id of unlockedAchievements) {
            total += ACHIEVEMENTS[id].points;
        }
        return total;
    }

    /**
     * Reset achievements (for new game)
     */
    function reset() {
        unlockedAchievements.clear();
        clearTimeout(noticeTimer);
        document.querySelector('.achievement-notification')?.remove();
    }

    /**
     * Load achievements from game state
     */
    function loadFromGameState(gameState) {
        reset();
        if (Array.isArray(gameState.achievementsUnlocked)) {
            for (const record of gameState.achievementsUnlocked) {
                if (record && Object.hasOwn(ACHIEVEMENTS, record.id)) unlockedAchievements.add(record.id);
            }
        }
    }

    window.EventBus?.on('game:started', reset);
    window.EventBus?.on('game:loaded', () => loadFromGameState(window.HollywoodMogul.getGameState()));
    window.EventBus?.on('film:greenlit', () => {
        const state = window.HollywoodMogul.getGameState();
        if (state.activeFilms?.length) unlockAchievement('first_film', state);
    });
    window.EventBus?.on('film:released', () => checkAchievements(window.HollywoodMogul.getGameState()));

    // Public API
    return {
        checkAchievements,
        unlockAchievement,
        getAllAchievements,
        getUnlockedAchievements,
        getProgress,
        getAchievementsByCategory,
        getTotalPoints,
        reset,
        loadFromGameState,
        ACHIEVEMENTS
    };
})();
