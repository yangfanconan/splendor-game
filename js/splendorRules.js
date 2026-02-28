/**
 * Splendor 核心规则模块
 * 负责：宝石管理、卡牌购买、贵族判定、胜利结算
 */
var Splendor = Splendor || {};

Splendor.Rules = (function() {
    'use strict';

    // 常量定义
    var GEM_COLORS = ['red', 'blue', 'green', 'white', 'black'];
    var WINNING_POINTS = 15;
    var MAX_RESERVED = 3;
    var INITIAL_GEM_COUNT = 7;
    var INITIAL_GOLD_COUNT = 5;

    // 贵族卡配置 (需要 3 种颜色各 4 张卡牌)
    var NOBLES_CONFIG = [
        { require: { red: 4, blue: 4, green: 4 }, points: 3 },
        { require: { red: 4, blue: 4, white: 4 }, points: 3 },
        { require: { red: 4, blue: 4, black: 4 }, points: 3 },
        { require: { red: 4, green: 4, white: 4 }, points: 3 },
        { require: { red: 4, green: 4, black: 4 }, points: 3 },
        { require: { red: 4, white: 4, black: 4 }, points: 3 },
        { require: { blue: 4, green: 4, white: 4 }, points: 3 },
        { require: { blue: 4, green: 4, black: 4 }, points: 3 },
        { require: { blue: 4, white: 4, black: 4 }, points: 3 },
        { require: { green: 4, white: 4, black: 4 }, points: 3 }
    ];

    // 开发卡配置
    var CARDS_CONFIG = {
        tier1: [
            { cost: { red: 1, blue: 1, green: 1, white: 1, black: 0 }, points: 0, bonus: 'red' },
            { cost: { red: 1, blue: 2, green: 0, white: 0, black: 0 }, points: 0, bonus: 'blue' },
            { cost: { red: 0, blue: 1, green: 2, white: 0, black: 0 }, points: 0, bonus: 'green' },
            { cost: { red: 2, blue: 0, green: 1, white: 0, black: 0 }, points: 0, bonus: 'white' },
            { cost: { red: 0, blue: 0, green: 2, white: 1, black: 0 }, points: 0, bonus: 'black' },
            { cost: { red: 0, blue: 2, green: 0, white: 1, black: 0 }, points: 0, bonus: 'red' },
            { cost: { red: 1, blue: 0, green: 0, white: 2, black: 0 }, points: 0, bonus: 'blue' },
            { cost: { red: 0, blue: 0, green: 0, white: 2, black: 1 }, points: 0, bonus: 'green' },
            { cost: { red: 2, blue: 1, green: 0, white: 0, black: 0 }, points: 0, bonus: 'white' },
            { cost: { red: 0, blue: 0, green: 1, white: 0, black: 2 }, points: 0, bonus: 'black' },
            { cost: { red: 1, blue: 0, green: 2, white: 0, black: 0 }, points: 0, bonus: 'red' },
            { cost: { red: 0, blue: 1, green: 0, white: 2, black: 0 }, points: 0, bonus: 'blue' },
            { cost: { red: 0, blue: 0, green: 0, white: 1, black: 2 }, points: 0, bonus: 'green' },
            { cost: { red: 1, blue: 2, green: 0, white: 0, black: 0 }, points: 0, bonus: 'white' },
            { cost: { red: 2, blue: 0, green: 0, white: 1, black: 0 }, points: 0, bonus: 'black' },
            { cost: { red: 0, blue: 0, green: 2, white: 0, black: 1 }, points: 0, bonus: 'red' },
            { cost: { red: 0, blue: 1, green: 0, white: 0, black: 2 }, points: 0, bonus: 'blue' },
            { cost: { red: 0, blue: 2, green: 1, white: 0, black: 0 }, points: 0, bonus: 'green' },
            { cost: { red: 1, blue: 0, green: 0, white: 0, black: 2 }, points: 0, bonus: 'white' },
            { cost: { red: 0, blue: 0, green: 1, white: 2, black: 0 }, points: 0, bonus: 'black' }
        ],
        tier2: [
            { cost: { red: 2, blue: 2, green: 1, white: 0, black: 0 }, points: 1, bonus: 'red' },
            { cost: { red: 3, blue: 0, green: 0, white: 2, black: 0 }, points: 1, bonus: 'blue' },
            { cost: { red: 0, blue: 3, green: 0, white: 0, black: 2 }, points: 1, bonus: 'green' },
            { cost: { red: 0, blue: 0, green: 3, white: 2, black: 0 }, points: 1, bonus: 'white' },
            { cost: { red: 2, blue: 0, green: 0, white: 0, black: 3 }, points: 1, bonus: 'black' },
            { cost: { red: 0, blue: 2, green: 3, white: 0, black: 0 }, points: 1, bonus: 'red' },
            { cost: { red: 0, blue: 0, green: 2, white: 3, black: 0 }, points: 1, bonus: 'blue' },
            { cost: { red: 3, blue: 2, green: 0, white: 0, black: 0 }, points: 1, bonus: 'green' },
            { cost: { red: 0, blue: 3, green: 2, white: 0, black: 0 }, points: 1, bonus: 'white' },
            { cost: { red: 2, blue: 0, green: 3, white: 0, black: 0 }, points: 1, bonus: 'black' },
            { cost: { red: 0, blue: 2, green: 0, white: 3, black: 0 }, points: 1, bonus: 'red' },
            { cost: { red: 3, blue: 0, green: 2, white: 0, black: 0 }, points: 1, bonus: 'blue' },
            { cost: { red: 0, blue: 0, green: 0, white: 2, black: 3 }, points: 1, bonus: 'green' },
            { cost: { red: 2, blue: 3, green: 0, white: 0, black: 0 }, points: 1, bonus: 'white' },
            { cost: { red: 0, blue: 0, green: 3, white: 0, black: 2 }, points: 1, bonus: 'black' }
        ],
        tier3: [
            { cost: { red: 3, blue: 3, green: 3, white: 0, black: 0 }, points: 2, bonus: 'red' },
            { cost: { red: 0, blue: 3, green: 3, white: 3, black: 0 }, points: 2, bonus: 'blue' },
            { cost: { red: 0, blue: 0, green: 3, white: 3, black: 3 }, points: 2, bonus: 'green' },
            { cost: { red: 3, blue: 0, green: 0, white: 3, black: 3 }, points: 2, bonus: 'white' },
            { cost: { red: 3, blue: 3, green: 0, white: 0, black: 3 }, points: 2, bonus: 'black' },
            { cost: { red: 3, blue: 0, green: 3, white: 3, black: 0 }, points: 2, bonus: 'red' },
            { cost: { red: 0, blue: 3, green: 0, white: 3, black: 3 }, points: 2, bonus: 'blue' },
            { cost: { red: 3, blue: 3, green: 3, white: 3, black: 0 }, points: 2, bonus: 'green' },
            { cost: { red: 0, blue: 3, green: 3, white: 3, black: 3 }, points: 2, bonus: 'white' },
            { cost: { red: 3, blue: 0, green: 3, white: 3, black: 3 }, points: 2, bonus: 'black' },
            { cost: { red: 7, blue: 0, green: 0, white: 0, black: 0 }, points: 3, bonus: 'red' },
            { cost: { red: 0, blue: 7, green: 0, white: 0, black: 0 }, points: 3, bonus: 'blue' },
            { cost: { red: 0, blue: 0, green: 7, white: 0, black: 0 }, points: 3, bonus: 'green' },
            { cost: { red: 0, blue: 0, green: 0, white: 7, black: 0 }, points: 3, bonus: 'white' },
            { cost: { red: 0, blue: 0, green: 0, white: 0, black: 7 }, points: 3, bonus: 'black' }
        ]
    };

    // 游戏状态
    var state = {
        gemBank: {},
        goldCount: 0,
        cards: { tier1: [], tier2: [], tier3: [] },
        nobles: [],
        players: [],
        currentPlayer: 0,
        round: 1,
        gameMode: 'single',
        isPlaying: false,
        selectedGems: [],
        reservedCards: [[], []]
    };

    // 初始化宝石库
    function initGemBank() {
        state.gemBank = {};
        GEM_COLORS.forEach(function(color) {
            state.gemBank[color] = INITIAL_GEM_COUNT;
        });
        state.goldCount = INITIAL_GOLD_COUNT;
    }

    // 洗牌
    function shuffle(array) {
        for (var i = array.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var temp = array[i];
            array[i] = array[j];
            array[j] = temp;
        }
        return array;
    }

    // 初始化卡牌
    function initCards() {
        state.cards = { tier1: [], tier2: [], tier3: [] };
        
        ['tier1', 'tier2', 'tier3'].forEach(function(tier) {
            CARDS_CONFIG[tier].forEach(function(card, index) {
                state.cards[tier].push({
                    id: tier + '_' + index,
                    tier: tier,
                    cost: Object.assign({}, card.cost),
                    points: card.points,
                    bonus: card.bonus,
                    reserved: false
                });
            });
        });

        // 洗牌
        ['tier1', 'tier2', 'tier3'].forEach(function(tier) {
            shuffle(state.cards[tier]);
        });
    }

    // 初始化贵族
    function initNobles() {
        state.nobles = [];
        var noblesCopy = NOBLES_CONFIG.map(function(n, i) {
            return {
                id: 'noble_' + i,
                require: Object.assign({}, n.require),
                points: n.points,
                achieved: false
            };
        });
        shuffle(noblesCopy);
        state.nobles = noblesCopy.slice(0, 4);
    }

    // 初始化游戏
    function initGame(mode) {
        state.gameMode = mode;
        state.round = 1;
        state.currentPlayer = 0;
        state.isPlaying = true;
        state.selectedGems = [];
        state.reservedCards = [[], []];

        initGemBank();
        initCards();
        initNobles();

        var playerCount = mode === 'two' ? 2 : 2;
        state.players = [];

        for (var i = 0; i < playerCount; i++) {
            state.players.push({
                id: i,
                name: mode === 'two' ? '玩家' + (i + 1) : (i === 0 ? '玩家' : 'AI'),
                isHuman: mode === 'two' ? true : (i === 0),
                gems: { red: 0, blue: 0, green: 0, white: 0, black: 0, gold: 0 },
                cards: { tier1: [], tier2: [], tier3: [] },
                nobles: [],
                reservedCards: [],
                prestige: 0,
                gemBonus: { red: 0, blue: 0, green: 0, white: 0, black: 0 }
            });
        }

        return getState();
    }

    // 获取游戏状态
    function getState() {
        return {
            gemBank: state.gemBank,
            goldCount: state.goldCount,
            cards: state.cards,
            nobles: state.nobles,
            players: state.players,
            currentPlayer: state.currentPlayer,
            round: state.round,
            gameMode: state.gameMode,
            isPlaying: state.isPlaying,
            selectedGems: state.selectedGems,
            reservedCards: state.reservedCards
        };
    }

    // 拿取宝石（3 个不同）
    function takeThreeDifferent(colors) {
        if (colors.length !== 3) return { success: false, message: '必须选择 3 个宝石' };
        
        var player = state.players[state.currentPlayer];
        var valid = true;
        
        for (var i = 0; i < colors.length; i++) {
            var color = colors[i];
            if (state.gemBank[color] <= 0) {
                valid = false;
                break;
            }
        }
        
        if (!valid) return { success: false, message: '宝石不足' };
        
        for (var j = 0; j < colors.length; j++) {
            var c = colors[j];
            state.gemBank[c]--;
            player.gems[c]++;
        }
        
        return { success: true, message: '拿取成功' };
    }

    // 拿取宝石（2 个相同）
    function takeTwoSame(color) {
        if (state.gemBank[color] < 4) return { success: false, message: '该颜色宝石不足 4 个' };
        
        var player = state.players[state.currentPlayer];
        state.gemBank[color] -= 2;
        player.gems[color] += 2;
        
        return { success: true, message: '拿取成功' };
    }

    // 拿取黄金
    function takeGold() {
        if (state.goldCount <= 0) return { success: false, message: '黄金已用完' };
        
        var player = state.players[state.currentPlayer];
        state.goldCount--;
        player.gems.gold++;
        
        return { success: true, message: '拿取成功' };
    }

    // 归还宝石
    function returnGems(color, count) {
        var player = state.players[state.currentPlayer];
        if (player.gems[color] < count) return { success: false, message: '宝石不足' };
        
        player.gems[color] -= count;
        state.gemBank[color] += count;
        
        return { success: true };
    }

    // 检查是否可以购买卡牌
    function canBuyCard(card) {
        var player = state.players[state.currentPlayer];
        var cost = card.cost;
        
        for (var color in cost) {
            if (cost[color] > 0) {
                var available = player.gems[color] + player.gemBonus[color] + player.gems.gold;
                if (available < cost[color]) return false;
            }
        }
        return true;
    }

    // 购买卡牌
    function buyCard(tier, cardIndex, useReserved) {
        var player = state.players[state.currentPlayer];
        var card;
        
        if (useReserved) {
            var reservedIndex = player.reservedCards.findIndex(function(c) {
                return c && c.id === tier + '_' + cardIndex;
            });
            if (reservedIndex === -1) return { success: false, message: '未预留该卡牌' };
            card = player.reservedCards[reservedIndex];
            player.reservedCards.splice(reservedIndex, 1);
        } else {
            var cardList = state.cards[tier];
            if (cardIndex >= cardList.length) return { success: false, message: '卡牌不存在' };
            card = cardList[cardIndex];
        }
        
        if (!canBuyCard(card)) return { success: false, message: '宝石不足' };
        
        // 扣除宝石
        var cost = card.cost;
        var goldUsed = 0;
        
        for (var color in cost) {
            if (cost[color] > 0) {
                var fromBonus = Math.min(cost[color], player.gemBonus[color]);
                var fromGems = Math.min(cost[color] - fromBonus, player.gems[color]);
                var remaining = cost[color] - fromBonus - fromGems;
                
                player.gems[color] -= fromGems;
                goldUsed += remaining;
            }
        }
        
        player.gems.gold -= goldUsed;
        
        // 添加卡牌
        player.cards[tier].push(card);
        player.gemBonus[card.bonus]++;
        player.prestige += card.points;
        
        // 从牌堆移除
        if (!useReserved) {
            state.cards[tier].splice(cardIndex, 1);
        }
        
        // 检查贵族
        var noblesAchieved = checkNobles(player);
        
        // 检查胜利
        var won = checkWin();
        
        return {
            success: true,
            message: '购买成功',
            card: card,
            noblesAchieved: noblesAchieved,
            won: won
        };
    }

    // 预留卡牌
    function reserveCard(tier, cardIndex) {
        var player = state.players[state.currentPlayer];
        
        if (player.reservedCards.length >= MAX_RESERVED) {
            return { success: false, message: '最多预留 3 张卡牌' };
        }
        
        var cardList = state.cards[tier];
        if (cardIndex >= cardList.length) return { success: false, message: '卡牌不存在' };
        
        var card = cardList[cardIndex];
        state.cards[tier].splice(cardIndex, 1);
        player.reservedCards.push(card);
        
        // 如果黄金还有，拿 1 个
        if (state.goldCount > 0) {
            state.goldCount--;
            player.gems.gold++;
        }
        
        return { success: true, message: '预留成功' };
    }

    // 检查贵族
    function checkNobles(player) {
        var achieved = [];
        
        for (var i = 0; i < state.nobles.length; i++) {
            var noble = state.nobles[i];
            if (noble.achieved) continue;
            
            var met = true;
            for (var color in noble.require) {
                var cardCount = getPlayerCardCountByColor(player, color);
                if (cardCount < noble.require[color]) {
                    met = false;
                    break;
                }
            }
            
            if (met) {
                noble.achieved = true;
                player.nobles.push(noble);
                player.prestige += noble.points;
                achieved.push(noble);
            }
        }
        
        return achieved;
    }

    // 获取玩家某颜色卡牌数量
    function getPlayerCardCountByColor(player, color) {
        var count = 0;
        ['tier1', 'tier2', 'tier3'].forEach(function(tier) {
            player.cards[tier].forEach(function(card) {
                if (card.bonus === color) count++;
            });
        });
        return count;
    }

    // 检查胜利
    function checkWin() {
        for (var i = 0; i < state.players.length; i++) {
            if (state.players[i].prestige >= WINNING_POINTS) {
                return true;
            }
        }
        return false;
    }

    // 下一回合
    function nextTurn() {
        state.currentPlayer++;
        if (state.currentPlayer >= state.players.length) {
            state.currentPlayer = 0;
            state.round++;
        }
        return state.currentPlayer;
    }

    // 检查宝石持有上限（最多 10 个）
    function checkGemLimit(playerIndex) {
        var player = state.players[playerIndex];
        var total = 0;
        for (var color in player.gems) {
            total += player.gems[color];
        }
        
        if (total <= 10) return { ok: true };
        
        return {
            ok: false,
            excess: total - 10,
            message: '宝石超过 10 个，请归还'
        };
    }

    // 获取当前玩家
    function getCurrentPlayer() {
        return state.players[state.currentPlayer];
    }

    // 获取对手
    function getOpponent() {
        return state.players.find(function(p) { return !p.isHuman; });
    }

    // 初始化
    function init() {
        console.log('Splendor Rules initialized');
    }

    return {
        init: init,
        initGame: initGame,
        getState: getState,
        takeThreeDifferent: takeThreeDifferent,
        takeTwoSame: takeTwoSame,
        takeGold: takeGold,
        returnGems: returnGems,
        canBuyCard: canBuyCard,
        buyCard: buyCard,
        reserveCard: reserveCard,
        checkNobles: checkNobles,
        checkWin: checkWin,
        nextTurn: nextTurn,
        checkGemLimit: checkGemLimit,
        getCurrentPlayer: getCurrentPlayer,
        getOpponent: getOpponent,
        getPlayerCardCountByColor: getPlayerCardCountByColor,
        GEM_COLORS: GEM_COLORS,
        WINNING_POINTS: WINNING_POINTS
    };
})();
