/**
 * Splendor 积分结算模块
 * 负责：积分计算、战绩存储、数据统计
 */
var Splendor = Splendor || {};

Splendor.Score = (function() {
    'use strict';

    var STORAGE_KEY = 'splendor_records';

    var records = {
        totalGames: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        totalScore: 0,
        highPrestige: 0,
        totalRounds: 0,
        games: []
    };

    function init() {
        loadRecords();
        console.log('Splendor Score initialized');
    }

    function loadRecords() {
        try {
            var data = null;
            if (window.localStorage) {
                data = localStorage.getItem(STORAGE_KEY);
            }
            if (data) {
                records = JSON.parse(data);
            }
        } catch (e) {
            console.warn('加载战绩失败:', e);
            records = getDefaultRecords();
        }
    }

    function getDefaultRecords() {
        return {
            totalGames: 0,
            wins: 0,
            losses: 0,
            draws: 0,
            totalScore: 0,
            highPrestige: 0,
            totalRounds: 0,
            games: []
        };
    }

    function saveRecords() {
        try {
            if (window.localStorage) {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
            }
        } catch (e) {
            console.warn('保存战绩失败:', e);
        }
    }

    function saveResult(isWin, score, rounds) {
        records.totalGames++;
        
        if (isWin) {
            records.wins++;
            records.totalScore += score;
        } else {
            records.losses++;
        }
        
        records.totalRounds += rounds;
        
        if (score > records.highPrestige) {
            records.highPrestige = score;
        }

        records.games.unshift({
            date: new Date().toISOString(),
            isWin: isWin,
            score: score,
            rounds: rounds
        });

        if (records.games.length > 50) {
            records.games = records.games.slice(0, 50);
        }

        saveRecords();
    }

    function getRecords() {
        return {
            totalGames: records.totalGames,
            wins: records.wins,
            losses: records.losses,
            draws: records.draws,
            totalScore: records.totalScore,
            highPrestige: records.highPrestige,
            avgRounds: records.totalGames > 0 ? 
                Math.round(records.totalRounds / records.totalGames) : 0,
            winRate: records.totalGames > 0 ? 
                Math.round(records.wins / records.totalGames * 100) : 0
        };
    }

    function getWinRate() {
        if (records.totalGames === 0) return 0;
        return Math.round(records.wins / records.totalGames * 100);
    }

    function clearRecords() {
        records = getDefaultRecords();
        saveRecords();
    }

    function getRecentGames(limit) {
        limit = limit || 10;
        return records.games.slice(0, limit);
    }

    function formatDate(dateStr) {
        var date = new Date(dateStr);
        var month = date.getMonth() + 1;
        var day = date.getDate();
        var hour = date.getHours();
        var minute = date.getMinutes();
        
        return month + '/' + day + ' ' + 
               (hour < 10 ? '0' : '') + hour + ':' +
               (minute < 10 ? '0' : '') + minute;
    }

    function getStats() {
        return {
            totalGames: records.totalGames,
            wins: records.wins,
            losses: records.losses,
            winRate: getWinRate(),
            avgScore: records.wins > 0 ? 
                Math.round(records.totalScore / records.wins) : 0,
            highPrestige: records.highPrestige,
            avgRounds: records.totalGames > 0 ? 
                Math.round(records.totalRounds / records.totalGames) : 0
        };
    }

    function calculateScore(winner) {
        var score = winner.prestige;
        score += winner.nobles.length * 3;
        score += winner.cards.tier1.length * 1;
        score += winner.cards.tier2.length * 2;
        score += winner.cards.tier3.length * 3;
        return score;
    }

    function exportRecords() {
        return JSON.stringify(records, null, 2);
    }

    function importRecords(jsonStr) {
        try {
            var data = JSON.parse(jsonStr);
            if (validateRecords(data)) {
                records = data;
                saveRecords();
                return true;
            }
        } catch (e) {
            console.error('导入战绩失败:', e);
        }
        return false;
    }

    function validateRecords(data) {
        return data && 
               typeof data.totalGames === 'number' &&
               typeof data.wins === 'number';
    }

    return {
        init: init,
        saveResult: saveResult,
        getRecords: getRecords,
        getWinRate: getWinRate,
        clearRecords: clearRecords,
        getRecentGames: getRecentGames,
        formatDate: formatDate,
        getStats: getStats,
        calculateScore: calculateScore,
        exportRecords: exportRecords,
        importRecords: importRecords
    };
})();
