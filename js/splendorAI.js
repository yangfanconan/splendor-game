/**
 * Splendor AI 模块
 * 负责：AI 操作逻辑（简易/中等难度）
 */
var Splendor = Splendor || {};

Splendor.AI = (function() {
    'use strict';

    var difficulty = 'medium';
    var GEM_COLORS = ['red', 'blue', 'green', 'white', 'black'];

    function init() {
        console.log('Splendor AI initialized');
    }

    function setDifficulty(level) {
        difficulty = level;
    }

    function getMove(gameState) {
        var aiPlayer = gameState.players[gameState.currentPlayer];
        
        // 优先检查是否可以购买卡牌
        var buyMove = findBestBuyMove(gameState, aiPlayer);
        if (buyMove) return buyMove;
        
        // 检查是否可以拿黄金
        if (gameState.goldCount > 0 && shouldTakeGold(aiPlayer, gameState)) {
            return { type: 'takeGold' };
        }
        
        // 检查是否可以拿 2 个相同宝石
        var take2Move = findTakeTwoSameMove(gameState, aiPlayer);
        if (take2Move) return take2Move;
        
        // 默认拿 3 个不同宝石
        return findTakeThreeDifferentMove(gameState, aiPlayer);
    }

    function findBestBuyMove(gameState, aiPlayer) {
        var tiers = ['tier1', 'tier2', 'tier3'];
        var bestCard = null;
        var bestScore = -1;

        tiers.forEach(function(tier) {
            gameState.cards[tier].forEach(function(card, index) {
                if (Splendor.Rules.canBuyCard(card)) {
                    var score = evaluateCard(card, aiPlayer, gameState);
                    if (score > bestScore) {
                        bestScore = score;
                        bestCard = { type: 'buy', tier: tier, index: index };
                    }
                }
            });
        });

        // 中等难度会预留高价值卡牌
        if (difficulty === 'medium' && !bestCard && aiPlayer.reservedCards.length < 3) {
            var reserveMove = findReserveMove(gameState, aiPlayer);
            if (reserveMove) return reserveMove;
        }

        return bestCard;
    }

    function findReserveMove(gameState, aiPlayer) {
        var tiers = ['tier3', 'tier2', 'tier1'];
        
        for (var t = 0; t < tiers.length; t++) {
            var tier = tiers[t];
            for (var i = 0; i < Math.min(3, gameState.cards[tier].length); i++) {
                var card = gameState.cards[tier][i];
                if (card.points >= 2 || (tier === 'tier3' && card.points > 0)) {
                    return { type: 'reserve', tier: tier, index: i };
                }
            }
        }
        
        return null;
    }

    function findTakeTwoSameMove(gameState, aiPlayer) {
        for (var i = 0; i < GEM_COLORS.length; i++) {
            var color = GEM_COLORS[i];
            if (gameState.gemBank[color] >= 4) {
                if (shouldTakeTwoSame(color, aiPlayer, gameState)) {
                    return { type: 'take2', color: color };
                }
            }
        }
        return null;
    }

    function findTakeThreeDifferentMove(gameState, aiPlayer) {
        var neededColors = [];
        
        // 找出最需要的颜色
        for (var i = 0; i < GEM_COLORS.length; i++) {
            var color = GEM_COLORS[i];
            if (gameState.gemBank[color] > 0) {
                neededColors.push({
                    color: color,
                    priority: getGemPriority(color, aiPlayer, gameState)
                });
            }
        }
        
        // 按优先级排序
        neededColors.sort(function(a, b) { return b.priority - a.priority; });
        
        // 选择前 3 个
        var selected = neededColors.slice(0, 3).map(function(c) { return c.color; });
        
        if (selected.length === 3) {
            return { type: 'take3', colors: selected };
        }
        
        // 如果不足 3 个，尝试拿 2 个相同
        if (selected.length < 3) {
            var take2 = findTakeTwoSameMove(gameState, aiPlayer);
            if (take2) return take2;
        }
        
        return { type: 'take3', colors: selected };
    }

    function shouldTakeGold(aiPlayer, gameState) {
        // 黄金总是有价值的
        return gameState.goldCount > 0;
    }

    function shouldTakeTwoSame(color, aiPlayer, gameState) {
        var priority = getGemPriority(color, aiPlayer, gameState);
        return priority > 0;
    }

    function getGemPriority(color, aiPlayer, gameState) {
        var priority = 0;
        
        // 检查需要的卡牌
        ['tier1', 'tier2', 'tier3'].forEach(function(tier) {
            gameState.cards[tier].forEach(function(card) {
                if (Splendor.Rules.canBuyCard(card)) {
                    if (card.cost[color] > 0) {
                        priority += card.cost[color] * 2;
                    }
                    if (card.bonus === color) {
                        priority += 3;
                    }
                }
            });
        });
        
        // 检查贵族需求
        gameState.nobles.forEach(function(noble) {
            if (!noble.achieved && noble.require[color]) {
                var currentCards = Splendor.Rules.getPlayerCardCountByColor(aiPlayer, color);
                if (currentCards < noble.require[color]) {
                    priority += 2;
                }
            }
        });
        
        // 已有宝石越少，优先级越高
        priority += (10 - aiPlayer.gems[color]);
        
        return priority;
    }

    function evaluateCard(card, aiPlayer, gameState) {
        var score = 0;
        
        // 声望点价值最高
        score += card.points * 10;
        
        // 卡牌奖励价值
        score += 3;
        
        // 考虑贵族需求
        var color = card.bonus;
        gameState.nobles.forEach(function(noble) {
            if (!noble.achieved && noble.require[color]) {
                var currentCards = Splendor.Rules.getPlayerCardCountByColor(aiPlayer, color);
                if (currentCards < noble.require[color]) {
                    score += 5;
                }
            }
        });
        
        // 考虑后续卡牌购买
        if (card.points >= 2) {
            score += 8;
        }
        
        return score;
    }

    function getThinkDelay() {
        var min = difficulty === 'easy' ? 800 : 500;
        var max = difficulty === 'easy' ? 1500 : 1000;
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    return {
        init: init,
        setDifficulty: setDifficulty,
        getMove: getMove,
        getThinkDelay: getThinkDelay
    };
})();
