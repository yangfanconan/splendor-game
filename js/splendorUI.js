/**
 * Splendor UI 渲染模块
 * 负责：宝石/卡牌绘制、动画、皮肤切换、界面交互
 */
var Splendor = Splendor || {};

Splendor.UI = (function() {
    'use strict';

    var elements = {};
    var currentSkin = 'classic';
    var selectedGemsForTake = [];
    var isAnimating = false;

    function init() {
        cacheElements();
        bindEvents();
        loadSettings();
        showScreen('loadingScreen');
        
        setTimeout(function() {
            showScreen('menuScreen');
        }, 1500);

        console.log('Splendor UI initialized');
    }

    function cacheElements() {
        elements = {
            screens: document.querySelectorAll('.screen'),
            menuScreen: document.getElementById('menuScreen'),
            gameScreen: document.getElementById('gameScreen'),
            resultScreen: document.getElementById('resultScreen'),
            skinScreen: document.getElementById('skinScreen'),
            recordsScreen: document.getElementById('recordsScreen'),
            helpScreen: document.getElementById('helpScreen'),
            pauseScreen: document.getElementById('pauseScreen'),
            gemSelectModal: document.getElementById('gemSelectModal'),
            gemSelection: document.getElementById('gemSelection'),
            themeSwitch: document.getElementById('themeSwitch'),
            toast: document.getElementById('toast'),
            nobleNotification: document.getElementById('nobleNotification')
        };
    }

    function bindEvents() {
        document.getElementById('btnSinglePlayer').onclick = function() {
            if (Splendor.Game) Splendor.Game.start('single');
        };
        document.getElementById('btnTwoPlayer').onclick = function() {
            if (Splendor.Game) Splendor.Game.start('two');
        };
        document.getElementById('btnSkin').onclick = function() {
            showScreen('skinScreen');
        };
        document.getElementById('btnRecords').onclick = function() {
            showRecords();
            showScreen('recordsScreen');
        };
        document.getElementById('btnHelp').onclick = function() {
            showScreen('helpScreen');
        };

        document.getElementById('btnTake3Different').onclick = function() {
            openGemSelectModal();
        };
        document.getElementById('btnTake2Same').onclick = function() {
            if (Splendor.Game) Splendor.Game.takeTwoSameMode();
        };
        document.getElementById('btnTakeGold').onclick = function() {
            if (Splendor.Game) Splendor.Game.takeGold();
        };
        document.getElementById('btnReturnGems').onclick = function() {
            if (Splendor.Game) Splendor.Game.returnGemsMode();
        };

        // 卡牌操作按钮
        document.getElementById('btnBuyCard').onclick = function() {
            if (Splendor.Game) Splendor.Game.buyCard();
        };
        document.getElementById('btnReserveCard').onclick = function() {
            if (Splendor.Game) Splendor.Game.reserveCard();
        };
        document.getElementById('btnCancelCard').onclick = function() {
            if (Splendor.Game) Splendor.Game.cancelCardSelect();
        };

        // 宝石槽点击事件（用于拿 2 个相同）
        document.querySelectorAll('.gem-slot').forEach(function(slot) {
            slot.onclick = function() {
                var color = this.getAttribute('data-gem');
                console.log('[Gem Slot Clicked] color:', color);
                // 直接调用，让 selectGemForTwoSame 内部检查状态
                if (Splendor.Game) {
                    Splendor.Game.selectGemForTwoSame(color);
                }
            };
        });

        document.getElementById('btnEndTurn').onclick = function() {
            if (Splendor.Game) Splendor.Game.endTurn();
        };
        document.getElementById('btnMenu').onclick = function() {
            showScreen('pauseScreen');
        };

        document.getElementById('btnResume').onclick = function() {
            showScreen('gameScreen');
        };
        document.getElementById('btnQuit').onclick = function() {
            if (Splendor.Game) Splendor.Game.quit();
            showScreen('menuScreen');
        };

        document.getElementById('btnPlayAgain').onclick = function() {
            if (Splendor.Game) Splendor.Game.restart();
        };
        document.getElementById('btnBackToMenu').onclick = function() {
            showScreen('menuScreen');
        };

        document.getElementById('btnBackFromSkin').onclick = function() {
            showScreen('menuScreen');
        };
        document.querySelectorAll('.skin-item').forEach(function(item) {
            item.onclick = function() {
                var skin = this.getAttribute('data-skin');
                setSkin(skin);
            };
        });

        document.getElementById('btnBackFromRecords').onclick = function() {
            showScreen('menuScreen');
        };
        document.getElementById('btnBackFromHelp').onclick = function() {
            showScreen('menuScreen');
        };

        if (elements.themeSwitch) {
            elements.themeSwitch.onchange = function() {
                toggleTheme(this.checked);
            };
        }

        document.getElementById('btnConfirmGemSelect').onclick = function() {
            if (Splendor.Game && selectedGemsForTake.length === 3) {
                Splendor.Game.takeThreeDifferent(selectedGemsForTake);
            }
            closeGemSelectModal();
        };
        document.getElementById('btnCancelGemSelect').onclick = function() {
            closeGemSelectModal();
        };
    }

    function loadSettings() {
        try {
            var settings = localStorage.getItem('splendor_settings');
            if (settings) {
                var data = JSON.parse(settings);
                if (data.theme) {
                    elements.themeSwitch.checked = data.theme === 'minimal';
                    document.body.classList.toggle('minimal', data.theme === 'minimal');
                }
                if (data.skin) {
                    currentSkin = data.skin;
                }
            }
        } catch (e) {
            console.warn('加载设置失败:', e);
        }
    }

    function saveSettings() {
        try {
            var settings = {
                theme: elements.themeSwitch.checked ? 'minimal' : 'classic',
                skin: currentSkin
            };
            localStorage.setItem('splendor_settings', JSON.stringify(settings));
        } catch (e) {
            console.warn('保存设置失败:', e);
        }
    }

    function toggleTheme(isMinimal) {
        document.body.classList.toggle('minimal', isMinimal);
        saveSettings();
    }

    function setSkin(skin) {
        currentSkin = skin;
        document.querySelectorAll('.skin-item').forEach(function(item) {
            item.classList.toggle('selected', item.getAttribute('data-skin') === skin);
        });
        saveSettings();
        showToast('已切换皮肤');
    }

    function showScreen(screenId) {
        elements.screens.forEach(function(screen) {
            screen.classList.remove('active');
        });
        var target = document.getElementById(screenId);
        if (target) {
            target.classList.add('active');
        }
    }

    function startGameUI(mode) {
        showScreen('gameScreen');
    }

    function renderGame(gameState) {
        if (!gameState) return;

        renderGemBank(gameState.gemBank, gameState.goldCount);
        renderNobles(gameState.nobles);
        renderCards(gameState.cards);
        renderPlayers(gameState.players, gameState.currentPlayer);
        updateRoundIndicator(gameState.round);
    }

    function renderGemBank(gemBank, goldCount) {
        ['red', 'blue', 'green', 'white', 'black'].forEach(function(color) {
            var el = document.getElementById('gem' + color.charAt(0).toUpperCase() + color.slice(1));
            if (el) el.textContent = gemBank[color];
        });
        
        var goldEl = document.getElementById('gemGold');
        if (goldEl) goldEl.textContent = goldCount;
    }

    function renderNobles(nobles) {
        var container = document.querySelector('.nobles-container');
        if (!container) return;
        
        container.innerHTML = '';
        nobles.forEach(function(noble) {
            var el = createNobleElement(noble);
            container.appendChild(el);
        });
    }

    function createNobleElement(noble) {
        var el = document.createElement('div');
        el.className = 'noble-card' + (noble.achieved ? ' achieved' : '');

        var reqHtml = '';
        var reqList = [];
        var colorLabels = { red: '红', blue: '蓝', green: '绿', white: '白', black: '黑' };
        for (var color in noble.require) {
            reqHtml += '<div class="gem-req-item"><span class="gem-icon ' + color + '"></span><span class="gem-req-num">' + noble.require[color] + '</span></div>';
            reqList.push(colorLabels[color] + noble.require[color]);
        }
        
        var tooltipText = '贵族卡 | 需要：' + reqList.join('+') + '张对应卡牌 | 声望：' + noble.points;

        el.innerHTML =
            '<div class="noble-header">👑 <span class="noble-label">贵族</span></div>' +
            '<div class="noble-requirement">' + reqHtml + '</div>' +
            '<div class="noble-points">⭐ ' + noble.points + '</div>' +
            '<div class="tooltip">' + tooltipText + '</div>';

        return el;
    }

    function renderCards(cards) {
        ['tier1', 'tier2', 'tier3'].forEach(function(tier) {
            var container = document.getElementById(tier + 'Cards');
            if (!container) return;
            
            container.innerHTML = '';
            cards[tier].slice(0, 5).forEach(function(card, index) {
                var el = createCardElement(card, tier, index);
                container.appendChild(el);
            });
        });
    }

    function createCardElement(card, tier, index) {
        var el = document.createElement('div');
        el.className = 'dev-card ' + tier;

        var costHtml = '';
        var costLabels = { red: '红', blue: '蓝', green: '绿', white: '白', black: '黑' };
        var costList = [];
        for (var color in card.cost) {
            if (card.cost[color] > 0) {
                costHtml += '<div class="cost-item"><span class="cost-gem ' + color + '"></span><span class="cost-num">' + card.cost[color] + '</span></div>';
                costList.push(costLabels[color] + card.cost[color]);
            }
        }

        var bonusLabels = { red: '红', blue: '蓝', green: '绿', white: '白', black: '黑' };
        var tierNames = { tier1: '一级', tier2: '二级', tier3: '三级' };
        
        // 生成提示文字
        var tooltipText = tierNames[tier] + '卡 | 消耗：' + costList.join('+');
        if (card.points > 0) {
            tooltipText += ' | 声望：' + card.points;
        } else {
            tooltipText += ' | 奖励：+' + bonusLabels[card.bonus];
        }
        
        el.innerHTML =
            '<div class="card-header">' +
                '<span class="card-tier-label">' + (tier === 'tier1' ? '1' : tier === 'tier2' ? '2' : '3') + '</span>' +
                '<span class="card-bonus-icon ' + card.bonus + '">' + getBonusIcon(card.bonus) + '</span>' +
            '</div>' +
            '<div class="card-cost">' + costHtml + '</div>' +
            '<div class="card-footer">' +
                '<span class="card-points">' + (card.points > 0 ? card.points : '') + '</span>' +
                '<span class="card-bonus-label">' + (card.points > 0 ? '声望' : '+' + bonusLabels[card.bonus]) + '</span>' +
            '</div>' +
            '<div class="tooltip">' + tooltipText + '</div>';

        el.onclick = function() {
            if (Splendor.Game) Splendor.Game.selectCard(tier, index);
        };

        return el;
    }

    function getBonusIcon(color) {
        var icons = { red: '♦', blue: '♦', green: '♦', white: '♦', black: '♦' };
        return icons[color] || '♦';
    }

    function renderPlayers(players, currentPlayer) {
        players.forEach(function(player, idx) {
            var prefix = player.isHuman ? 'player' : 'opponent';

            document.getElementById(prefix + 'Prestige').textContent = player.prestige;
            document.getElementById(prefix + 'Cards').textContent =
                player.cards.tier1.length + player.cards.tier2.length + player.cards.tier3.length;
            document.getElementById(prefix + 'Nobles').textContent = player.nobles.length;

            // 渲染卡牌预览
            var previewEl = document.getElementById(prefix + 'CardsPreview');
            if (previewEl) {
                previewEl.innerHTML = '';
                var colorLabels = { red: 'red', blue: 'blue', green: 'green', white: 'white', black: 'black' };
                
                // 显示购买的卡牌加成
                ['red', 'blue', 'green', 'white', 'black'].forEach(function(color) {
                    var count = player.gemBonus[color];
                    for (var i = 0; i < count; i++) {
                        var dot = document.createElement('div');
                        dot.className = 'card-preview-dot ' + color;
                        dot.title = color + '宝石加成';
                        previewEl.appendChild(dot);
                    }
                });
                
                // 显示有声望的卡牌
                ['tier1', 'tier2', 'tier3'].forEach(function(tier) {
                    player.cards[tier].forEach(function(card) {
                        if (card.points > 0) {
                            var dot = document.createElement('div');
                            dot.className = 'card-preview-dot points';
                            dot.title = '声望牌';
                            previewEl.appendChild(dot);
                        }
                    });
                });
            }

            if (player.isHuman) {
                ['red', 'blue', 'green', 'white', 'black', 'gold'].forEach(function(color) {
                    var el = document.getElementById('player' + color.charAt(0).toUpperCase() + color.slice(1));
                    if (el) el.textContent = player.gems[color];
                    
                    // 更新宝石加成显示
                    if (color !== 'gold') {
                        var bonusEl = document.getElementById('bonus' + color.charAt(0).toUpperCase() + color.slice(1));
                        if (bonusEl) bonusEl.textContent = player.gemBonus[color];
                    }
                });
            }
        });

        var currentPlayerEl = document.getElementById('currentPlayerIndicator');
        if (currentPlayerEl) {
            currentPlayerEl.textContent = '当前：' + players[currentPlayer].name;
        }
    }

    function updateRoundIndicator(round) {
        var el = document.getElementById('roundIndicator');
        if (el) el.textContent = '回合：' + round;
    }

    function showToast(message, duration) {
        if (!elements.toast) return;
        elements.toast.textContent = message;
        elements.toast.classList.remove('hidden');
        setTimeout(function() {
            elements.toast.classList.add('hidden');
        }, duration || 2000);
    }

    function showNobleNotification() {
        if (!elements.nobleNotification) return;
        elements.nobleNotification.classList.remove('hidden');
        setTimeout(function() {
            elements.nobleNotification.classList.add('hidden');
        }, 3000);
    }

    function openGemSelectModal() {
        selectedGemsForTake = [];
        var container = elements.gemSelection;
        if (!container) return;
        
        container.innerHTML = '';
        Splendor.Rules.GEM_COLORS.forEach(function(color) {
            var el = document.createElement('div');
            el.className = 'gem-select-option ' + color;
            el.onclick = function() {
                toggleGemSelection(color, el);
            };
            container.appendChild(el);
        });
        
        elements.gemSelectModal.classList.remove('hidden');
        updateConfirmButton();
    }

    function closeGemSelectModal() {
        elements.gemSelectModal.classList.add('hidden');
    }

    function toggleGemSelection(color, el) {
        var idx = selectedGemsForTake.indexOf(color);
        if (idx > -1) {
            selectedGemsForTake.splice(idx, 1);
            el.classList.remove('selected');
        } else if (selectedGemsForTake.length < 3) {
            selectedGemsForTake.push(color);
            el.classList.add('selected');
        }
        updateConfirmButton();
    }

    function updateConfirmButton() {
        var btn = document.getElementById('btnConfirmGemSelect');
        if (btn) btn.disabled = selectedGemsForTake.length !== 3;
    }

    function showResult(winnerName, prestige, rounds, stats) {
        document.getElementById('resultTitle').textContent = 
            winnerName.indexOf('玩家') > -1 ? '🎉 胜利!' : '游戏结束';
        document.getElementById('resultWinner').textContent = '获胜者：' + winnerName;
        document.getElementById('resultPrestige').textContent = '声望点：' + prestige;
        document.getElementById('resultRounds').textContent = '回合数：' + rounds;

        if (stats) {
            document.getElementById('statWins').textContent = stats.wins || 0;
            document.getElementById('statTotalScore').textContent = stats.totalScore || 0;
            document.getElementById('statAvgRounds').textContent = stats.avgRounds || 0;
        }

        showScreen('resultScreen');
    }

    function showRecords() {
        if (Splendor.Score) {
            var records = Splendor.Score.getRecords();
            document.getElementById('recordTotalGames').textContent = records.totalGames || 0;
            document.getElementById('recordWins').textContent = records.wins || 0;
            document.getElementById('recordWinRate').textContent = 
                records.totalGames > 0 ? Math.round(records.wins / records.totalGames * 100) + '%' : '0%';
            document.getElementById('recordAvgRounds').textContent = records.avgRounds || 0;
            document.getElementById('recordHighPrestige').textContent = records.highPrestige || 0;
        }
    }

    function getCurrentSkin() {
        return currentSkin;
    }

    function checkPerformance() {
        try {
            var isLowEnd = false;
            if (navigator.deviceMemory && navigator.deviceMemory < 4) {
                isLowEnd = true;
            }
            if (isLowEnd) {
                document.body.classList.add('no-animation');
                console.log('低配设备，关闭动画');
            }
        } catch (e) {
            console.warn('性能检测失败:', e);
        }
    }

    return {
        init: init,
        startGameUI: startGameUI,
        renderGame: renderGame,
        renderGemBank: renderGemBank,
        renderNobles: renderNobles,
        renderCards: renderCards,
        renderPlayers: renderPlayers,
        showToast: showToast,
        showNobleNotification: showNobleNotification,
        openGemSelectModal: openGemSelectModal,
        closeGemSelectModal: closeGemSelectModal,
        showResult: showResult,
        showRecords: showRecords,
        getCurrentSkin: getCurrentSkin,
        checkPerformance: checkPerformance,
        setSkin: setSkin,
        toggleTheme: toggleTheme
    };
})();

/**
 * Splendor 游戏控制模块
 */
Splendor.Game = (function() {
    'use strict';

    var gameState = null;
    var selectedCard = null;
    var returnGemsActive = false;
    var takeTwoSameActive = false;

    function start(mode) {
        gameState = Splendor.Rules.initGame(mode);
        Splendor.UI.startGameUI(mode);
        Splendor.UI.renderGame(gameState);
        
        if (gameState.currentPlayer !== 0 && mode === 'single') {
            setTimeout(aiTurn, 1000);
        }
    }

    function restart() {
        if (gameState) {
            start(gameState.gameMode);
        }
    }

    function quit() {
        gameState = null;
        selectedCard = null;
        returnGemsActive = false;
        takeTwoSameActive = false;
        hideCardActionPanel();
    }

    function isPlayerTurn() {
        if (!gameState || !gameState.isPlaying) return false;
        return gameState.currentPlayer === 0;
    }

    function selectCard(tier, index) {
        if (!isPlayerTurn()) return;

        var card = gameState.cards[tier][index];
        if (!card) return;

        selectedCard = { tier: tier, index: index, card: card };
        
        // 显示卡牌操作面板
        showCardActionPanel(card);
    }

    function showCardActionPanel(card) {
        var panel = document.getElementById('cardActionPanel');
        var gemPanel = document.querySelector('.gem-action-panel');
        var infoEl = document.getElementById('selectedCardInfo');
        
        if (!panel || !gemPanel || !infoEl) return;
        
        var costList = [];
        var colorLabels = { red: '红', blue: '蓝', green: '绿', white: '白', black: '黑' };
        for (var color in card.cost) {
            if (card.cost[color] > 0) {
                costList.push(colorLabels[color] + card.cost[color]);
            }
        }
        
        var canBuy = Splendor.Rules.canBuyCard(card);
        var tierLabel = selectedCard.tier === 'tier1' ? '1' : selectedCard.tier === 'tier2' ? '2' : '3';
        infoEl.textContent = '[' + tierLabel + '级] 消耗：' + costList.join('+') + (card.points > 0 ? ' | 声望:' + card.points : '');
        
        panel.classList.remove('hidden');
        gemPanel.classList.add('hidden');
        
        // 设置按钮状态
        document.getElementById('btnBuyCard').disabled = !canBuy;
    }

    function hideCardActionPanel() {
        var panel = document.getElementById('cardActionPanel');
        var gemPanel = document.querySelector('.gem-action-panel');
        
        if (!panel || !gemPanel) return;
        
        panel.classList.add('hidden');
        gemPanel.classList.remove('hidden');
        selectedCard = null;
    }

    function cancelCardSelect() {
        hideCardActionPanel();
    }

    function buyCard() {
        if (!isPlayerTurn() || !selectedCard) return;

        var result = Splendor.Rules.buyCard(selectedCard.tier, selectedCard.index, false);
        if (result.success) {
            hideCardActionPanel();
            // 购买后不立即结束回合，显示结果后结束回合
            gameState = Splendor.Rules.getState();
            Splendor.UI.renderGame(gameState);
            
            if (result.noblesAchieved && result.noblesAchieved.length > 0) {
                Splendor.UI.showNobleNotification();
            }
            
            if (result.won) {
                handleWin();
            } else {
                endTurn();
            }
        } else {
            Splendor.UI.showToast(result.message);
        }
    }

    function reserveCard() {
        if (!isPlayerTurn() || !selectedCard) return;

        var result = Splendor.Rules.reserveCard(selectedCard.tier, selectedCard.index);
        if (result.success) {
            hideCardActionPanel();
            // 预留后结束回合
            gameState = Splendor.Rules.getState();
            Splendor.UI.renderGame(gameState);
            endTurn();
        } else {
            Splendor.UI.showToast(result.message);
        }
    }

    function takeThreeDifferent(colors) {
        if (!isPlayerTurn()) return;
        
        var result = Splendor.Rules.takeThreeDifferent(colors);
        if (result.success) {
            gameState = Splendor.Rules.getState();
            Splendor.UI.renderGame(gameState);
            checkGemLimitAndContinue();
        } else {
            Splendor.UI.showToast(result.message);
        }
    }

    function takeTwoSameMode() {
        console.log('[takeTwoSameMode] called, isPlayerTurn:', isPlayerTurn());
        if (!isPlayerTurn()) {
            console.log('[takeTwoSameMode] Not player turn, returning');
            return;
        }
        takeTwoSameActive = !takeTwoSameActive;
        console.log('[takeTwoSameMode] takeTwoSameActive set to:', takeTwoSameActive);
        
        // 添加/移除宝石槽的高亮效果
        document.querySelectorAll('.gem-slot').forEach(function(slot) {
            slot.classList.toggle('selecting', takeTwoSameActive);
            console.log('[takeTwoSameMode] Slot class:', slot.classList.toString());
        });
        
        var msg = takeTwoSameActive ? '💎 点击宝石拿取 2 个' : '取消';
        console.log('[takeTwoSameMode] Showing toast:', msg);
        Splendor.UI.showToast(msg);
    }

    function selectGemForTwoSame(color) {
        console.log('[selectGemForTwoSame] called, color:', color, 'takeTwoSameActive:', takeTwoSameActive);
        if (!takeTwoSameActive) {
            console.log('[selectGemForTwoSame] takeTwoSameActive is false, returning');
            return;
        }
        
        console.log('[selectGemForTwoSame] Calling takeTwoSame:', color);
        takeTwoSame(color);
        takeTwoSameActive = false;
        
        // 移除宝石槽的高亮效果
        document.querySelectorAll('.gem-slot').forEach(function(slot) {
            slot.classList.remove('selecting');
        });
        console.log('[selectGemForTwoSame] Cleared selecting class');
    }

    function takeTwoSame(color) {
        console.log('[takeTwoSame] called, color:', color, 'isPlayerTurn:', isPlayerTurn());
        if (!isPlayerTurn()) {
            console.log('[takeTwoSame] Not player turn, returning');
            return;
        }

        var result = Splendor.Rules.takeTwoSame(color);
        console.log('[takeTwoSame] Rules result:', result);
        if (result.success) {
            gameState = Splendor.Rules.getState();
            Splendor.UI.renderGame(gameState);
            console.log('[takeTwoSame] Success, checking gem limit');
            checkGemLimitAndContinue();
        } else {
            Splendor.UI.showToast(result.message);
            console.log('[takeTwoSame] Failed:', result.message);
        }
    }

    function takeGold() {
        if (!isPlayerTurn()) return;
        
        var result = Splendor.Rules.takeGold();
        if (result.success) {
            gameState = Splendor.Rules.getState();
            Splendor.UI.renderGame(gameState);
            endTurn();
        } else {
            Splendor.UI.showToast(result.message);
        }
    }

    function returnGemsMode() {
        returnGemsActive = !returnGemsActive;
        Splendor.UI.showToast(returnGemsActive ? '选择要归还的宝石' : '取消');
    }

    function returnGems(color) {
        var result = Splendor.Rules.returnGems(color, 1);
        if (result.success) {
            gameState = Splendor.Rules.getState();
            Splendor.UI.renderGame(gameState);

            var limit = Splendor.Rules.checkGemLimit(0);
            if (limit.ok) {
                returnGemsActive = false;
                endTurn();
            }
        }
    }

    function checkGemLimitAndContinue() {
        var limit = Splendor.Rules.checkGemLimit(0);
        if (!limit.ok) {
            Splendor.UI.showToast(limit.message);
            returnGemsActive = true;
        } else {
            endTurn();
        }
    }

    function endTurn() {
        if (!isPlayerTurn()) return;
        
        Splendor.Rules.nextTurn();
        gameState = Splendor.Rules.getState();
        Splendor.UI.renderGame(gameState);
        
        if (gameState.isPlaying && gameState.currentPlayer !== 0) {
            setTimeout(aiTurn, 1000);
        }
    }

    function aiTurn() {
        if (!gameState || !gameState.isPlaying) return;
        if (gameState.currentPlayer === 0) return;

        var move = Splendor.AI.getMove(gameState);
        
        if (move.type === 'take3') {
            Splendor.Rules.takeThreeDifferent(move.colors);
        } else if (move.type === 'take2') {
            Splendor.Rules.takeTwoSame(move.color);
        } else if (move.type === 'takeGold') {
            Splendor.Rules.takeGold();
        } else if (move.type === 'buy') {
            Splendor.Rules.buyCard(move.tier, move.index, false);
        } else if (move.type === 'reserve') {
            Splendor.Rules.reserveCard(move.tier, move.index);
        }
        
        gameState = Splendor.Rules.getState();
        Splendor.UI.renderGame(gameState);
        
        var won = Splendor.Rules.checkWin();
        if (won) {
            handleWin();
            return;
        }
        
        Splendor.Rules.nextTurn();
        gameState = Splendor.Rules.getState();
        Splendor.UI.renderGame(gameState);
    }

    function handleActionResult(result) {
        gameState = Splendor.Rules.getState();
        Splendor.UI.renderGame(gameState);
        
        if (result.noblesAchieved && result.noblesAchieved.length > 0) {
            Splendor.UI.showNobleNotification();
        }
        
        if (result.won) {
            handleWin();
        } else {
            endTurn();
        }
    }

    function handleWin() {
        var winner = Splendor.Rules.getCurrentPlayer();
        var score = Splendor.Score ? Splendor.Score.calculateScore(winner) : 0;
        
        if (Splendor.Score) {
            Splendor.Score.saveResult(winner.isHuman, score, gameState.round);
        }
        
        var stats = Splendor.Score ? Splendor.Score.getRecords() : null;
        Splendor.UI.showResult(winner.name, winner.prestige, gameState.round, stats);
    }

    return {
        start: start,
        restart: restart,
        quit: quit,
        isPlayerTurn: isPlayerTurn,
        selectCard: selectCard,
        buyCard: buyCard,
        reserveCard: reserveCard,
        cancelCardSelect: cancelCardSelect,
        takeThreeDifferent: takeThreeDifferent,
        takeTwoSameMode: takeTwoSameMode,
        selectGemForTwoSame: selectGemForTwoSame,
        takeTwoSame: takeTwoSame,
        takeGold: takeGold,
        returnGemsMode: returnGemsMode,
        returnGems: returnGems,
        endTurn: endTurn
    };
})();
